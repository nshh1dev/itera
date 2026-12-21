import { program } from "./python-training";

// E4.2 · Una sola propuesta por programa, sin entrada estándar. El criterio
// es público; la comparación se hace en el servidor, nunca en el código editable.
export const counterexamples = [
  program({
    id: "T121", title: "Una palabra de más", level: "INTERMEDIATE", grade: 2, minutes: 5,
    requires: ["A01.2", "C02.4", "C03.5"], skill: "detectar-inicio-episodio", family: "texto", variant: "probar-separadores",
    objective: "Decidir cuándo contar separadores inventa una palabra.",
    task: "Cada grupo de letras seguidas forma una palabra. Un contador empieza en 1 y suma 1 por cada guion. Con `ab` da 1 y con `a-b` da 2. En ambos casos acierta.\n\nElige un texto de 1 a 6 caracteres. Solo puedes usar `a`, `b` y `-`. El texto debe empezar y terminar con una letra.",
    approach: { mode: "Buscar un contraejemplo", prompt: "Cambia el texto de print para que el contador se equivoque. Muestra solo ese texto en una línea, no el número de palabras." },
    theory: "Un contraejemplo es un caso permitido que demuestra que una regla falla. Si una tarifa gratuita hasta los 5 años incluidos se cobra desde los 5, probar con 4 no descubre el error. Con 5 sí.",
    starter: 'print("a-b")',
    tests: [{ input: "", visible: true, expected: "Un texto permitido donde el contador no acierte el número de palabras.",
      counterexample(text) {
        if (!/^[ab](?:[ab-]{0,4}[ab])?$/.test(text)) return null;
        const parts = text.split("-");
        return { reference: parts.filter(part => part.length > 0).length, defective: parts.length };
      },
    }],
    hints: [
      "En a-b, ¿qué letra empieza la segunda palabra?",
      "El contador suma sin mirar qué viene después del guion. ¿Qué necesita una palabra para empezar?",
      "Conserva las dos letras de la plantilla. ¿Puedes cambiar la cuenta sin añadir otra palabra?",
    ],
    solution: 'print("a--b")', alternative: 'print("bb---a")', mistake: 'print("a-b-a")',
    commonError: "Si añades un guion y una letra al final, ambas cuentas suben en uno y siguen coincidiendo.",
    explanation: "La a forma la primera palabra. Entre los dos guiones no hay letras. La b forma la segunda palabra, pero el contador suma dos veces al 1 inicial y anuncia tres.",
    exitQuestion: "Si quitas un solo guion de este ejemplo, ¿qué cuenta cambia y cuál se mantiene?",
  }),
  program({
    id: "T122", title: "Visitas que pasan inadvertidas", level: "INTERMEDIATE", grade: 3, minutes: 6,
    requires: ["A01.2", "B10.2", "C02.4", "C05.3"], skill: "distinguir-reaparicion", family: "presencia", variant: "probar-visitas",
    objective: "Decidir qué orden de visitas distingue recordar la última sala de recordar todas las visitadas.",
    task: "Cada letra identifica una sala. Cada visita a una sala donde ya estuviste cuenta como una vuelta. Un registro solo cuenta una vuelta si la sala coincide con la visita inmediatamente anterior. Con `ab` cuenta 0 y con `aaa` cuenta 2. En ambos casos acierta.\n\nElige un recorrido de 1 a 5 visitas. Usa solo las letras `a`, `b` y `c`, una por visita, sin espacios.",
    approach: { mode: "Buscar un contraejemplo", prompt: "Muestra con print un recorrido en una sola línea que haga fallar al registro. No imprimas el total ni corrijas el registro." },
    theory: "Para comparar dos reglas, busca qué información usa cada una. Si un marcador muestra el último salto y otro el mejor, con saltos de 2 y 3 metros ambos muestran 3. Al invertir el orden, uno muestra 2 y el otro 3.",
    starter: 'print("abb")',
    tests: [{ input: "", visible: true, expected: "Un recorrido permitido donde el registro no acierte el número de vueltas.",
      counterexample(text) {
        if (!/^[abc]{1,5}$/.test(text)) return null;
        const reference = text.length - new Set(text).size;
        const defective = [...text].filter((room, i) => room === text[i - 1]).length;
        return { reference, defective };
      },
    }],
    hints: [
      "¿Qué dos visitas compara el registro al leer la última b de abb?",
      "Al entrar en una sala conocida, ¿basta con recordar de dónde vienes?",
      "Escribe dos cuentas debajo del recorrido. Marca cada regreso y, aparte, cada pareja de visitas seguidas a la misma sala.",
    ],
    solution: 'print("aba")', alternative: 'print("caacc")', mistake: 'print("aabb")',
    commonError: "En aabb hay dos vueltas, pero el registro reconoce las dos porque cada letra repetida está junto a su primera aparición.",
    explanation: "Visitas primero la sala a y luego la b. Todavía no has vuelto a ninguna. Cuando regresas a la sala a, el registro solo la compara con la b anterior y se queda en cero en lugar de contar una vuelta.",
    exitQuestion: "Si visitas la sala a una vez más al final, ¿desaparece la diferencia entre las cuentas?",
  }),
];
