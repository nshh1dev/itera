import { pathOptions } from "../../../src/lib/path-navigation";
import type { categories } from "../../../src/lib/types";

// Mapa histórico cerrado de v1. Los códigos de este lote son identidades permanentes.
// Para nuevas estructuras listar slugs explícitos, sin renumerar esta tabla.
const blocks: [string, number, typeof categories[number], string, string, string][] = [
  ["A01", 3, "Fundamentos", "Una instrucción después de otra", "Señales de salida → reparar un orden invertido → construir una secuencia corta.", "¿Cuál es la primera línea que cambia si intercambio dos órdenes?"],
  ["A02", 3, "Fundamentos", "Un mensaje o un cálculo", "Mostrar una etiqueta → distinguir una cuenta de su escritura literal → combinar etiqueta y resultado.", "¿Cuándo debería aparecer 2 + 3 y cuándo 5?"],
  ["A03", 4, "Fundamentos", "Dar nombre a un dato", "Leer una cantidad ya guardada → guardarla y reutilizarla → elegir el dato correcto entre dos → transferirlo a otro contexto.", "Si cambia un dato, ¿qué salidas deben cambiar con él?"],
  ["A04", 5, "Fundamentos", "Antes y después", "Reemplazar un valor → sumar o restar al valor anterior → conservar el dato inicial → detectar una sobrescritura.", "¿En qué instrucción se perdió la información?"],
  ["A05", 5, "Fundamentos", "Resolver para datos distintos", "Cambiar un valor de prueba → recibirlo desde fuera → distinguir número y texto → aplicar una regla a dos entradas en orden.", "¿Por qué una respuesta fija acierta un ejemplo y falla otro?"],
  ["A06", 6, "Fundamentos", "Dividir un cálculo en pasos", "Identificar cantidades útiles → pasar de grupos iguales a multiplicación → calcular un subtotal → aplicar una regla una sola vez → detectar cuándo importa agrupar.", "¿Qué representa cada resultado intermedio?"],
  ["A07", 6, "Fundamentos", "Preguntas de sí o no", "Igualdad → comparar dos cantidades → superar frente a alcanzar → inventar el dato que separa las reglas.", "¿Qué pasa justo por debajo, en el límite y justo por encima?"],
  ["A08", 6, "Fundamentos", "Elegir entre dos acciones", "Seguir una rama → completar la alternativa → corregir una frontera → elegir entre cambiar un valor o conservarlo.", "¿Qué dato hace cambiar de camino?"],
  ["A09", 5, "Fundamentos", "Cubrir todos los casos", "Tres zonas → revisar un hueco → corregir una rama que tapa otra → clasificar sin solapes.", "¿Existe una entrada para cada respuesta?"],
  ["A10", 7, "Fundamentos", "Combinar condiciones", "Cumplir ambos requisitos → bastar uno → negar una regla → resolver una excepción prioritaria → rechazar una operación sin alterar el valor anterior.", "¿Cuál es el caso mínimo que diferencia «y» de «o»?"],
  ["A11", 5, "Fundamentos", "Proyecto 1: sala de lectura", "Calcular plazas disponibles → aceptar un grupo completo o hacerlo esperar → informar si se llena la sala.", "¿Por qué rechazar al grupo no cambia las plazas?"],
  ["B01", 5, "Fundamentos", "Entregar una respuesta reutilizable", "Mostrar un resultado conocido de un solo dato → ver quién lo recibe → cambiar solo el retorno → arreglar una función que muestra pero no entrega → devolver por cuenta propia.", "¿Qué recibe quien pidió el cálculo?"],
  ["B02", 6, "Fundamentos", "Repetir una cantidad conocida", "Tres actualizaciones escritas → seguir tres vueltas preparadas → cambiar el número de vueltas → incluir cero vueltas.", "¿Qué vale el estado antes de la primera vuelta?"],
  ["B03", 6, "Fundamentos", "Repetir hasta que algo ocurra", "Verificar antes de actuar → hacer avanzar el estado → detenerse al llegar → reparar un avance incorrecto → escribir un recorrido descendente sencillo.", "¿Qué se acerca al final y qué pasa si ya empezó allí?"],
  ["B04", 6, "Arreglos", "Varios datos en orden", "Leer una secuencia corta → distinguir valor y posición → consultar una posición válida → tratar el vacío antes de acceder.", "¿Pueden coincidir los valores y diferir las posiciones?"],
  ["B05", 5, "Arreglos", "Resumir con un total", "Recorrer los datos recibidos → completar una suma → explicar un total parcial → generalizar a vacío, repetidos y negativos.", "Tras procesar tres datos, ¿qué representa el total?"],
  ["B06", 6, "Arreglos", "Contar o sumar según una regla", "Contar todos → contar solo los que pasan → sumar solo sus importes → elegir entre ambas preguntas.", "¿Qué ejemplo hace que el conteo difiera de la suma?"],
  ["B07", 6, "Arreglos", "Construir una secuencia", "Añadir un valor → conservar el orden → transformar cada dato → seleccionar algunos → distinguir omitir de terminar.", "¿Cuántos resultados puede producir cada entrada?"],
  ["B08", 5, "Arreglos", "Controlar los extremos", "Registrar estados que descienden → decidir si se registra el último → producir una secuencia sin plantilla de bucle → invertir el contexto.", "¿Qué devuelve el caso inicial cero y por qué?"],
  ["B09", 7, "Arreglos", "Encontrar o elegir", "Detectar si existe → buscar la primera posición → manejar ausencia → mantener el mejor candidato → decidir empates.", "¿Cuándo puedo detenerme y cuándo falta mirar el resto?"],
  ["B10", 7, "Arreglos", "Recordar algo de la vuelta anterior", "Comparar vecinos → detectar un cambio → contar entradas en una zona → reiniciar una racha → conservar la más larga.", "¿Cuál es la diferencia entre contar lecturas y contar episodios?"],
  ["B11", 5, "Fundamentos", "Aceptar o rechazar un cambio", "Proponer el estado siguiente → descartar un cambio inválido → seguir con el próximo → contar rechazos → reconstruir el historial.", "¿Cuál es el primer paso en que dos historiales se separan?"],
  ["B12", 4, "Fundamentos", "Proyecto 2: el ascensor", "Calcular el piso final → contar órdenes rechazadas → entregar el piso tras cada orden, incluidas las rechazadas.", "¿Por qué sumar todos los desplazamientos al principio no basta?"],
  ["C01", 6, "Fundamentos", "Separar responsabilidades", "Señalar una regla repetida → llamar una auxiliar preparada → completar una auxiliar → escribirla → conectar dos resultados.", "¿Qué necesita recibir cada parte y qué promete devolver?"],
  ["C02", 6, "Fundamentos", "Separar llamadas y probar hipótesis", "Seguir dos llamadas → localizar estado arrastrado → elegir un caso que falle → reducirlo → conservar una comprobación de regresión.", "¿Por qué la segunda llamada no debería depender de la primera?"],
  ["C03", 6, "Cadenas", "Interpretar textos como secuencias", "Recorrer símbolos → reconocer separadores → formar una palabra → contar grupos con separadores repetidos.", "¿Qué ocurre si no hay separador final?"],
  ["C04", 6, "Estructuras", "Leer y construir fichas", "Un campo preparado → elegir el campo → construir una ficha → distinguir ausencia de cero → recorrer fichas.", "¿Cuándo significa «sin información» algo distinto de cero?"],
  ["C05", 6, "Estructuras", "Recordar presencia", "Buscar repetidos comparando → recordar qué apareció → distinguir primera aparición de repetición → conservar el orden pedido.", "¿Qué información pierde quien solo recuerda los valores distintos?"],
  ["C06", 6, "Estructuras", "Un contador para cada grupo", "Dos contadores conocidos → acceder mediante una clave variable → inicializar una clave nueva → volver a una anterior → contar grupos desconocidos.", "¿Por qué un segundo registro del mismo grupo no empieza de cero?"],
  ["C07", 6, "Estructuras", "Repartir cantidades", "Contar fichas → acumular importes por clave → mantener un total y subtotales → verificar que concuerdan.", "¿Qué se rompe si un grupo aparece en posiciones separadas?"],
  ["C08", 6, "Estructuras", "Compartir o conservar el original", "Dos nombres para una lista → copia independiente → copia de una ficha → evidencia antes/después → modificar un nivel interior sin alterar el original.", "¿Qué parte debe copiarse y qué parte se puede compartir?"],
  ["C09", 6, "Estructuras", "Coordinar varios estados", "Mantener estado por identificador → comprobar la situación previa → validar una transición → rechazar sin cambiar → procesar eventos intercalados.", "¿Se puede aplicar dos veces la misma orden sin cambiar el resultado?"],
  ["C10", 6, "Fundamentos", "Seguir una regla entre archivos", "Seguir una llamada en un archivo → trasladar una regla ya resuelta → aislar el origen de un fallo → probar sin duplicar la regla.", "¿Dónde corregirías la decisión si se usa desde dos sitios?"],
  ["C11", 6, "Fundamentos", "Recordar entre ejecuciones", "Distinguir estado inicial y recuperado → leer un recurso preparado → guardar un cambio → volver a abrirlo → comprobarlo en otro proceso.", "¿Qué prueba distingue guardar de recordar solo en memoria?"],
  ["C12", 6, "Fundamentos", "Proyecto 3: la ludoteca", "Resolver un préstamo → procesar devoluciones y rechazos → intercalar juegos → separar reglas y almacenamiento → recuperar el estado y probar una regresión.", "¿Qué secuencia breve haría desaparecer un préstamo por error?"],
  ["D01", 7, "Algoritmos", "Comparar trabajo", "Contar revisiones → seguir dos recorridos anidados → construir todas las parejas de dos grupos pequeños → contrastar una búsqueda repetida con recordar lo visto → comparar trabajo y memoria al crecer la entrada.", "¿Qué se repite y qué se puede guardar?"],
  ["D02", 7, "Algoritmos", "Aprovechar el orden", "Mantener una parte ordenada → insertar sin perder elementos → mezclar dos secuencias → respetar empates.", "¿Qué parte ya está resuelta después de cada paso?"],
  ["D03", 7, "Algoritmos", "Descartar sin perder la respuesta", "Delimitar candidatos → calcular el centro con división entera explicada → eliminar una mitad → resolver ausencia y extremos → buscar la primera coincidencia.", "¿Qué dato garantiza que la mitad descartada no contiene la respuesta buscada?"],
  ["D04", 7, "Algoritmos", "Evitar recalcular tramos", "Sumar de nuevo → guardar sumas hasta una posición → restar un tramo → deslizar un tramo fijo → razonar cuándo es seguro mover un extremo.", "¿Qué supuesto falla al admitir números negativos en una ventana de suma variable?"],
  ["D05", 7, "Estructuras", "Elegir qué atender primero", "Deshacer la última acción → atender por llegada → contrastar pila y cola → seguir elementos pendientes.", "¿Qué cambia si se invierte el orden de atención?"],
  ["D06", 7, "Algoritmos", "Reducir un problema a otro menor", "Resolver el caso más pequeño → seguir llamadas pendientes → devolver en sentido inverso → construir una solución recursiva → detectar falta de reducción.", "¿Qué disminuye en cada llamada y qué queda pendiente?"],
  ["D07", 7, "Estructuras", "Trabajar con jerarquías", "Leer un nodo y sus hijos → tratar ausencia → contar descendientes → comparar alturas → recorrer por niveles.", "¿Cuándo interesa terminar una rama y cuándo completar un nivel?"],
  ["D08", 7, "Arreglos", "Moverse en una cuadrícula", "Localizar fila y columna → separar límites → recorrer celdas → enumerar vecinos → marcar una visita sin alterar el original.", "¿Qué caso rectangular descubre que se confundieron las dimensiones?"],
  ["D09", 7, "Grafos", "Conectar y visitar", "Registrar vecinos por clave → explorar desde un origen → no repetir visitas → distinguir zonas desconectadas → tratar conexiones con dirección.", "¿Por qué un ciclo no hace que el recorrido sea infinito?"],
  ["D10", 7, "Grafos", "Buscar un camino", "Medir distancias por capas → elegir el menor número de pasos → distinguir inaccesible de distancia cero → encontrar un contraejemplo cuando los pasos cuestan distinto.", "¿Qué supuesto permite aceptar la primera distancia encontrada?"],
  ["D11", 7, "Algoritmos", "Elegir ahora o esperar", "Ensayar una elección local → construir un contraejemplo → ordenar intervalos por cierre → defender cuándo la elección deja sitio a más opciones.", "¿Basta con elegir siempre lo que empieza antes?"],
  ["D12", 7, "Algoritmos", "Explorar y deshacer", "Dibujar decisiones posibles → probar una opción → restaurar el estado antes de otra → descartar solo ramas imposibles.", "¿Qué dato quedaría contaminado si se olvida deshacer?"],
  ["D13", 9, "Algoritmos", "Aprovechar subproblemas repetidos", "Reconocer el mismo estado en dos ramas → guardar una respuesta → llenar una tabla sencilla → distinguir contar posibilidades de minimizar pasos.", "¿Qué información debe coincidir para reutilizar una respuesta?"],
  ["D14", 7, "Grafos", "Cierre: expedición de rescate", "Elegir qué destinos son alcanzables → encontrar el mínimo de movimientos uniformes → con movimientos solo a la derecha o abajo, contar rutas válidas → justificar el cambio de método.", "¿Por qué llegar una vez es suficiente para una pregunta y no para la otra?"],
];

export const logicPathCopy: Record<string, { description: string }> = {
  "desde-cero": { description: "Lee instrucciones, calcula y toma decisiones hasta organizar una sala de lectura." },
  "primeros-pasos": { description: "Combina funciones, bucles y listas para controlar los viajes de un ascensor." },
  "pensar-en-soluciones": { description: "Coordina datos, funciones y archivos para gestionar una ludoteca entre ejecuciones." },
  "un-paso-mas": { description: "Profundización opcional. Compara estrategias, recorre grafos y planifica una expedición de rescate." },
};

export function logicSlug(id: string) {
  return `python-logica-${id.toLowerCase().replace(".", "-")}`;
}

export const logicModules = blocks.map(([id, count, category, title, objective, question]) => {
  const { slug: path, level } = pathOptions["ABCD".indexOf(id[0])];
  return {
    slug: logicSlug(id), path, level, category, title, objective, question,
    slugs: Array.from({ length: count }, (_, i) => logicSlug(`${id}.${i + 1}`)),
  };
});
export const logicSlugs = logicModules.flatMap(unit => unit.slugs);
export const logicMarker = logicSlugs[0];

export type LogicStructure = {
  id: string;
  modules: typeof logicModules;
  paths: typeof logicPathCopy;
  diagnostics: Record<typeof logicModules[number]["level"], string[]>;
};

export const logicV1: LogicStructure = {
  id: "logica-python-v1", modules: logicModules, paths: logicPathCopy,
  diagnostics: {
    INITIATION: ["A01.2", "A04.3", "B01.2"].map(logicSlug),
    BEGINNER: ["B02.3", "B05.2", "C01.2"].map(logicSlug),
    INTERMEDIATE: ["C03.3", "C05.2", "D02.2"].map(logicSlug),
    ADVANCED: ["D03.3", "D07.3", "D09.3"].map(logicSlug),
  },
};

// Solo estructura pública. Conservar las entradas anteriores al añadir otra edición.
export const structures: LogicStructure[] = [logicV1];
export const stepSlugs = (structure: LogicStructure) => structure.modules.flatMap(unit => unit.slugs);
export const officialSteps = new Set(structures.flatMap(stepSlugs));
