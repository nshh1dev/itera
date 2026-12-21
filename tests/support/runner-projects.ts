import type { ProjectDefinition, ProjectFile } from "../../src/lib/project";

// Datos sintéticos del conductor; no dependen de un catálogo instalado.
export const projects: Record<"python" | "javascript" | "typescript", { definition: ProjectDefinition; files: ProjectFile[]; contract: string }> = {
  python: {
    definition: { version: 1, entrypoint: "main.py", files: [] },
    files: [
      { path: "main.py", content: "import json\nfrom helper import duplicar\ndef solve(data):\n    with open('seed.json', encoding='utf-8') as archivo: seed = json.load(archivo)\n    valor = duplicar(data['value']) + seed['offset']\n    with open('result.json', 'w', encoding='utf-8') as archivo: json.dump({'result': valor}, archivo)\n    with open('result.json', encoding='utf-8') as archivo: return json.load(archivo)['result']" },
      { path: "helper.py", content: "def duplicar(valor): return valor * 2" },
      { path: "seed.json", content: "{\"offset\":1}", readOnly: true },
      { path: "pruebas.py", content: "from main import solve\nassert solve({'value': 3}) == 7" },
    ], contract: "",
  },
  javascript: {
    definition: { version: 1, entrypoint: "main.js", files: [] },
    files: [
      { path: "main.js", content: "const fs = require('fs');\nconst { duplicar } = require('./helper.js');\nfunction solve(data) { const seed = JSON.parse(fs.readFileSync('seed.json', 'utf8')); const valor = duplicar(data.value) + seed.offset; fs.writeFileSync('result.json', JSON.stringify({result:valor}), 'utf8'); return JSON.parse(fs.readFileSync('result.json', 'utf8')).result; }\nmodule.exports = solve;" },
      { path: "helper.js", content: "function duplicar(valor) { return valor * 2; }\nmodule.exports = { duplicar };" },
      { path: "seed.json", content: "{\"offset\":1}", readOnly: true },
      { path: "pruebas.js", content: "const assert = require('node:assert/strict');\nconst solve = require('./main.js');\nassert.equal(solve({value:3}), 7);" },
    ], contract: "",
  },
  typescript: {
    definition: { version: 1, entrypoint: "main.ts", files: [] },
    files: [
      { path: "main.ts", content: "import { duplicar } from './helper';\nconst fs = require('fs') as {readFileSync:(path:string,encoding:string)=>string;writeFileSync:(path:string,content:string,encoding:string)=>void};\nexport function solve(data: {value:number}): number { const seed: {offset:number} = JSON.parse(fs.readFileSync('seed.json','utf8')); const valor=duplicar(data.value)+seed.offset; fs.writeFileSync('result.json',JSON.stringify({result:valor}),'utf8'); return JSON.parse(fs.readFileSync('result.json','utf8')).result as number; }" },
      { path: "helper.ts", content: "export function duplicar(valor: number): number { return valor * 2; }" },
      { path: "seed.json", content: "{\"offset\":1}", readOnly: true },
      { path: "pruebas.ts", content: "import { solve } from './main';\nconst assert = require('node:assert/strict');\nassert.equal(solve({value:3}), 7);" },
    ], contract: "const __iteraContract: (data: {value:number}) => number = solve;",
  },
};
