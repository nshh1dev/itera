// Pasos de ejemplos fijos. Nunca se interpreta en el navegador el código del editor.
export type Frame = { line: number; state: string; note: string };

export const traces: { title: string; lines: string[]; steps: Frame[] }[] = [
  {
    title: "Actualizar una variable",
    lines: ["puntos = 4", "puntos = puntos + 2", "print(puntos)"],
    steps: [
      { line: 1, state: "puntos = 4", note: "Se guarda el valor inicial." },
      { line: 2, state: "puntos = 6", note: "Primero se calcula 4 + 2 y después se reemplaza el valor anterior." },
      { line: 3, state: "puntos = 6", note: "Se muestra 6. El valor guardado sigue igual." },
    ],
  },
  {
    title: "Filtrar una lista",
    lines: ["pares = []", "for n in [2, 3, 6]:", "    if n % 2 == 0:", "        pares.append(n)", "print(pares)"],
    steps: [
      { line: 1, state: "pares = []", note: "La lista empieza vacía." },
      { line: 2, state: "n = 2 · pares = []", note: "Entra el primer número." },
      { line: 3, state: "n = 2 · pares = []", note: "El resto es cero. Se entra al bloque." },
      { line: 4, state: "n = 2 · pares = [2]", note: "Se añade el 2 al final." },
      { line: 2, state: "n = 3 · pares = [2]", note: "Cambia n. La lista conserva el 2." },
      { line: 3, state: "n = 3 · pares = [2]", note: "El resto es uno. Se omite la línea 4." },
      { line: 2, state: "n = 6 · pares = [2]", note: "Entra el último número." },
      { line: 3, state: "n = 6 · pares = [2]", note: "El resto es cero. Se entra al bloque." },
      { line: 4, state: "n = 6 · pares = [2, 6]", note: "Se añade el 6." },
      { line: 5, state: "n = 6 · pares = [2, 6]", note: "Terminó el recorrido. Se muestra [2, 6]." },
    ],
  },
  {
    title: "Seguir una llamada recursiva",
    lines: ["def suma(n):", "    if n == 0:", "        return 0", "    return n + suma(n - 1)", "print(suma(2))"],
    steps: [
      { line: 1, state: "suma", note: "Se define la función. El cuerpo espera una llamada." },
      { line: 5, state: "suma(2)", note: "Para imprimir el resultado hay que calcular la suma." },
      { line: 2, state: "n = 2", note: "Todavía no se llega al caso base." },
      { line: 4, state: "2 + suma(1)", note: "La primera llamada queda pendiente." },
      { line: 2, state: "n = 1", note: "La segunda llamada tiene su propio valor de n." },
      { line: 4, state: "2 + (1 + suma(0))", note: "Otra suma queda pendiente." },
      { line: 2, state: "n = 0", note: "Se cumple la condición." },
      { line: 3, state: "suma(0) → 0", note: "El caso base devuelve cero." },
      { line: 4, state: "suma(1) → 1", note: "Se resuelve 1 + 0." },
      { line: 4, state: "suma(2) → 3", note: "Se resuelve 2 + 1." },
      { line: 5, state: "3", note: "Se muestra 3." },
    ],
  },
];
