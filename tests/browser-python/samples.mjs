// Muestras ficticias, independientes del catálogo. El editor no habilita código libre.
export const samples = {
  greeting: {
    label: "Entrada y salida", input: "Inés\nPeña del Águila\n", expected: "¡Hola, Inés!\nPeña del Águila",
    source: `nombre = input()
lugar = input()
print(f"¡Hola, {nombre}!")
print(lugar)`,
  },
  function: {
    label: "Función y consola", argument: [2, 3], expected: 9,
    source: `import sys

def solve(data):
    print("suma: ", end="")
    print("aviso", file=sys.stderr, end="")
    data.append(4)
    return sum(data)`,
  },
  fresh: {
    label: "Estado de cada intento", argument: [], expected: [1, 1, 1],
    source: `import math

def solve(data):
    global visitas
    visitas = globals().get("visitas", 0) + 1
    math.contador = getattr(math, "contador", 0) + 1
    data.append(visitas)
    return [math.contador, visitas, len(data)]`,
  },
  project: {
    label: "Proyecto y reapertura", argument: [5, 8], expected: [0, 1],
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
  printed: { label: "Imprimir sin devolver", argument: 7, expected: 9, source: "def solve(data):\n    print(data + 2)" },
  changed: {
    label: "Cambio en la entrada", argument: { series: [[4]] }, expected: 4, preserveArgument: true,
    source: "def solve(data):\n    return data['series'][0].pop()",
  },
  unsupported: { label: "Entero fuera de rango", argument: null, expected: 0, source: "def solve(data):\n    return 2**53 + 1" },
  direct: { label: "Análisis · expresión directa", concept: "multiplication", expected: "14", source: "n = 7\nk = 2\nprint(n * k)" },
  steps: { label: "Análisis · paso intermedio", concept: "multiplication", expected: "14", source: "n = 7\nk = 2\ndoble = n * k\nprint(f'{doble}')" },
  unused: { label: "Análisis · cálculo sin usar", concept: "multiplication", expected: "14", source: "n = 7\nk = 2\ndoble = n * k\nprint(14)" },
  syntax: { label: "Error de sintaxis", source: "if True\n    print(1)" },
  exception: { label: "Error de ejecución", source: "print(7 / 0)" },
  endless: { label: "Bucle sin fin", source: "while True:\n    pass" },
  output: { label: "Salida excesiva", source: "import sys\nprint('ñ' * 32767)\nprint('ñ', file=sys.stderr)" },
};
