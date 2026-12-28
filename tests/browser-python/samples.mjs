// Muestras ficticias, independientes del catálogo. El editor no habilita código libre.
export const samples = {
  greeting: {
    label: "Entrada y salida", input: "Inés\nPeña del Águila\n",
    source: `nombre = input()
lugar = input()
print(f"¡Hola, {nombre}!")
print(lugar)`,
  },
  function: {
    label: "Función y consola", argument: [2, 3],
    source: `import sys

def solve(data):
    print("suma: ", end="")
    print("aviso", file=sys.stderr, end="")
    data.append(4)
    return sum(data)`,
  },
  fresh: {
    label: "Estado de cada intento", argument: [],
    source: `import math

def solve(data):
    global visitas
    visitas = globals().get("visitas", 0) + 1
    math.contador = getattr(math, "contador", 0) + 1
    data.append(visitas)
    return [math.contador, visitas, len(data)]`,
  },
  project: {
    label: "Proyecto y reapertura", argument: [5, 8],
    module: `from pathlib import Path
veces = 0

def guardar(valores):
    global veces
    veces += 1
    ruta = Path("cuenta.txt")
    total = int(ruta.read_text()) if ruta.exists() else 0
    ruta.write_text(str(total + sum(valores)))
    return [total, veces]`,
    source: `from contador import guardar

def solve(data):
    return guardar(data)`,
  },
  direct: { label: "Análisis · expresión directa", mode: "ast", source: "n = 7\nprint(n * 2)" },
  steps: { label: "Análisis · paso intermedio", mode: "ast", source: "n = 7\ndoble = n * 2\nprint(doble)" },
  unused: { label: "Análisis · cálculo sin usar", mode: "ast", source: "n = 7\ndoble = n * 2\nprint(14)" },
  syntax: { label: "Error de sintaxis", source: "if True\n    print(1)" },
  exception: { label: "Error de ejecución", source: "print(7 / 0)" },
  endless: { label: "Bucle sin fin", source: "while True:\n    pass" },
  output: { label: "Salida excesiva", source: "print('ñ' * 32769)" },
};
