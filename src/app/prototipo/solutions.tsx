import type { Id } from "./model";

// Ejemplos escritos para la maqueta. No se importan las soluciones del banco.
function illustration(id: Id) {
  switch (id) {
    case "A01.1": return "print('listo')\nprint('salir')";
    case "A01.2": return "print('abrir')\nprint('pasar')";
    case "T81": return "print('silencio')\nprint('golpe')\nprint('golpe')\nprint('silencio')";
    case "B10.2": case "B10.3": return `def solve(data):
    previa = 0
    total = 0
    for lectura in data:
        if ${id === "B10.2" ? "lectura != previa" : "previa == 0 and lectura == 1"}:
            total += 1
        previa = lectura
    return total`;
    case "T77": case "T77-ambas": return `def solve(data):
    recibieron = {"a"}
    minuto = 0
    while True:
        if "c" in recibieron ${id === "T77" ? "or" : "and"} "d" in recibieron:
            return minuto
        destinos = {fin for inicio, fin in data
                    if inicio in recibieron}
        if destinos <= recibieron:
            return -1
        recibieron.update(destinos)
        minuto += 1`;
  }
}

export default function Solution({ id }: { id: Id }) {
  return <><p>Una posibilidad en Python para esta muestra:</p><pre>{illustration(id)}</pre></>;
}
