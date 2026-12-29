import { differingLines, firstDifference, firstTextDifference } from "./json-diff";
import type { ExecutionResult, RuntimeMode, TestResult } from "./types";

export function executionFeedback(status: string, error = "") {
  if (status === "timeout") return "El programa tardó demasiado. Revisa si un bucle termina y si puedes evitar trabajo repetido.";
  if (status === "assertion") return "Una aserción de tus pruebas propias falló. Revisa su entrada, el resultado obtenido y el esperado.";
  // El mensaje y el código del traceback pueden mencionar otras excepciones.
  const exception = Array.from(error.matchAll(/^(?:\w+\.)*(\w+)(?=:|\s*$)/gm)).at(-1)?.[1];
  if (exception === "ZeroDivisionError") return "El divisor vale cero. Antes de dividir o calcular un resto, comprueba qué debería pasar con ese valor.";
  if (exception === "IndexError") return "La posición queda fuera de la secuencia. Una lista con tres elementos termina en el índice 2. Comprueba también si está vacía.";
  if (exception === "KeyError") return "Falta una clave en el diccionario. Comprueba su escritura y si la entrada permite que falte. Una clave con valor cero sí existe.";
  if (exception === "ValueError") return "El valor no sirve para esa operación. Por ejemplo, int('3.5') falla porque el texto incluye decimales. Revisa el dato antes de convertirlo.";
  if (exception === "TypeError") return "Revisa los tipos y argumentos. Por ejemplo, '2' + 3 mezcla texto y número. Decide si quieres unir texto o sumar cantidades.";
  if (exception === "RecursionError") return "Hay demasiadas llamadas pendientes. Sigue dos llamadas y comprueba si el problema se acerca al caso base.";
  if (exception === "FileNotFoundError") return "No se encuentra el archivo. Comprueba el nombre, la carpeta y si ya lo creaste en esta ejecución.";
  if (exception === "SyntaxError" || exception === "IndentationError" || exception === "TabError") return "Hay un problema de sintaxis. Revisa la línea indicada, los signos y la sangría.";
  if (exception === "NameError" || exception === "ReferenceError") return "No se reconoce un nombre. Comprueba cómo lo escribiste y si tiene un valor antes de usarlo.";
  if (/error TS\d+/.test(error)) return "TypeScript no pudo compilar el programa. Revisa los tipos y la línea indicada antes de volver a ejecutar.";
  if (status === "runtime") return "El programa se detuvo antes de terminar. Revisa el detalle del error y los datos de este ejemplo.";
  return "Compara el resultado esperado con el obtenido y sigue los valores paso a paso.";
}

type Feedback = { detail: string; question?: string; lines?: ReturnType<typeof differingLines> };

function differenceFeedback(test: TestResult, mode: RuntimeMode): Feedback | null {
  if (!test.visible || test.passed || test.status !== "wrong") return null;
  if (test.actual !== undefined && test.expected !== undefined) {
    if (mode === "FUNCTION") {
      const diff = firstDifference(test.expected, test.actual);
      const questions = {
        type: "¿Qué tipo de dato debe devolver la función?",
        length: "¿Qué elementos de la entrada deben aparecer en la lista?",
        key: "¿Qué claves pide el enunciado para este resultado?",
        value: "Sigue esta entrada a mano. ¿En qué paso cambia el valor que vas a devolver?",
      };
      if (diff) return { detail: diff.message, question: questions[diff.kind] };
    } else if (typeof test.actual === "string") {
      const expected = String(test.expected ?? "");
      const diff = firstTextDifference(expected, test.actual);
      if (diff) return {
        lines: differingLines(expected, test.actual, diff),
        question: "¿Qué instrucción produce esta línea de la salida?",
        detail: diff.message,
      };
    }
  }
  // Los archivos se comparan literalmente, sin normalizar como la salida de consola.
  if (!test.actualFiles) return null;
  for (const file of test.expectedFiles ?? []) {
    const actual = test.actualFiles.find(item => item.path === file.path);
    if (!actual) return { detail: `Falta el archivo «${file.path}».` };
    if (actual.content !== file.content) return { detail: `El contenido de «${file.path}» no coincide con el esperado.`, question: "Compara también los espacios y los saltos de línea del archivo." };
  }
  const extra = test.actualFiles.find(file => !test.expectedFiles?.some(item => item.path === file.path));
  return extra ? { detail: `No se esperaba el archivo «${extra.path}».` } : null;
}

export function visibleDifference(test: TestResult, mode: RuntimeMode) {
  return differenceFeedback(test, mode)?.detail ?? null;
}

export function executionSummary(result: ExecutionResult, mode: RuntimeMode, diagnostic: boolean,
  trial?: "single" | "project" | "prediction" | "counterexample"): Feedback & { title: string } {
  if (result.status === "ERROR") return {
    title: "La evaluación se interrumpió.",
    detail: "Este intento no cuenta como incorrecto. Puedes volver a intentarlo.",
  };
  const [proposal] = result.results;
  if (trial === "prediction" && proposal) return {
    title: proposal.passed ? "La salida coincide con tu predicción." : "La salida difiere de tu predicción.",
    detail: "Tu respuesta se compara como texto. Sigue los valores del programa en orden.",
  };
  if (trial && result.mode === "examples" && result.status === "PASSED" && (trial === "single" || trial === "project")) return {
    title: "Los ejemplos funcionan.", detail: "Esta prueba solo comprueba los ejemplos públicos y no guarda progreso.",
  };
  if (result.results.length === 1 && proposal.visible && proposal.counterexample !== undefined) {
    const comparison = proposal.counterexample;
    if (!comparison) return {
      title: "La propuesta no cumple las condiciones.",
      detail: "Revisa la longitud, los caracteres permitidos y que solo muestres una línea.",
    };
    if (!proposal.passed) return {
      title: "Las dos cuentas coinciden.",
      detail: `Tu propuesta es válida, pero ambas reglas dan ${comparison.reference}. Prueba con otro caso.`,
    };
    const preview = result.mode === "examples";
    if (trial) return {
      title: preview ? "Encontraste un contraejemplo." : "Contraejemplo comprobado.",
      detail: `La regla correcta da ${comparison.reference} y la defectuosa da ${comparison.defective}. Esta prueba no guarda progreso.`,
    };
    return {
      title: preview ? "Encontraste un contraejemplo." : "Reto superado.",
      detail: `La regla correcta da ${comparison.reference} y la defectuosa da ${comparison.defective}. ` +
        (preview ? "Usa «Comprobar solución» para guardar el acierto." : "Tu resultado se guardó en Entrenamiento."),
    };
  }
  const failure = result.results.find(test => test.visible && !test.passed);
  if (result.status === "PASSED") {
    if (result.mode === "tests") return { title: "Tus pruebas terminaron correctamente.", detail: "Esto no comprueba la cobertura ni guarda progreso." };
    if (result.mode === "custom") return { title: "Coincide con tu predicción.", detail: "El caso personal no guarda progreso." };
    if (result.mode === "examples") return { title: "Los ejemplos funcionan.", detail: "Usa «Comprobar solución» para evaluar todos los casos y completar el ejercicio." };
    if (result.id.startsWith("training-")) return { title: "Reto superado.", detail: "Tu resultado se guardó en Entrenamiento. La ruta conserva su avance." };
    return diagnostic
      ? { title: "Reto de diagnóstico superado.", detail: "Este resultado orienta tu recomendación; no completa el ejercicio de práctica." }
      : { title: "Un paso más. Ejercicio resuelto.", detail: "Tu progreso está guardado." };
  }
  if (!failure && result.results.some(test => !test.visible && !test.passed)) return {
    title: "No se superaron todas las pruebas ocultas.",
    detail: "Relee la consigna. Elige otra entrada válida, calcula a mano qué debería salir y compáralo con lo que hace tu código.",
  };
  if (!failure && result.mode === "submit" && result.message && result.passedCount === result.totalCount) return {
    title: "La salida coincide; falta aplicar el concepto.",
    detail: result.message.replace(/^La salida coincide\. /, ""),
  };
  if (!failure) return { title: "Revisa tu solución.", detail: "Compara el resultado con lo que pide la consigna." };

  const location = result.results.filter(test => test.visible).length > 1 ? ` · Comprobación ${failure.index}` : "";
  const difference = differenceFeedback(failure, mode);
  if (difference) return { title: `Primera diferencia${location}`, ...difference };
  const title = failure.status === "runtime" ? "Error de Python"
    : failure.status === "timeout" ? "Límite de tiempo"
    : failure.status === "assertion" ? "Falló una aserción" : "Revisa el resultado";
  return { title: title + location, detail: executionFeedback(failure.status, failure.error) };
}
