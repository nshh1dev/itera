"""Observación de un caso fijo. Las expectativas nunca entran en Python."""
import contextlib
import importlib.util
import io
import json
import math
import sys
from pathlib import Path
from tempfile import TemporaryDirectory


def portable(value, depth=0):
    # Validar ANTES de json.dumps: convertiría tuplas en listas y claves en texto.
    if depth > 64:
        return False
    if value is None or type(value) is bool:
        return True
    if type(value) is str:
        return not any(0xD800 <= ord(char) <= 0xDFFF for char in value)
    if type(value) is int:
        return abs(value) <= 2**53 - 1
    if type(value) is float:
        return math.isfinite(value) and (not value.is_integer() or abs(value) <= 2**53 - 1)
    if type(value) is list:
        return all(portable(item, depth + 1) for item in value)
    if type(value) is dict:
        return all(type(key) is str and portable(key) and portable(item, depth + 1)
                   for key, item in value.items())
    return False


def collect(files, limits):
    original = {item["path"]: item for item in files}
    outputs = []
    total = 0
    for path in Path(".").iterdir():
        item = original.get(path.name)
        if path.is_symlink() or not path.is_file():
            return {"unsupported": True}
        size = path.stat().st_size
        if size > limits["sourceBytes"]:
            return {"fileLimit": True}
        content = path.read_bytes().decode("utf-8")
        if item and content == item["content"]:
            continue
        if (item and item.get("readOnly")) or path.suffix.lower() in (".py", ".pyw"):
            return {"unsupported": True}
        total += size
        if size > limits["fileBytes"] or total > limits["totalBytes"] or len(outputs) >= limits["files"]:
            return {"fileLimit": True}
        outputs.append(dict(path=path.name, content=content))
    if any(not Path(name).is_file() for name in original):
        return {"unsupported": True}
    return {"files": outputs}


def project(case):
    # En Pyodide solo se usa el sistema de archivos virtual del worker.
    # La reapertura recibe la misma plantilla y datos permitidos por separado.
    with TemporaryDirectory() as folder, contextlib.chdir(folder):
        sys.dont_write_bytecode = True
        sys.path.insert(0, folder)
        for item in case["files"] + case.get("restore", []):
            name = item["path"]
            if not name or Path(name).name != name or name in (".", "..") or "\\" in name:
                return {"unsupported": True}
            Path(name).write_bytes(item["content"].encode("utf-8"))
        entry = case["entrypoint"]
        if case["tests"]:
            scope = {"__name__": "__main__", "__file__": entry}
            exec(compile(Path(entry).read_bytes(), entry, "exec"), scope)
            return {"files": []}
        spec = importlib.util.spec_from_file_location("__itera_student_main", entry)
        module = importlib.util.module_from_spec(spec)
        sys.modules[spec.name] = module
        spec.loader.exec_module(module)
        value = module.solve(case["input"])
        result = collect(case["files"], case["limits"])
        if "files" not in result:
            return result
        return {**result, "value": value} if portable(value) else {"unsupported": True}


def observe(case):
    if case["mode"] == "PROJECT":
        sys.stdin = io.StringIO("")
        try:
            return project(case)
        except (MemoryError, RecursionError):
            raise
        except Exception as error:
            return {"error": type(error).__name__}
    source = case["source"]
    if case["mode"] == "AST":
        # El coordinador entrega el analizador fijo a otro intérprete limpio.
        sys.stdin = io.StringIO(json.dumps(source))
        with contextlib.redirect_stdout(io.StringIO()) as out:
            exec(concept_parser, {})
        tree = json.loads(out.getvalue())
        return {"ast": tree} if portable(tree) else {"unsupported": True}
    function = case["mode"] == "FUNCTION"
    sys.stdin = io.StringIO("" if function else case["input"])
    scope = {"__name__": "__main__", "__file__": "main.py"}
    try:
        exec(compile(source, "main.py", "exec"), scope)
        result = {}
        if function:
            result["value"] = scope["solve"](case["input"])
            if case.get("captureArgument"):
                result["argument"] = case["input"]
    except SyntaxError:
        return {"error": "Error de sintaxis: revisa cómo está escrita la instrucción."}
    except ZeroDivisionError:
        return {"error": "Error de ejecución: no se puede dividir entre cero."}
    except (MemoryError, RecursionError):
        raise
    except Exception as error:
        return {"error": "Error de ejecución: " + type(error).__name__}
    return result if all(portable(value) for value in result.values()) else {"unsupported": True}


def run_case(case_json):
    try:
        return json.dumps(observe(json.loads(case_json)), allow_nan=False, ensure_ascii=False)
    finally:
        sys.stdout.flush()
        sys.stderr.flush()
