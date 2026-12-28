// Material didáctico público. Solo se carga cuando se pide la solución.
export function explanation(slug: string) {
  if (slug === "pares-de-botas") return {
    code: "pares = int(input())\nprint(pares * 2)",
    explanation: "El número de pares cuenta las botas de un solo lado. Hay tantas derechas como izquierdas. Por eso multiplicamos por dos y mostramos el resultado.",
    question: "Si guardaras las botas en cajas de cuatro, ¿qué cambiaría si recibieras el número de cajas llenas?",
  };
  if (slug === "plazas-del-refugio") return {
    code: "def solve(literas):\n    return literas * 2",
    explanation: "Cada litera aporta dos plazas. La función recibe la cantidad de literas y entrega el doble con return. Quien la llamó ya puede usar esa cantidad para comprobar si cabe un grupo.",
    question: "¿Qué cálculo usarías si cada litera tuviera tres plazas?",
  };
  return null;
}
