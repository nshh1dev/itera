import type { SeedExercise } from "./content";
import type { Json, Language } from "../../../src/lib/types";
import type { ProjectDefinition, ProjectFile } from "../../../src/lib/project";

export type ProjectLesson = SeedExercise & {
  projects: Record<Language, ProjectDefinition>;
  projectSolutions: Record<Language, ProjectFile[]>;
};
// Expectativas editoriales literales: no se derivan ejecutando la referencia
// ni serializando su retorno. Estas actividades producen rutas nuevas.
const producedFiles: Record<string, { path: string; contents: string[] }> = {
  "escribe-archivo": { path: "resultado.txt", contents: ["Hola Ada", "Hola", "Hola!"] },
  "guarda-recupera": { path: "guardado.json", contents: ["[1,2]", "[]", "[-3,0,3]"] },
  "actualiza-persistidos": { path: "guardado.json", contents: ["[2,4,6]", "[2,4]", "[2,4,-1,0]"] },
  "inventario-persistente": { path: "guardado.json", contents: ['{"pan":1,"sal":3}', '{"pan":2}', '{"pan":3}'] },
  "agenda-almacenamiento": { path: "guardado.json", contents: ['[{"titulo":"leer","hecha":true}]', '[{"titulo":"leer","hecha":false}]', '[{"titulo":"leer","hecha":false},{"titulo":"andar","hecha":false}]'] },
  "agenda-regresion": { path: "guardado.json", contents: ['[{"titulo":"leer","hecha":true}]', '[{"titulo":"leer","hecha":false}]', '[{"titulo":"leer","hecha":false},{"titulo":"andar","hecha":false}]', '[{"titulo":"leer","hecha":true}]', '[{"titulo":"leer","hecha":false},{"titulo":"andar","hecha":true}]'] },
};
// Segunda solve([]), en otro proceso sobre el mismo directorio del caso.
// Son expectativas independientes del primer retorno y de los artefactos.
const persistentResults: Record<string, Json[]> = {
  "inventario-persistente": [
    { stock: { pan: 1, sal: 3 }, rechazados: 0 },
    { stock: { pan: 2 }, rechazados: 0 },
    { stock: { pan: 3 }, rechazados: 0 },
  ],
  "agenda-almacenamiento": [
    [{ titulo: "leer", hecha: true }],
    [{ titulo: "leer", hecha: false }],
    [{ titulo: "leer", hecha: false }, { titulo: "andar", hecha: false }],
  ],
  "agenda-regresion": [
    [{ titulo: "leer", hecha: true }],
    [{ titulo: "leer", hecha: false }],
    [{ titulo: "leer", hecha: false }, { titulo: "andar", hecha: false }],
    [{ titulo: "leer", hecha: true }],
    [{ titulo: "leer", hecha: false }, { titulo: "andar", hecha: true }],
  ],
};
export const fundamentalsProjectLessons = new Map<string, ProjectLesson>();
type Code = { python: string; javascript: string; typescript: string };
type ProjectOptions = {
  key: string; problem: string; input: string; output: string; code: Code;
  helpers?: { name: string; code: Code; editable?: boolean; starter?: Code }[];
  resources?: ProjectFile[]; cases: [Json, Json][];
  hints: [string, string, string]; theory: string; previous?: string;
  starter?: Code; ownTests?: Code;
};
const extensions: Record<Language, string> = { python: "py", javascript: "js", typescript: "ts" };
const moduleHelp: Code = {
  python: "Los archivos terminan en .py. El punto de entrada define solve(data) y devuelve su respuesta con return. Para utilizar una función de otro archivo, importa su nombre: from reglas import nombre. Conserva los nombres públicos de las plantillas; no necesitas leer la entrada manualmente.",
  javascript: "Los archivos terminan en .js. El punto de entrada define solve(data) y la ofrece mediante module.exports = solve. Un auxiliar se ofrece con module.exports = { nombre } y se importa con const { nombre } = require('./reglas'). Conserva esos nombres; la aplicación proporciona data.",
  typescript: "Los archivos terminan en .ts. El punto de entrada declara export function solve. Los auxiliares se ofrecen con export y se importan mediante import { nombre } from './reglas'. Todos los archivos se compilan juntos con tipos estrictos dentro del entorno aislado. Conserva las firmas de las plantillas; la aplicación proporciona data.",
};
const entryHelp: Code = {
  python: "Completa solve(data) en main.py y entrega el resultado con return. La aplicación proporciona data; no necesitas leer la entrada manualmente. Si hay un archivo de pruebas, la importación ya está preparada.",
  javascript: "Completa solve(data) en main.js y entrega el resultado con return. Conserva module.exports = solve: permite que la aplicación y las pruebas llamen a tu función. No necesitas leer la entrada manualmente ni crear otros módulos.",
  typescript: "Completa export function solve en main.ts y entrega el resultado con return. Conserva su firma y los tipos de la plantilla. La aplicación proporciona data y compila el proyecto dentro del entorno aislado; no necesitas leer la entrada manualmente ni crear otros módulos.",
};
const diskHelp: Code = {
  python: "Para leer texto usa with open(ruta, encoding='utf-8') as archivo y archivo.read(). with cierra el recurso aunque haya un error. El modo 'w' reemplaza el contenido al escribir. json.load analiza JSON y json.dump lo guarda. Para JSON compacto sin salto final, utiliza ensure_ascii=False y separators=(',', ':'). Analizar no sustituye validar la estructura.",
  javascript: "El módulo fs permite leer texto con fs.readFileSync(ruta, 'utf8') y escribirlo con fs.writeFileSync(ruta, texto, 'utf8'). Son operaciones síncronas del entorno aislado, no del navegador. JSON.parse analiza el texto; JSON.stringify produce JSON compacto sin salto final. Comprueba la estructura después de analizarla.",
  typescript: "El módulo fs preparado permite leer texto con fs.readFileSync(ruta, 'utf8') y escribirlo con fs.writeFileSync(ruta, texto, 'utf8'). JSON.parse analiza texto y JSON.stringify produce JSON compacto sin salto final. Una anotación no valida datos. En almacenamiento, cargar<T>() declara el tipo del recurso controlado por el proyecto, no una validación de archivos desconocidos.",
};
const standaloneProblems: Record<string, string> = {
  "gastos-validacion": "Gestor de gastos, hito 2: valida y resume movimientos. Recibes una lista de fichas con categoria, un texto, e importe, un entero en céntimos. Acepta solo casa u ocio con importe mayor o igual a cero; rechaza los demás movimientos sin interrumpir el recorrido. Devuelve {total, porCategoria, rechazados}: la suma aceptada, las sumas por categoría presente y la cantidad de movimientos rechazados. Cero es válido; la lista vacía devuelve {total:0, porCategoria:{}, rechazados:0}. Completa también las pruebas propias para vacío, cero y rechazo; no sustituyen los casos oficiales.",
  "inventario-persistente": "Inventario persistente, hito 2: conecta reglas y almacenamiento. Recibes una lista de movimientos con producto, pan o sal, y cambio, un entero. Carga estado.json con {pan:2} al principio; si ya existe guardado.json, recupera ese estado en su lugar. Procesa los movimientos en orden y rechaza, sin aplicarlos, los que dejarían un producto con existencias negativas. Guarda en guardado.json, reabre y devuelve {stock, rechazados}: las existencias completas y la cantidad de movimientos rechazados en esta llamada. Mantén las reglas separadas del almacenamiento.",
  "agenda-almacenamiento": "Agenda, hito 2: incorpora almacenamiento. Recibes una lista de comandos con accion y titulo. crear añade al final una tarea con ese titulo y hecha en falso; completar cambia hecha a verdadero en las tareas de ese título, sin crear ninguna si no existe. Los títulos nuevos son no vacíos y únicos; ignora acciones desconocidas. Empieza cargando estado.json, con leer pendiente, solo si aún no existe guardado.json; en caso contrario recupera este último. Aplica los comandos, guarda en guardado.json y reabre la instantánea. Devuelve la lista completa de tareas en orden de creación, incluidas las anteriores. No reinicies la lista a vacío en main.",
  "agenda-regresion": "Agenda, hito 3: corrige la conexión y conserva pruebas. Recibes una lista de comandos con accion y titulo: crear añade al final una tarea con ese titulo y hecha en falso; completar marca las tareas de ese título sin crear otras; ignora acciones desconocidas. Los títulos nuevos son no vacíos y únicos. Carga guardado.json si existe; si no, estado.json con leer pendiente. El fragmento defectuoso aplicar([], comandos) pierde ese estado: conecta cargar con aplicar antes de guardar y reabrir guardado.json. Devuelve todas las tareas recuperadas en orden de creación. Conserva leer pendiente ante comandos vacíos y añade una prueba de completar dos veces sin duplicar ni borrar tareas.",
};
function projectLesson(d: ProjectOptions) {
  const problem = standaloneProblems[d.key] ?? d.problem;
  const produced = producedFiles[d.key];
  const persistence = persistentResults[d.key];
  if (produced && produced.contents.length !== d.cases.length) throw new Error(`Faltan expectativas de archivo: ${d.key}`);
  if (persistence && persistence.length !== d.cases.length) throw new Error(`Faltan expectativas de persistencia: ${d.key}`);
  const signature = `export function solve(data: ${d.input}): ${d.output}`;
  const wrap = (language: Language, body: string) => {
    if (language === "python") return `def solve(data):\n${body.split("\n").map(line => `    ${line}`).join("\n")}\n`;
    if (language === "javascript") return `function solve(data) {\n${body}\n}\nmodule.exports = solve;\n`;
    // El formato editorial común declara dependencias junto al cuerpo. En TS
    // se emiten imports reales al nivel de módulo para comprobar también el
    // contrato entre archivos, no solo una aserción de tipo de require.
    const imports: string[] = [];
    const functionBody = body.replace(/const \{ ([\w, ]+) \} = require\('(\.\/\w+)'\) as \{ [^\n]+ \};\n/g, (_, names: string, path: string) => {
      imports.push(`import { ${names} } from '${path}';`);
      return "";
    });
    return `${imports.length ? imports.join("\n") + "\n" : ""}${signature} {\n${functionBody}\n}\n`;
  };
  const fallback = d.output === "number" ? "0" : d.output.endsWith("[]") ? "[]" : d.output === "string" ? '""' : d.output.includes("stock") ? "{ stock: {}, rechazados: 0 }" : d.output.includes("rechazados") ? "{ total: 0, porCategoria: {}, rechazados: 0 }" : "{ total: 0, porCategoria: {} }";
  const projects = {} as Record<Language, ProjectDefinition>;
  const projectSolutions = {} as Record<Language, ProjectFile[]>;
  const solutions = {} as Code;
  const starters = {} as Code;
  for (const language of ["python", "javascript", "typescript"] as const) {
    const ext = extensions[language];
    solutions[language] = wrap(language, d.code[language]);
    starters[language] = wrap(language, d.starter?.[language] ?? (language === "python" ? "# Completa los requisitos; conserva el contrato.\nreturn None" : `// Completa los requisitos; conserva el contrato.\nreturn ${language === "typescript" ? fallback : "null"};`));
    const files: ProjectFile[] = [{ path: `main.${ext}`, content: starters[language] }];
    const solved: ProjectFile[] = [{ path: `main.${ext}`, content: solutions[language] }];
    for (const helper of d.helpers ?? []) {
      files.push({ path: `${helper.name}.${ext}`, content: helper.starter?.[language] ?? helper.code[language], readOnly: !helper.editable });
      solved.push({ path: `${helper.name}.${ext}`, content: helper.code[language], readOnly: !helper.editable });
    }
    if (d.ownTests) {
      files.push({ path: `pruebas.${ext}`, content: d.ownTests[language] });
      solved.push({ path: `pruebas.${ext}`, content: d.ownTests[language] });
    }
    files.push(...(d.resources ?? [])); solved.push(...(d.resources ?? []));
    projects[language] = { version: 1, entrypoint: `main.${ext}`, files, ...(persistence ? { verifyPersistence: true } : {}), ...(d.ownTests ? { testEntrypoint: `pruebas.${ext}` } : {}), ...(d.previous ? { previousStep: `logica-${d.previous}` } : {}) };
    projectSolutions[language] = solved;
  }
  const explanation = `${d.theory}\n\nPlan: separa las operaciones, comprueba la entrada, ejecuta el recorrido y devuelve el resultado calculado. Abre cada archivo de la solución para seguir la transferencia de datos. Las pruebas oficiales evalúan resultados independientes: no certifican organización interna ni calidad de una suite por un contador que imprima el programa.`;
  const e: ProjectLesson = {
    slug: d.key, title: d.key, description: d.problem.split(". ")[0].slice(0, 290), category: "Fundamentos", level: "INTERMEDIATE", minutes: 25,
    statement: `${problem}\n\nCompleta los archivos editables de la plantilla. La aplicación llama a solve(data) con los datos descritos; entrega la respuesta con return, sin leer la entrada manualmente. Los archivos marcados como lectura ya están preparados y no se modifican.\n\n${d.theory}\n\nCriterios de aceptación: respeta las salidas descritas, comprueba el vacío y los límites permitidos y conserva separados los archivos del proyecto. Cada caso parte de un disco aislado limpio. Puedes escribir y reabrir archivos durante ese caso, pero no se conservan entre envíos.`,
    constraints: ["Hasta 100 elementos; enteros entre -1000 y 1000 salvo límites más específicos.", "No instales paquetes. Los recursos públicos no contienen respuestas de casos oficiales.", "El disco del sandbox no es la base de datos de Itera ni el disco del servidor web."],
    objective: d.problem.split(". ")[0], practiceGoals: [d.problem.split(". ")[0], "Comprobar casos límite y explicar el reparto de responsabilidades."], prerequisites: ["Bloques anteriores de esta ruta; los prerrequisitos orientan y no bloquean."],
    hints: d.hints, explanation, explanations: { python: explanation, javascript: explanation, typescript: explanation },
    python: solutions.python, javascript: solutions.javascript, typescript: solutions.typescript, starters,
    typescriptContract: `const __iteraContract: (data: ${d.input}) => ${d.output} = solve;`,
    projects, projectSolutions, tests: d.cases.map(([input, expected], i) => ({ input, expected, visible: i < 2, ...(produced ? { expectedFiles: [{ path: produced.path, content: produced.contents[i] }] } : {}), ...(persistence ? { expectedPersistence: persistence[i] } : {}) })),
    complexity: "Cuenta los elementos recorridos, las copias y el tamaño del texto leído o escrito; leer todo un archivo requiere memoria proporcional a su contenido.",
    commonErrors: ["Confundir una ruta local de módulo con un paquete externo.", "Suponer que el disco se conserva entre envíos.", "Escribir un archivo sin volver a abrirlo para verificar sus datos."],
  };
  if (produced) {
    const format = produced.path.endsWith(".json") ? " JSON UTF-8 compacto, sin espacios de separación ni salto final. Conserva el orden de las listas y de inserción de las claves: stock inicial antes de productos nuevos; en tareas, titulo antes de hecha." : " Texto UTF-8 exacto, sin añadir salto final.";
    e.statement += `\n\nArchivo evaluado: ${produced.path}, que debe crearse durante esta ejecución y no forma parte de la plantilla.${format} Los recursos iniciales no se modifican: carga el recurso y guarda una instantánea nueva. Se comprueba el contenido del archivo además del valor devuelto; devolver el resultado sin escribir no basta.`;
    e.explanation += `\n\nArchivo comprobado: crea y reabre ${produced.path}.${format} Después del guardado se consulta el archivo producido, sin sobrescribir recursos iniciales.${persistence ? " Además se comprueba la segunda llamada en un proceso nuevo, como se detalla en el contrato." : " Esta actividad verifica un solo proceso, no dos procesos secuenciales."}`;
    e.constraints.push(`Genera ${produced.path} con el formato indicado; no lo añadas como recurso inicial.`);
  }
  if (persistence) {
    const secondCall = "Cada caso ejecuta primero solve con sus comandos y luego solve([]) en un proceso nuevo sobre el mismo directorio, sin reconstruir los recursos. cargar() debe preferir guardado.json cuando existe y recurrir a estado.json solo antes del primer guardado. La segunda llamada recupera el estado final desde el archivo, no desde variables globales; conserva guardado.json con el mismo contenido exacto después de ambas llamadas. En inventario devuelve el mismo stock y rechazados: 0, porque la segunda entrada no contiene movimientos; en agenda devuelve las mismas tareas finales. El disco se reinicia para el siguiente caso y no se conserva entre envíos.";
    e.statement += `\n\nPersistencia entre procesos: ${secondCall}`;
    e.explanation += `\n\n${secondCall}`;
    e.constraints.push("La segunda solve([]) debe recuperar el estado en otro proceso; no basta una variable global ni recargar siempre el recurso inicial.");
  }
  // La revisión se construye por lenguaje desde el origen editorial. No se
  // filtran frases ni se sustituyen nombres de lenguajes en el navegador.
  const help = (language: Language) => `${d.helpers?.length ? moduleHelp[language] : entryHelp[language]}${produced || d.resources?.length ? `\n\n${diskHelp[language]}` : ""}${language === "typescript" ? `\n\nContrato: ${signature}. Devuelve ${d.output}.` : ""}`;
  e.statements = { python: `${e.statement}\n\n${help("python")}`, javascript: `${e.statement}\n\n${help("javascript")}`, typescript: `${e.statement}\n\n${help("typescript")}` };
  e.explanations = { python: `${e.explanation}\n\n${help("python")}`, javascript: `${e.explanation}\n\n${help("javascript")}`, typescript: `${e.explanation}\n\n${help("typescript")}` };
  fundamentalsProjectLessons.set(d.key, e);
  return e;
}

const imports = { javascript: "const { transformar } = require('./reglas');" };
const moduleRule: Code = { python: "def transformar(valor):\n    return valor * 4\n", javascript: "function transformar(valor) { return valor * 4; }\nmodule.exports = { transformar };\n", typescript: "export function transformar(valor: number): number { return valor * 4; }\n" };
const typedImport = "// import vincula el nombre exportado del módulo local.\n";
projectLesson({ key: "importa-preparado", problem: "Importa transformar desde el módulo reglas preparado y devuelve su resultado para el entero recibido. El módulo multiplica por cuatro; no copies su implementación en main.", input: "number", output: "number", code: { python: "from reglas import transformar\nreturn transformar(data)", javascript: `${imports.javascript}\nreturn transformar(data);`, typescript: "const { transformar } = require('./reglas') as { transformar: (valor: number) => number };\nreturn transformar(data);" }, helpers: [{name:"reglas",code:moduleRule}], cases: [[3,12],[0,0],[-2,-8],[9,36]], hints: ["El módulo ya contiene la operación.","Importa el nombre transformar, no el archivo como un número.","Devuelve transformar(data) desde main."], theory: "Un módulo es un archivo real con nombres reutilizables. Importar una función permite llamarla sin copiar su código. El archivo reglas ya ofrece transformar: importa ese nombre en main, pásale data y devuelve el valor que te entrega." });
const square: Code = { python: "def cuadrado(n):\n    return n * n\n", javascript: "function cuadrado(n) { return n * n; }\nmodule.exports = { cuadrado };\n", typescript: "export function cuadrado(n: number): number { return n * n; }\n" };
const squareStarter: Code = { python: "def cuadrado(n):\n    return 0\n", javascript: "function cuadrado(n) { return 0; }\nmodule.exports = { cuadrado };\n", typescript: "export function cuadrado(n: number): number { return 0; }\n" };
projectLesson({ key: "extrae-modulo", problem: "Separa tu función cuadrado en reglas y úsala desde main para devolver el cuadrado del entero recibido. Completa ambos archivos editables.", input: "number", output: "number", code: { python: "from reglas import cuadrado\nreturn cuadrado(data)", javascript: "const { cuadrado } = require('./reglas');\nreturn cuadrado(data);", typescript: "const { cuadrado } = require('./reglas') as { cuadrado: (n: number) => number };\nreturn cuadrado(data);" }, helpers: [{name:"reglas",code:square,starter:squareStarter,editable:true}], cases: [[3,9],[0,0],[-4,16],[7,49]], hints: ["La función debe vivir en reglas.","Exporta el mismo nombre que importas.","Implementa n * n y llama cuadrado(data)."], theory: "Separar una función exige acordar su nombre y contrato entre archivos. reglas calcula el cuadrado y main conecta la entrada con esa función. El nombre ofrecido por reglas debe coincidir con el que importa main; conserva las firmas de las plantillas." });
const price: Code = { python: "def coste(precio, unidades):\n    return precio * unidades + 3\n", javascript: "function coste(precio, unidades) { return precio * unidades + 3; }\nmodule.exports = { coste };\n", typescript: "export function coste(precio: number, unidades: number): number { return precio * unidades + 3; }\n" };
projectLesson({ key: "separa-reglas-io", problem: "Separa negocio y adaptación de entrada/salida. main recibe precio y unidades, llama coste de reglas y devuelve el texto Total: seguido de espacio y el resultado. La regla cobra precio por unidades más 3 fijos; reglas no imprime ni lee entrada.", input: "{ precio: number; unidades: number }", output: "string", code: { python: "from reglas import coste\nreturn 'Total: ' + str(coste(data['precio'], data['unidades']))", javascript: "const { coste } = require('./reglas');\nreturn 'Total: ' + coste(data.precio, data.unidades);", typescript: "const { coste } = require('./reglas') as { coste: (precio: number, unidades: number) => number };\nreturn 'Total: ' + coste(data.precio, data.unidades);" }, helpers: [{name:"reglas",code:price,editable:true,starter:{python:"def coste(precio, unidades):\n    return 0\n",javascript:"function coste(precio, unidades) { return 0; }\nmodule.exports = { coste };\n",typescript:"export function coste(precio: number, unidades: number): number { return 0; }\n"}}], cases: [[{precio:2,unidades:4},"Total: 11"],[{precio:0,unidades:0},"Total: 3"],[{precio:7,unidades:1},"Total: 10"]], hints: ["La regla devuelve un número.","El formato de salida pertenece a main.","Concatena Total: y el coste calculado."], theory: "Una regla pura puede probarse sin terminal ni disco. El adaptador traduce la entrada recibida y construye la salida; no dupliques la regla en ambos archivos." });
projectLesson({ key: "repara-importacion", problem: "Resuelve un nombre exportado incorrecto. El fragmento defectuoso pide transformarCuadrado a reglas, pero el archivo exporta cuadrado. La plantilla no ejecuta ese import defectuoso: añade la importación correcta y devuelve cuadrado(data) + 1.", input: "number", output: "number", code: { python: "from reglas import cuadrado\nreturn cuadrado(data) + 1", javascript: "const { cuadrado } = require('./reglas');\nreturn cuadrado(data) + 1;", typescript: "const { cuadrado } = require('./reglas') as { cuadrado: (n: number) => number };\nreturn cuadrado(data) + 1;" }, helpers: [{name:"reglas",code:square}], cases: [[2,5],[0,1],[-3,10],[1,2]], hints: ["Comprueba archivo y nombre exportado por separado.","El nombre disponible es cuadrado.","Importa cuadrado de reglas y suma uno a su retorno."], theory: "Un error de importación puede señalar una ruta inexistente o un nombre no exportado. Revisa el mensaje y la línea; no cambies una ruta local por un paquete. Los fragmentos defectuosos se explican fuera de la plantilla para mantenerla ejecutable." });
const format: Code = { python: "def etiqueta(n):\n    return 'Resultado: ' + str(n)\n", javascript: "function etiqueta(n) { return 'Resultado: ' + n; }\nmodule.exports = { etiqueta };\n", typescript: "export function etiqueta(n: number): string { return 'Resultado: ' + n; }\n" };
projectLesson({ key: "organiza-modulos", problem: "Organiza tres módulos: reglas calcula el cuadrado, formato construye Resultado: seguido de espacio y el número, main conecta ambos. Devuelve el texto para el entero recibido.", input: "number", output: "string", code: { python: "from reglas import cuadrado\nfrom formato import etiqueta\nreturn etiqueta(cuadrado(data))", javascript: "const { cuadrado } = require('./reglas');\nconst { etiqueta } = require('./formato');\nreturn etiqueta(cuadrado(data));", typescript: `${typedImport}const { cuadrado } = require('./reglas') as { cuadrado: (n: number) => number };\nconst { etiqueta } = require('./formato') as { etiqueta: (n: number) => string };\nreturn etiqueta(cuadrado(data));` }, helpers: [{name:"reglas",code:square,starter:squareStarter,editable:true},{name:"formato",code:format,editable:true}], cases: [[3,"Resultado: 9"],[0,"Resultado: 0"],[-5,"Resultado: 25"]], hints: ["Cada archivo tiene una responsabilidad.","Pasa el número de reglas a formato.","Devuelve etiqueta(cuadrado(data))."], theory: "Un diseño pequeño no necesita paquetes externos. Una dependencia va del adaptador hacia reglas y formato; evita imports circulares y trabajo de entrada/salida al importar." });

const fsPy = "import json";
const fsJs = "const fs = require('fs');";
const fsTs = "const fs = require('fs') as { readFileSync: (path: string, encoding: string) => string; writeFileSync: (path: string, content: string, encoding: string) => void; existsSync: (path: string) => boolean };";
const fileTheory = "Un archivo contiene texto que puedes leer, transformar y volver a guardar. Leer JSON consta de dos pasos: obtener el texto y analizarlo. Después comprueba que los datos tienen la estructura exigida. Escribir reemplaza el archivo indicado; vuelve a abrirlo para comprobar lo guardado. Estas operaciones ocurren dentro del entorno aislado de ejecución, no en el navegador ni en el disco del servidor web.";
projectLesson({
  key: "lee-archivo",
  problem: "Lee el archivo real datos.txt preparado, que contiene Sol y Luna en líneas distintas. Recibe un índice -1, 0 o 1 y devuelve esa línea sin salto final. -1 significa la última línea. No sustituyas la lectura por una lista escrita en el código.",
  input: "number", output: "string",
  code: {
    python: "with open('datos.txt', encoding='utf-8') as archivo:\n    lineas = archivo.read().splitlines()\nreturn lineas[data]",
    javascript: `${fsJs}\nconst lineas = fs.readFileSync('datos.txt', 'utf8').trim().split('\\n');\nreturn lineas[data < 0 ? lineas.length - 1 : data];`,
    typescript: `${fsTs}\nconst lineas = fs.readFileSync('datos.txt', 'utf8').trim().split('\\n');\nreturn lineas[data < 0 ? lineas.length - 1 : data];`,
  },
  resources: [{ path: "datos.txt", content: "Sol\nLuna\n", readOnly: true }],
  cases: [[0, "Sol"], [1, "Luna"], [-1, "Luna"]],
  hints: ["Abre datos.txt dentro de solve.", "Separa las líneas y elimina el salto final.", "Consulta el índice recibido después de leer; normaliza -1 si tu lenguaje no admite índices negativos."],
  theory: `${fileTheory} Separa el texto leído en líneas y devuelve solo la seleccionada, sin su salto final. Cuando el índice recibido sea -1, selecciona la posición longitud menos uno. No escribas las respuestas directamente: deben proceder del archivo preparado.`,
});
projectLesson({key:"escribe-archivo",problem:"Transforma y escribe un archivo real. Lee mensaje.txt, concatena el sufijo recibido, escribe resultado.txt, vuelve a abrirlo y devuelve su contenido exacto.",input:"string",output:"string",code:{python:"with open('mensaje.txt', encoding='utf-8') as archivo:\n    texto = archivo.read()\nwith open('resultado.txt', 'w', encoding='utf-8') as archivo:\n    archivo.write(texto + data)\nwith open('resultado.txt', encoding='utf-8') as archivo:\n    return archivo.read()",javascript:`${fsJs}\nfs.writeFileSync('resultado.txt', fs.readFileSync('mensaje.txt', 'utf8') + data, 'utf8');\nreturn fs.readFileSync('resultado.txt', 'utf8');`,typescript:`${fsTs}\nfs.writeFileSync('resultado.txt', fs.readFileSync('mensaje.txt', 'utf8') + data, 'utf8');\nreturn fs.readFileSync('resultado.txt', 'utf8');`},resources:[{path:"mensaje.txt",content:"Hola",readOnly:true}],cases:[[" Ada","Hola Ada"],["","Hola"],["!","Hola!"]],hints:["La salida debe proceder de reabrir resultado.txt.","El modo w reemplaza contenido.","Lee, transforma, escribe y vuelve a leer en ese orden."],theory:fileTheory});
projectLesson({
  key: "valida-json",
  problem: "Lee y valida un documento JSON real. Recibe documento (valido, negativo, texto, ausente o nulo) y cantidad entera. Abre documento + '.json'. Devuelve configuracion invalida si no es una ficha con limite entero no negativo. Si es válida, devuelve aceptada para 0 <= cantidad <= limite y rechazada en otro caso. Los cinco recursos preparados tienen JSON sintácticamente válido, pero no todos tienen una estructura válida.",
  input: "{ documento: string; cantidad: number }", output: "string",
  code: {
    python: `${fsPy}\nwith open(data['documento'] + '.json', encoding='utf-8') as archivo:\n    config = json.load(archivo)\nif not isinstance(config, dict): return 'configuracion invalida'\nlimite = config.get('limite')\nif type(limite) is not int or limite < 0: return 'configuracion invalida'\nreturn 'aceptada' if 0 <= data['cantidad'] <= limite else 'rechazada'`,
    javascript: `${fsJs}\nconst config = JSON.parse(fs.readFileSync(data.documento + '.json', 'utf8'));\nif (typeof config !== 'object' || config === null || !Number.isInteger(config.limite) || config.limite < 0) return 'configuracion invalida';\nreturn data.cantidad >= 0 && data.cantidad <= config.limite ? 'aceptada' : 'rechazada';`,
    typescript: `${fsTs}\nconst config: unknown = JSON.parse(fs.readFileSync(data.documento + '.json', 'utf8'));\nif (typeof config !== 'object' || config === null || !('limite' in config) || typeof config.limite !== 'number' || !Number.isInteger(config.limite) || config.limite < 0) return 'configuracion invalida';\nreturn data.cantidad >= 0 && data.cantidad <= config.limite ? 'aceptada' : 'rechazada';`,
  },
  resources: [{ path: "valido.json", content: '{"limite":5}', readOnly: true }, { path: "negativo.json", content: '{"limite":-1}', readOnly: true }, { path: "texto.json", content: '{"limite":"5"}', readOnly: true }, { path: "ausente.json", content: '{}', readOnly: true }, { path: "nulo.json", content: 'null', readOnly: true }],
  cases: [[{ documento: "valido", cantidad: 0 }, "aceptada"], [{ documento: "texto", cantidad: 1 }, "configuracion invalida"], [{ documento: "valido", cantidad: 5 }, "aceptada"], [{ documento: "valido", cantidad: 6 }, "rechazada"], [{ documento: "valido", cantidad: -1 }, "rechazada"], [{ documento: "negativo", cantidad: 0 }, "configuracion invalida"], [{ documento: "ausente", cantidad: 0 }, "configuracion invalida"], [{ documento: "nulo", cantidad: 0 }, "configuracion invalida"]],
  hints: ["Analizar JSON no valida su estructura.", "Comprueba el tipo de la ficha y de limite antes de comparar.", "Rechaza un limite ausente, textual o negativo; después incluye cero y el límite."],
  theory: `${fileTheory} Comprueba que la configuración es una ficha y que limite existe y contiene un entero válido, no un booleano. Cada recurso permite comprobar una regla distinta; no basta probar siempre la configuración correcta.`,
});
projectLesson({
  key: "guarda-recupera",
  problem: "Guarda y recupera una lista de enteros. Recibe hasta 100 enteros, escríbelos como JSON en guardado.json, cierra y reabre el archivo y devuelve la lista recuperada. No devuelvas directamente data.",
  input: "number[]", output: "number[]",
  code: {
    python: `${fsPy}\nwith open('guardado.json', 'w', encoding='utf-8') as archivo:\n    json.dump(data, archivo, ensure_ascii=False, separators=(',', ':'))\nwith open('guardado.json', encoding='utf-8') as archivo:\n    return json.load(archivo)`,
    javascript: `${fsJs}\nfs.writeFileSync('guardado.json', JSON.stringify(data), 'utf8');\nreturn JSON.parse(fs.readFileSync('guardado.json', 'utf8'));`,
    typescript: `${fsTs}\nfs.writeFileSync('guardado.json', JSON.stringify(data), 'utf8');\nconst valores: number[] = JSON.parse(fs.readFileSync('guardado.json', 'utf8'));\nreturn valores;`,
  },
  cases: [[[1,2],[1,2]],[[],[]],[[-3,0,3],[-3,0,3]]],
  hints: ["Serializa antes de escribir.", "Cierra el archivo de escritura antes de leer.", "Devuelve el JSON analizado desde la lectura."],
  theory: `${fileTheory} En esta actividad el programa controla los datos escritos: la lista recuperada tiene la estructura que acabas de guardar. Esto comprueba reapertura en el mismo proceso, no persistencia entre envíos ni entre procesos.`,
});
projectLesson({key:"recupera-archivo-invalido",problem:"Recupera un archivo inexistente o inválido. Recibe modo: ausente, roto o valido. Elige falta.json, roto.json o valido.json respectivamente. Devuelve el valor entero guardado, o 0 si no existe o el JSON está roto. Los recursos preparados contienen texto inválido y el número 7.",input:"string",output:"number",code:{python:`${fsPy}\nruta = 'falta.json'\nif data == 'roto': ruta = 'roto.json'\nif data == 'valido': ruta = 'valido.json'\ntry:\n    with open(ruta, encoding='utf-8') as archivo:\n        return json.load(archivo)\nexcept (FileNotFoundError, json.JSONDecodeError):\n    return 0`,javascript:`${fsJs}\nlet ruta = 'falta.json'; if (data === 'roto') ruta = 'roto.json'; if (data === 'valido') ruta = 'valido.json';\nif (!fs.existsSync(ruta)) return 0;\ntry { return JSON.parse(fs.readFileSync(ruta, 'utf8')); } catch (error) { if (error instanceof SyntaxError) return 0; throw error; }`,typescript:`${fsTs}\nlet ruta = 'falta.json'; if (data === 'roto') ruta = 'roto.json'; if (data === 'valido') ruta = 'valido.json';\nif (!fs.existsSync(ruta)) return 0;\ntry { const valor: number = JSON.parse(fs.readFileSync(ruta, 'utf8')); return valor; } catch (error: unknown) { if (error instanceof SyntaxError) return 0; throw error; }`},resources:[{path:"roto.json",content:"{roto",readOnly:true},{path:"valido.json",content:"7",readOnly:true}],cases:[["ausente",0],["roto",0],["valido",7]],hints:["La ausencia y el JSON roto son errores diferentes.","Captura solo errores esperados.","Separa la comprobación de existencia del análisis del contenido; ambos pueden necesitar recuperación."],theory:`${fileTheory} La ausencia del archivo y un contenido que no se puede analizar requieren recuperar con cero. Tratar estos casos esperados no significa ocultar todos los errores: los fallos de programación deben seguir siendo visibles.`});
projectLesson({
  key: "actualiza-persistidos",
  problem: "Actualiza datos sin perder registros anteriores. historial.json empieza en [2,4]. Recibe una lista de enteros que añadir, carga ese historial, añade en orden, guarda la instantánea completa en guardado.json y reabre ese archivo nuevo. Devuelve todos los registros recuperados, incluidos los anteriores. Conserva historial.json como recurso inicial.",
  input: "number[]", output: "number[]",
  code: {
    python: `${fsPy}\nwith open('historial.json', encoding='utf-8') as archivo:\n    historial = json.load(archivo)\nfor n in data: historial.append(n)\nwith open('guardado.json', 'w', encoding='utf-8') as archivo:\n    json.dump(historial, archivo, ensure_ascii=False, separators=(',', ':'))\nwith open('guardado.json', encoding='utf-8') as archivo:\n    return json.load(archivo)`,
    javascript: `${fsJs}\nconst historial = JSON.parse(fs.readFileSync('historial.json', 'utf8'));\nfor (const n of data) historial.push(n);\nfs.writeFileSync('guardado.json', JSON.stringify(historial), 'utf8');\nreturn JSON.parse(fs.readFileSync('guardado.json', 'utf8'));`,
    typescript: `${fsTs}\nconst historial: number[] = JSON.parse(fs.readFileSync('historial.json', 'utf8'));\nfor (const n of data) historial.push(n);\nfs.writeFileSync('guardado.json', JSON.stringify(historial), 'utf8');\nreturn JSON.parse(fs.readFileSync('guardado.json', 'utf8')) as number[];`,
  },
  resources: [{ path: "historial.json", content: "[2,4]", readOnly: true }],
  cases: [[[6],[2,4,6]],[[],[2,4]],[[-1,0],[2,4,-1,0]]],
  hints: ["Abrir el recurso inicial en w antes de leer borraría el historial.", "Carga y modifica antes de guardar en guardado.json.", "Reabre guardado.json y devuelve el historial completo."],
  theory: `${fileTheory} Actualizar requiere leer-modificar-escribir. Aquí se conserva el recurso inicial y se escribe una instantánea nueva, para evaluar el archivo producido por separado. Cada prueba reinicia los recursos; la segunda entrada no hereda escrituras de la primera. No se promete durabilidad ante fallos ni escritura atómica del sistema de archivos.`,
});

const expenseCode: Code = {
  python: "total = 0\npor_categoria = {}\nfor movimiento in data:\n    total += movimiento['importe']\n    categoria = movimiento['categoria']\n    por_categoria[categoria] = por_categoria.get(categoria, 0) + movimiento['importe']\nreturn {'total': total, 'porCategoria': por_categoria}",
  javascript: "let total = 0; const porCategoria = {};\nfor (const movimiento of data) { total += movimiento.importe; const c = movimiento.categoria; porCategoria[c] = (porCategoria[c] ?? 0) + movimiento.importe; }\nreturn { total, porCategoria };",
  typescript: "let total = 0; const porCategoria: Record<string, number> = {};\nfor (const movimiento of data) { total += movimiento.importe; const c = movimiento.categoria; porCategoria[c] = (porCategoria[c] ?? 0) + movimiento.importe; }\nreturn { total, porCategoria };",
};
// Antes de mapas, las categorías están acotadas y se enseñan los accesos por clave.
const expenseTheory = "Este proyecto lleva un registro de gastos, no un saldo que rechaza retiradas. No necesita archivos de datos. Las categorías permitidas son casa y ocio; guarda un total por categoría y otro global. Al encontrar una categoría por primera vez, su total anterior es cero. Los importes son enteros en céntimos para evitar redondeos. La importación de solve ya está preparada en el archivo de pruebas: conserva esa línea y completa las aserciones. No necesitas crear módulos propios todavía.";
projectLesson({key:"gastos-registro",problem:"Gestor de gastos, hito 1: registra y resume movimientos. Recibe una lista de fichas {categoria, importe}, con categoria casa u ocio e importe no negativo en céntimos. Devuelve {total, porCategoria}, incluyendo solo categorías presentes. Cero es válido y la lista vacía devuelve {total:0, porCategoria:{}}.",input:"{ categoria: string; importe: number }[]",output:"{ total: number; porCategoria: Record<string, number> }",code:expenseCode,cases:[[[{categoria:"casa",importe:4},{categoria:"ocio",importe:2},{categoria:"casa",importe:1}],{total:7,porCategoria:{casa:5,ocio:2}}],[[],{total:0,porCategoria:{}}],[[{categoria:"ocio",importe:0}],{total:0,porCategoria:{ocio:0}}]],hints:["Mantén total y un total por categoría.","Inicializa cada categoría al verla por primera vez.","Suma cada importe tanto al total como a su categoría."],theory:expenseTheory});
const ownExpenseTests: Code = {
  python:"from main import solve\nassert solve([]) == {'total': 0, 'porCategoria': {}, 'rechazados': 0}\nassert solve([{'categoria': 'ocio', 'importe': 0}])['rechazados'] == 0\nassert solve([{'categoria': 'otra', 'importe': 3}])['rechazados'] == 1\n",
  javascript:"const assert = require('node:assert/strict');\nconst solve = require('./main');\nassert.deepEqual(solve([]), { total: 0, porCategoria: {}, rechazados: 0 });\nassert.equal(solve([{categoria:'ocio', importe:0}]).rechazados, 0);\nassert.equal(solve([{categoria:'otra', importe:3}]).rechazados, 1);\n",
  typescript:"import { solve } from './main';\nconst assert = require('node:assert/strict');\nassert.deepEqual(solve([]), { total: 0, porCategoria: {}, rechazados: 0 });\nassert.equal(solve([{categoria:'ocio', importe:0}]).rechazados, 0);\nassert.equal(solve([{categoria:'otra', importe:3}]).rechazados, 1);\n",
};
projectLesson({key:"gastos-validacion",previous:"gastos-registro",problem:"Gestor de gastos, hito 2: conserva el resumen, añade validación y pruebas. Rechaza importe negativo o categoría distinta de casa/ocio. Devuelve {total, porCategoria, rechazados}; un inválido no interrumpe el resto. Completa pruebas propias para vacío, cero y rechazo, sin sustituir los casos oficiales.",input:"{ categoria: string; importe: number }[]",output:"{ total: number; porCategoria: Record<string, number>; rechazados: number }",code:{python:"total = 0\npor_categoria = {}\nrechazados = 0\nfor m in data:\n    if m['importe'] < 0 or m['categoria'] not in ['casa', 'ocio']:\n        rechazados += 1\n        continue\n    total += m['importe']\n    c = m['categoria']\n    por_categoria[c] = por_categoria.get(c, 0) + m['importe']\nreturn {'total': total, 'porCategoria': por_categoria, 'rechazados': rechazados}",javascript:"let total = 0; const porCategoria = {}; let rechazados = 0;\nfor (const m of data) { if (m.importe < 0 || (m.categoria !== 'casa' && m.categoria !== 'ocio')) { rechazados++; continue; } total += m.importe; porCategoria[m.categoria] = (porCategoria[m.categoria] ?? 0) + m.importe; }\nreturn { total, porCategoria, rechazados };",typescript:"let total = 0; const porCategoria: Record<string, number> = {}; let rechazados = 0;\nfor (const m of data) { if (m.importe < 0 || (m.categoria !== 'casa' && m.categoria !== 'ocio')) { rechazados++; continue; } total += m.importe; porCategoria[m.categoria] = (porCategoria[m.categoria] ?? 0) + m.importe; }\nreturn { total, porCategoria, rechazados };"},cases:[[[{categoria:"casa",importe:5},{categoria:"ocio",importe:-1},{categoria:"otra",importe:3}],{total:5,porCategoria:{casa:5},rechazados:2}],[[],{total:0,porCategoria:{},rechazados:0}],[[{categoria:"ocio",importe:0},{categoria:"casa",importe:2}],{total:2,porCategoria:{ocio:0,casa:2},rechazados:0}]],hints:["Valida antes de sumar.","continue pasa al siguiente elemento del bucle.","Conserva la prueba de cero: no es un rechazo."],theory:`${expenseTheory} continue salta el resto del paso actual. Este hito añade un contrato nuevo y tiene identidad independiente. Puedes copiar explícitamente tus archivos anteriores o empezar desde esta plantilla. Ejecutar tus pruebas no concede finalización.`,ownTests:ownExpenseTests});

const inventoryRule: Code = {
  python:"def aplicar(stock, movimientos):\n    rechazados = 0\n    for m in movimientos:\n        clave = m['producto']\n        siguiente = stock.get(clave, 0) + m['cambio']\n        if siguiente < 0:\n            rechazados += 1\n        else:\n            stock[clave] = siguiente\n    return rechazados\n",
  javascript:"function aplicar(stock, movimientos) { let rechazados = 0; for (const m of movimientos) { const siguiente = (stock[m.producto] ?? 0) + m.cambio; if (siguiente < 0) rechazados++; else stock[m.producto] = siguiente; } return rechazados; }\nmodule.exports = { aplicar };\n",
  typescript:"export function aplicar(stock: Record<string, number>, movimientos: { producto: string; cambio: number }[]): number { let rechazados = 0; for (const m of movimientos) { const siguiente = (stock[m.producto] ?? 0) + m.cambio; if (siguiente < 0) rechazados++; else stock[m.producto] = siguiente; } return rechazados; }\n",
};
const inventoryStarter: Code = {python:"def aplicar(stock, movimientos):\n    # Actualiza stock sin permitir existencias negativas.\n    return 0\n",javascript:"function aplicar(stock, movimientos) { return 0; }\nmodule.exports = { aplicar };\n",typescript:"export function aplicar(stock: Record<string, number>, movimientos: { producto: string; cambio: number }[]): number { return 0; }\n"};
const invInput = "{ producto: string; cambio: number }[]";
const invOutput = "{ stock: Record<string, number>; rechazados: number }";
const invCases: [Json, Json][] = [[[ {producto:"pan",cambio:3},{producto:"pan",cambio:-4},{producto:"pan",cambio:-1}],{stock:{pan:2},rechazados:1}],[[],{stock:{},rechazados:0}],[[{producto:"sal",cambio:-1},{producto:"pan",cambio:0}],{stock:{pan:0},rechazados:1}]];
projectLesson({key:"inventario-modular",problem:"Inventario persistente, hito 1: organiza reglas y adaptador. Empieza con stock vacío. Procesa movimientos con producto pan o sal y cambio entero. Rechaza los que dejarían existencias negativas; devuelve {stock, rechazados}. La función aplicar de reglas modifica stock intencionalmente. Este proyecto no reemplaza la actividad histórica inventario, que solo consolida movimientos.",input:invInput,output:invOutput,code:{python:"from reglas import aplicar\nstock = {}\nrechazados = aplicar(stock, data)\nreturn {'stock': stock, 'rechazados': rechazados}",javascript:"const { aplicar } = require('./reglas');\nconst stock = {};\nconst rechazados = aplicar(stock, data);\nreturn { stock, rechazados };",typescript:"const { aplicar } = require('./reglas') as { aplicar: (stock: Record<string, number>, movimientos: {producto:string;cambio:number}[]) => number };\nconst stock: Record<string, number> = {};\nconst rechazados = aplicar(stock, data);\nreturn { stock, rechazados };"},helpers:[{name:"reglas",code:inventoryRule,starter:inventoryStarter,editable:true}],cases:invCases,hints:["El módulo de reglas recibe el stock, no lo obtiene de una global.","Comprueba la existencia resultante antes de mutar.","Devuelve el número de rechazos y consulta stock en main."],theory:"Los mapas representan cantidades por producto. El contrato de aplicar declara una mutación intencional: el adaptador conserva la referencia y consulta el estado final. No confundas este proyecto con sumar cambios sin validar existencias."});
// La segunda llamada nace sin memoria del primer proceso: la prioridad de
// guardado.json es necesaria también antes de procesar la nueva entrada vacía.
const storage: Code = {
  python:"import json\ndef guardar(datos):\n    with open('guardado.json', 'w', encoding='utf-8') as archivo:\n        json.dump(datos, archivo, ensure_ascii=False, separators=(',', ':'))\ndef cargar():\n    try:\n        with open('guardado.json', encoding='utf-8') as archivo:\n            return json.load(archivo)\n    except FileNotFoundError:\n        with open('estado.json', encoding='utf-8') as archivo:\n            return json.load(archivo)\n",
  javascript:"const fs = require('fs');\nfunction guardar(datos) { fs.writeFileSync('guardado.json', JSON.stringify(datos), 'utf8'); }\nfunction cargar() { const ruta = fs.existsSync('guardado.json') ? 'guardado.json' : 'estado.json'; return JSON.parse(fs.readFileSync(ruta, 'utf8')); }\nmodule.exports = { guardar, cargar };\n",
  typescript:"const fs = require('fs') as { writeFileSync: (path: string, content: string, encoding: string) => void; readFileSync: (path: string, encoding: string) => string; existsSync: (path: string) => boolean };\nexport function guardar(datos: unknown): void { fs.writeFileSync('guardado.json', JSON.stringify(datos), 'utf8'); }\n// El archivo lo controla el proyecto; el consumidor declara el tipo guardado.\nexport function cargar<T>(): T { const ruta = fs.existsSync('guardado.json') ? 'guardado.json' : 'estado.json'; return JSON.parse(fs.readFileSync(ruta, 'utf8')) as T; }\n",
};
const inventoryTests: Code = {
  python: "from reglas import aplicar\nfrom almacenamiento import cargar, guardar\nstock = {'sal': 6}\nassert aplicar(stock, [{'producto': 'sal', 'cambio': -7}]) == 1\nassert stock == {'sal': 6}\nassert aplicar(stock, [{'producto': 'sal', 'cambio': -6}]) == 0\nguardar(stock)\nassert cargar() == {'sal': 0}\n",
  javascript: "const assert = require('node:assert/strict');\nconst { aplicar } = require('./reglas');\nconst { cargar, guardar } = require('./almacenamiento');\nconst stock = {sal:6};\nassert.equal(aplicar(stock, [{producto:'sal', cambio:-7}]), 1);\nassert.deepEqual(stock, {sal:6});\nassert.equal(aplicar(stock, [{producto:'sal', cambio:-6}]), 0);\nguardar(stock);\nassert.deepEqual(cargar(), {sal:0});\n",
  typescript: "import { aplicar } from './reglas';\nimport { cargar, guardar } from './almacenamiento';\nconst assert = require('node:assert/strict');\nconst stock: Record<string, number> = {sal:6};\nassert.equal(aplicar(stock, [{producto:'sal', cambio:-7}]), 1);\nassert.deepEqual(stock, {sal:6});\nassert.equal(aplicar(stock, [{producto:'sal', cambio:-6}]), 0);\nguardar(stock);\nassert.deepEqual(cargar(), {sal:0});\n",
};
projectLesson({
  key: "inventario-persistente", previous: "inventario-modular",
  problem: "Inventario persistente, hito 2: conserva las reglas y añade almacenamiento. Carga estado.json con {pan:2}, aplica movimientos pan/sal sin permitir negativos, guarda, reabre y devuelve {stock, rechazados} con el stock recuperado del disco. Mantén reglas separadas de almacenamiento.",
  input: invInput, output: invOutput,
  code: {
    python: "from reglas import aplicar\nfrom almacenamiento import cargar, guardar\nstock = cargar()\nrechazados = aplicar(stock, data)\nguardar(stock)\nreturn {'stock': cargar(), 'rechazados': rechazados}",
    javascript: "const { aplicar } = require('./reglas');\nconst { cargar, guardar } = require('./almacenamiento');\nconst stock = cargar(); const rechazados = aplicar(stock, data);\nguardar(stock);\nreturn { stock: cargar(), rechazados };",
    typescript: "const { aplicar } = require('./reglas') as { aplicar: (stock: Record<string, number>, movimientos: {producto:string;cambio:number}[]) => number };\nconst { cargar, guardar } = require('./almacenamiento') as { cargar: () => Record<string, number>; guardar: (datos: Record<string, number>) => void };\nconst stock: Record<string, number> = cargar(); const rechazados = aplicar(stock, data);\nguardar(stock);\nreturn { stock: cargar(), rechazados };",
  },
  helpers: [{ name: "reglas", code: inventoryRule, starter: inventoryStarter, editable: true }, { name: "almacenamiento", code: storage, editable: true }],
  resources: [{ path: "estado.json", content: '{"pan":2}', readOnly: true }],
  cases: [[[ { producto: "pan", cambio: -1 }, { producto: "sal", cambio: 3 }], { stock: { pan: 1, sal: 3 }, rechazados: 0 }], [[], { stock: { pan: 2 }, rechazados: 0 }], [[{ producto: "pan", cambio: -3 }, { producto: "pan", cambio: 1 }], { stock: { pan: 3 }, rechazados: 1 }]],
  hints: ["No empieces con stock vacío: carga el preparado.", "Reutiliza aplicar sin lectura de archivos dentro de reglas.", "Guarda y vuelve a cargar antes de devolver."],
  ownTests: inventoryTests,
  theory: `${fileTheory} Una reapertura dentro del mismo proceso no basta para demostrar persistencia entre procesos: este hito exige recuperar la instantánea con solve([]) en un proceso nuevo. Los rechazos pertenecen a los movimientos de cada llamada, no al stock guardado. La copia del hito anterior es explícita; conserva el original y el recurso inicial de este hito. El almacenamiento recupera el recurso controlado y lo escrito por el propio proyecto.`,
});

const agendaRule: Code = {
  python:"def aplicar(tareas, comandos):\n    for comando in comandos:\n        if comando['accion'] == 'crear':\n            tareas.append({'titulo': comando['titulo'], 'hecha': False})\n        elif comando['accion'] == 'completar':\n            for tarea in tareas:\n                if tarea['titulo'] == comando['titulo']: tarea['hecha'] = True\n    return tareas\n",
  javascript:"function aplicar(tareas, comandos) { for (const c of comandos) { if (c.accion === 'crear') tareas.push({titulo:c.titulo, hecha:false}); else if (c.accion === 'completar') for (const t of tareas) if (t.titulo === c.titulo) t.hecha = true; } return tareas; }\nmodule.exports = { aplicar };\n",
  typescript:"export type Tarea = { titulo: string; hecha: boolean };\nexport function aplicar(tareas: Tarea[], comandos: {accion:string;titulo:string}[]): Tarea[] { for (const c of comandos) { if (c.accion === 'crear') tareas.push({titulo:c.titulo, hecha:false}); else if (c.accion === 'completar') for (const t of tareas) if (t.titulo === c.titulo) t.hecha = true; } return tareas; }\n",
};
const agendaStarter: Code = {python:"def aplicar(tareas, comandos):\n    # Diseña las operaciones crear y completar.\n    return tareas\n",javascript:"function aplicar(tareas, comandos) { return tareas; }\nmodule.exports = { aplicar };\n",typescript:"export type Tarea = { titulo: string; hecha: boolean };\nexport function aplicar(tareas: Tarea[], comandos: {accion:string;titulo:string}[]): Tarea[] { return tareas; }\n"};
const agendaInput = "{ accion: string; titulo: string }[]";
const agendaOutput = "{ titulo: string; hecha: boolean }[]";
const agendaHelpers = [{name:"reglas",code:agendaRule,starter:agendaStarter,editable:true}];
const agendaInitial: ProjectFile[] = [{path:"estado.json",content:'[{"titulo":"leer","hecha":false}]',readOnly:true}];
const agendaMain: Code = {python:"from reglas import aplicar\nreturn aplicar([], data)",javascript:"const { aplicar } = require('./reglas');\nreturn aplicar([], data);",typescript:"const { aplicar } = require('./reglas') as { aplicar: (tareas: {titulo:string;hecha:boolean}[], comandos: {accion:string;titulo:string}[]) => {titulo:string;hecha:boolean}[] };\nreturn aplicar([], data);"};
projectLesson({key:"agenda-operaciones",problem:"Agenda, hito 1: diseña crear y completar. Empieza sin tareas. Recibe comandos {accion, titulo}; crear añade una tarea pendiente al final, completar marca las tareas de ese título. Completar un título inexistente no hace nada. Devuelve las tareas en orden de creación. Los títulos al crear son no vacíos y únicos; acciones desconocidas se ignoran.",input:agendaInput,output:agendaOutput,code:agendaMain,helpers:agendaHelpers,cases:[[[{accion:"crear",titulo:"leer"},{accion:"completar",titulo:"leer"}],[{titulo:"leer",hecha:true}]],[[],[]],[[{accion:"completar",titulo:"nada"},{accion:"crear",titulo:"andar"}],[{titulo:"andar",hecha:false}]]],hints:["Define una ficha de tarea y un recorrido de comandos.","Completar no debe crear tareas nuevas.","Conserva el orden; solo cambia hecha cuando coincide el título."],theory:"Este proyecto reúne funciones, registros, recorridos y módulos. Primero diseña el contrato de operaciones sin disco, para probar reglas independientemente del almacenamiento. El acceso libre permite empezar aquí con una plantilla propia."});
const agendaPersistent: Code = {python:"from reglas import aplicar\nfrom almacenamiento import cargar, guardar\ntareas = aplicar(cargar(), data)\nguardar(tareas)\nreturn cargar()",javascript:"const { aplicar } = require('./reglas');\nconst { cargar, guardar } = require('./almacenamiento');\nguardar(aplicar(cargar(), data));\nreturn cargar();",typescript:"type Tarea = {titulo:string;hecha:boolean};\nconst { aplicar } = require('./reglas') as { aplicar: (tareas: Tarea[], comandos: {accion:string;titulo:string}[]) => Tarea[] };\nconst { cargar, guardar } = require('./almacenamiento') as { cargar: () => Tarea[]; guardar: (datos: Tarea[]) => void };\nguardar(aplicar(cargar(), data));\nreturn cargar();"};
const agendaPersistCases: [Json,Json][] = [[[ {accion:"completar",titulo:"leer"}], [{titulo:"leer",hecha:true}]],[[],[{titulo:"leer",hecha:false}]],[[{accion:"crear",titulo:"andar"},{accion:"completar",titulo:"ausente"}],[{titulo:"leer",hecha:false},{titulo:"andar",hecha:false}]]];
projectLesson({key:"agenda-almacenamiento",previous:"agenda-operaciones",problem:"Agenda, hito 2: incorpora almacenamiento. Conserva las operaciones y comienza cargando estado.json, con leer pendiente, solo si aún no existe guardado.json. Aplica comandos, guarda y reabre la instantánea. Devuelve las tareas recuperadas sin perder las anteriores. No reinicies la lista a vacío en main.",input:agendaInput,output:agendaOutput,code:agendaPersistent,helpers:[...agendaHelpers,{name:"almacenamiento",code:storage,editable:true}],resources:agendaInitial,cases:agendaPersistCases,hints:["La entrada del módulo de reglas procede de cargar.","Guardar reemplaza guardado.json con la lista completa, sin modificar estado.json.","Devuelve cargar() después de guardar; la segunda llamada recupera esa instantánea."],theory:`${fileTheory} La frontera entre reglas y disco permite comprobar cada parte. Continúa mediante una copia explícita del hito anterior, sin sobrescribir el original. Cada caso nuevo empieza con el recurso preparado, pero la segunda llamada de ese caso recibe la instantánea creada por la primera, en un proceso distinto.`});
const agendaTests: Code = {
  python:"from reglas import aplicar\nassert aplicar([], [{'accion': 'completar', 'titulo': 'ausente'}]) == []\nassert aplicar([{'titulo': 'leer', 'hecha': False}], []) == [{'titulo': 'leer', 'hecha': False}]\nassert aplicar([], [{'accion': 'crear', 'titulo': 'andar'}]) == [{'titulo': 'andar', 'hecha': False}]\n",
  javascript:"const assert = require('node:assert/strict');\nconst { aplicar } = require('./reglas');\nassert.deepEqual(aplicar([], [{accion:'completar',titulo:'ausente'}]), []);\nassert.deepEqual(aplicar([{titulo:'leer',hecha:false}], []), [{titulo:'leer',hecha:false}]);\nassert.deepEqual(aplicar([], [{accion:'crear',titulo:'andar'}]), [{titulo:'andar',hecha:false}]);\n",
  typescript:"import { aplicar } from './reglas';\nconst assert = require('node:assert/strict');\nassert.deepEqual(aplicar([], [{accion:'completar',titulo:'ausente'}]), []);\nassert.deepEqual(aplicar([{titulo:'leer',hecha:false}], []), [{titulo:'leer',hecha:false}]);\nassert.deepEqual(aplicar([], [{accion:'crear',titulo:'andar'}]), [{titulo:'andar',hecha:false}]);\n",
};
// Regresión de integración real: se prepara un estado independiente y se llama
// al punto de entrada, no solo al módulo de reglas. Nada depende de un envío previo.
agendaTests.python += "\nfrom main import solve\nfrom almacenamiento import guardar\nguardar([{'titulo': 'repasar', 'hecha': False}])\nassert solve([]) == [{'titulo': 'repasar', 'hecha': False}]\nassert solve([{'accion': 'completar', 'titulo': 'repasar'}, {'accion': 'completar', 'titulo': 'repasar'}]) == [{'titulo': 'repasar', 'hecha': True}]\n";
agendaTests.javascript += "\nconst solve = require('./main');\nconst { guardar } = require('./almacenamiento');\nguardar([{titulo:'repasar', hecha:false}]);\nassert.deepEqual(solve([]), [{titulo:'repasar', hecha:false}]);\nassert.deepEqual(solve([{accion:'completar',titulo:'repasar'}, {accion:'completar',titulo:'repasar'}]), [{titulo:'repasar', hecha:true}]);\n";
agendaTests.typescript += "\nimport { solve } from './main';\nimport { guardar } from './almacenamiento';\nguardar([{titulo:'repasar', hecha:false}]);\nassert.deepEqual(solve([]), [{titulo:'repasar', hecha:false}]);\nassert.deepEqual(solve([{accion:'completar',titulo:'repasar'}, {accion:'completar',titulo:'repasar'}]), [{titulo:'repasar', hecha:true}]);\n";
projectLesson({key:"agenda-regresion",previous:"agenda-almacenamiento",problem:"Agenda, hito 3: corrige un fallo de integración y conserva pruebas. El fragmento defectuoso llama aplicar([], comandos) y pierde las tareas del archivo. Repara la conexión con cargar, conserva leer pendiente ante lista de comandos vacía y prueba completar dos veces sin duplicar ni borrar tareas. El contrato de salida sigue siendo la lista recuperada del disco tras guardar.",input:agendaInput,output:agendaOutput,code:agendaPersistent,helpers:[...agendaHelpers,{name:"almacenamiento",code:storage,editable:true}],resources:agendaInitial,cases:[...agendaPersistCases,[[{accion:"completar",titulo:"leer"},{accion:"completar",titulo:"leer"}],[{titulo:"leer",hecha:true}]],[[{accion:"crear",titulo:"andar"},{accion:"completar",titulo:"andar"}],[{titulo:"leer",hecha:false},{titulo:"andar",hecha:true}]]],hints:["El caso sin comandos reproduce la pérdida de datos.","El estado inicial debe proceder del almacenamiento.","Carga, aplica sobre esa lista, guarda y reabre; conserva la prueba de regresión."],theory:"Una integración puede fallar aunque cada módulo aislado esté correcto. La prueba mínima sin comandos detecta reinicios accidentales; completar dos veces comprueba idempotencia de la operación. Las pruebas preparadas cubren reglas: añade también una comprobación de escritura y reapertura. La acción de pruebas propias no otorga progreso; los casos oficiales siguen siendo independientes.",ownTests:agendaTests});
