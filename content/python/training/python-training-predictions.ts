import { fixed } from "../exercises/python-logic-pilot";
import { program } from "./python-training";

// E4.3 · Observación: starter es el programa que se lee y se ejecuta sin editar.
// Los demás programas contrastan la salida prevista en la auditoría editorial.
export const predictions = [
  program({
    id: "T123", title: "La foto del estante", level: "INITIATION", grade: 1, minutes: 4,
    requires: ["A04.2", "A04.3", "A04.4"], skill: "conservar-origen", family: "estado", variant: "predecir-copia-intermedia",
    objective: "Distinguir el valor guardado a mitad de una secuencia del inicial y del final.",
    task: "En el estante entran libros y luego se retiran algunos. El programa guarda una foto del recuento. ¿Qué dos números muestra y en qué orden?",
    approach: { mode: "Predecir", prompt: "Lee el programa sin cambiarlo. Escribe un número por línea, en el orden de los dos print. Después podrás comparar tu predicción con la salida." },
    theory: "Si anotas la temperatura al mediodía y por la tarde sube, el número en el papel no cambia. Importa el momento en que lo escribiste.",
    starter: "libros = 6\nlibros = libros + 2\nfoto = libros\nlibros = libros - 3\nprint(foto)\nprint(libros)",
    tests: fixed("8\n5"),
    hints: [
      "¿Qué ha ocurrido ya cuando se guarda la foto?",
      "Fíjate en el nombre a la izquierda del signo igual cuando se retiran libros.",
      "Anota un número bajo cada nombre. Lee los dos print de arriba abajo y comprueba el orden de tu respuesta.",
    ],
    solution: "print(6 + 2)\nprint(6 + 2 - 3)", alternative: "print(8)\nprint(5)", mistake: "print(5)\nprint(5)",
    commonError: "Restar también en la foto cambiaría un recuento que ya estaba guardado.",
    explanation: "Los seis libros pasan a ocho antes de la foto. Al retirar tres cambias libros, no foto. El primer print muestra los ocho de la foto y el segundo los cinco que quedan.",
    exitQuestion: "Si guardaras la foto justo antes de añadir los dos libros, ¿qué línea de la salida cambiaría?",
  }),
  program({
    id: "T124", title: "Dos premios en una ronda", level: "INITIATION", grade: 2, minutes: 5,
    requires: ["A04.2", "A07.5", "A08.5"], skill: "conservar-estado", family: "decisiones", variant: "predecir-segunda-condicion",
    objective: "Decidir con qué cantidad se comprueba una segunda condición después de aplicar la primera.",
    task: "El marcador empieza con cinco puntos. El programa revisa dos premios y muestra el marcador una sola vez. ¿Qué número aparece?",
    approach: { mode: "Predecir", prompt: "Sigue las instrucciones en orden. Escribe solo el número que mostrará print antes de ejecutar el programa." },
    theory: "Un ascensor parte del segundo piso. Si sube uno, la siguiente orden se lee desde el tercero. Cada paso empieza donde terminó el anterior.",
    starter: "puntos = 5\nif puntos >= 5:\n    puntos = puntos + 2\nif puntos >= 7:\n    puntos = puntos + 3\nprint(puntos)",
    tests: fixed("10"),
    hints: [
      "¿Se cumple la primera condición cuando el marcador está justo en el límite?",
      "Hay dos preguntas separadas. ¿Qué valor tiene puntos al llegar a la segunda?",
      "Tapa la última línea. Anota el marcador después de cada pregunta y comprueba cuál de esas cantidades se imprime.",
    ],
    solution: "print(5 + 2 + 3)", alternative: "print(10)", mistake: "print(5 + 2)",
    commonError: "Comprobar los dos premios con los cinco puntos iniciales deja fuera el efecto del primer premio.",
    explanation: "Cinco alcanza el primer límite. Al sumar dos, el marcador vale siete. La segunda pregunta usa ese siete, que también alcanza su límite. Se suman tres más y se muestra diez.",
    exitQuestion: "Si intercambiaras las dos preguntas con sus premios, ¿se mostraría el mismo número?",
  }),
];
