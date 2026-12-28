"""Observación de un caso fijo. Las expectativas nunca entran en Python."""
import contextlib
import io
import json
import math
import sys
from pathlib import Path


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


def observe(case):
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
    saved = Path("cuenta.txt")
    if "module" in case:
        Path("contador.py").write_text(case["module"], encoding="utf-8")
        if "file" in case:
            saved.write_text(case["file"], encoding="utf-8")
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
    if "module" in case:
        result["file"] = saved.read_text(encoding="utf-8")
    return result if all(portable(value) for value in result.values()) else {"unsupported": True}


def run_case(case_json):
    try:
        return json.dumps(observe(json.loads(case_json)), allow_nan=False)
    finally:
        sys.stdout.flush()
        sys.stderr.flush()
