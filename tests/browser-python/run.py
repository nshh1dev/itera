"""Conductor de las muestras cerradas. No otorga veredictos ni progreso."""
import ast
import io
import json
import sys
from pathlib import Path


def uses_double(source):
    # Solo para la muestra: seguir el valor impreso, no ejecutar el programa.
    names = {}
    for statement in ast.parse(source).body:
        if isinstance(statement, ast.Assign) and len(statement.targets) == 1:
            names[statement.targets[0].id] = statement.value
        elif isinstance(statement, ast.Expr) and isinstance(statement.value, ast.Call):
            call = statement.value
            if isinstance(call.func, ast.Name) and call.func.id == "print":
                value = call.args[0]
                if isinstance(value, ast.Name):
                    value = names.get(value.id)
                return (isinstance(value, ast.BinOp) and isinstance(value.op, ast.Mult)
                        and isinstance(value.left, ast.Name) and value.left.id == "n"
                        and isinstance(value.right, ast.Constant) and value.right.value == 2)
    return False


def run(case):
    source = case["source"]
    if case.get("mode") == "ast":
        return {"value": uses_double(source)}
    sys.stdin = io.StringIO(case.get("input", ""))
    saved = Path("cuenta.txt")
    if "module" in case:
        Path("contador.py").write_text(case["module"], encoding="utf-8")
        if "file" in case:
            saved.write_text(case["file"], encoding="utf-8")
    scope = {"__name__": "__main__", "__file__": "main.py"}
    exec(compile(source, "main.py", "exec"), scope)
    result = {}
    if "argument" in case:
        result["value"] = scope["solve"](case["argument"])
        result["argument"] = case["argument"]
    if "module" in case:
        result["file"] = saved.read_text(encoding="utf-8")
    return result


try:
    observation = run(json.loads(case_json))
except SyntaxError:
    observation = {"error": "Error de sintaxis: revisa cómo está escrita la instrucción."}
except ZeroDivisionError:
    observation = {"error": "Error de ejecución: no se puede dividir entre cero."}
finally:
    sys.stdout.flush()
    sys.stderr.flush()
json.dumps(observation, allow_nan=False)
