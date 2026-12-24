import "dotenv/config";
import { test,expect, type BrowserContext } from "@playwright/test";
import { mkdir } from "node:fs/promises";
import { PrismaClient } from "../../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { languageNames, type Language } from "../../src/lib/types";
import { functionCode, functionSlug, functionTitle, legacyWorkspace, openSimpleEditor } from "../support/workspace";

// Ejercicios reales de principio a fin: lo que escribe una persona se ejecuta en el sandbox
// local y de ahí sale el veredicto, el progreso y la validación editorial. Sin dobles ni stubs.

const db=new PrismaClient({adapter:new PrismaPg({connectionString:process.env.DATABASE_URL})});
const email=`itera-real-${Date.now()}@example.test`;
const password="Itera-real-local-12345";
const goodSlug=`prueba-real-ok-${Date.now()}`;
const badSlug=`prueba-real-rota-${Date.now()}`;
const solvedSlug = legacyWorkspace ? "logica-dos-requisitos" : functionSlug;
const solvedTitle = legacyWorkspace ? "Comprueba dos requisitos simultáneos" : functionTitle;
const failedSlug = legacyWorkspace ? "logica-vocales" : "python-logica-b01-2";
let authCookies: Awaited<ReturnType<BrowserContext["cookies"]>>=[];
test.describe.configure({mode:"serial"});

test.beforeAll(async()=>{
  await mkdir(".local/screenshots",{recursive:true});
});
test.afterAll(async()=>{
  await db.exercise.deleteMany({where:{slug:{in:[goodSlug,badSlug]}}});
  const accounts = { email: { in: [email, `admin-${email}`] } };
  await db.auditLog.deleteMany({where:{user:accounts}});
  await db.user.deleteMany({where:accounts});
  await db.$disconnect();
});

async function solve(page:import("@playwright/test").Page, slug:string, language:Language, code:string){
  await page.goto(`/ejercicios/${slug}?lenguaje=${language}`);
  await openSimpleEditor(page);
  const label=`Editor sencillo de ${languageNames[language]}`;
  await page.getByRole("textbox",{name:label}).fill(code);
}

test("registro y preferencias con el ejecutor real disponible",async({page})=>{
  await page.goto("/registro");
  await page.getByLabel("Tu nombre").fill("Prueba Real");
  await page.getByLabel("Correo electrónico").fill(email);
  await page.getByLabel("Contraseña",{exact:true}).fill(password);
  await page.getByRole("button",{name:"Crear cuenta",exact:true}).click();
  await expect(page.getByRole("heading",{name:"Aprende a tu manera"})).toBeVisible();
  await expect(page.getByLabel("Lenguaje preferido",{exact:true})).toHaveCount(0);
  await page.getByRole("radio",{name:/Principiante/}).check();
  await page.getByRole("button",{name:"Guardar y empezar mi ruta"}).click();
  await expect(page).toHaveURL(/\/rutas\/primeros-pasos\?lenguaje=python/);
  authCookies=await page.context().cookies();
});

test("el sandbox real aprueba Python y guarda el progreso",async({page})=>{
  await page.context().addCookies(authCookies);
  await solve(page, solvedSlug, "python", legacyWorkspace ? "def solve(data):\n    return data % 3 == 0 and data % 5 == 0\n" : functionCode);
  await page.getByRole("button",{name:"Comprobar solución",exact:true}).click();
  await expect(page.getByText("Un paso más. Ejercicio resuelto.")).toBeVisible({timeout:40000});
  const active = await db.exerciseVersion.findFirstOrThrow({ where: { published: true, exercise: { slug: solvedSlug } }, orderBy: { number: "desc" }, select: { variants: { where: { language: "python" }, select: { tests: { select: { visible: true } } } } } });
  const cases = active.variants[0].tests;
  const caseCount = cases.length;
  const hiddenCount = cases.filter(test => !test.visible).length;
  expect(hiddenCount).toBeGreaterThan(0);
  expect(caseCount).toBeGreaterThan(hiddenCount);
  await expect(page.getByText(`${caseCount} / ${caseCount} pruebas`)).toBeVisible();
  await expect(page.getByText(`${hiddenCount} de ${hiddenCount} pruebas ocultas superadas`)).toBeVisible();
  const user=await db.user.findUniqueOrThrow({where:{email}});
  const progress=await db.progress.findMany({where:{userId:user.id}});
  expect(progress).toHaveLength(1);
  expect(progress[0].language).toBe("python");
  expect(progress[0].attempts).toBe(1);
  expect(progress[0].firstPassedAt).not.toBeNull();
  await page.screenshot({path:".local/screenshots/real-workspace-passed.png",fullPage:true});
});

test("un resultado distinto y un bucle infinito no aprueban",async({page})=>{
  await page.context().addCookies(authCookies);
  await solve(page,failedSlug,"python","def solve(data):\n    return 42\n");
  await page.getByRole("button",{name:"Comprobar solución",exact:true}).click();
  await expect(page.getByRole("heading",{name:/Primera diferencia · Comprobación 1/})).toBeVisible({timeout:40000});
  await expect(page.getByText("Resultado diferente").first()).toBeVisible();
  await solve(page,failedSlug,"python","def solve(data):\n    while True:\n        pass\n");
  await page.getByRole("button",{name:"Ejecutar ejemplos",exact:true}).click();
  await expect(page.getByText("Límite de tiempo").first()).toBeVisible({timeout:40000});
  const user=await db.user.findUniqueOrThrow({where:{email}});
  expect(await db.progress.count({where:{userId:user.id,language:"python",exercise:{slug:failedSlug},firstPassedAt:{not:null}}})).toBe(0);
});

test("las URLs de lenguajes próximos abren Python y no crean progreso ajeno",async({page})=>{
  await page.context().addCookies(authCookies);
  await page.goto(`/ejercicios/${solvedSlug}?lenguaje=typescript`);
  await openSimpleEditor(page);
  await page.getByRole("textbox",{name:"Editor sencillo de Python",exact:true}).fill("def solve(data):\n    return False\n");
  await page.getByRole("button",{name:"Comprobar solución",exact:true}).click();
  await expect(page.getByRole("heading",{name:/Primera diferencia · Comprobación 1/})).toBeVisible({timeout:40000});
  const user=await db.user.findUniqueOrThrow({where:{email}});
  expect(await db.progress.count({where:{userId:user.id,language:"javascript",firstPassedAt:{not:null}}})).toBe(0);
  expect(await db.progress.count({where:{userId:user.id,language:"typescript",firstPassedAt:{not:null}}})).toBe(0);
});

test("el progreso publica el ejercicio como resuelto en el catálogo",async({page})=>{
  await page.context().addCookies(authCookies);
  await page.goto("/ejercicios?lenguaje=python&estado=resueltos");
  const solved = page.getByRole("link", { name: solvedTitle }).filter({ hasText: "Resuelto" });
  await expect(solved).toBeVisible();
  await expect(solved).toHaveAttribute("href", `/ejercicios/${solvedSlug}?lenguaje=python&estado=resueltos`);
  await page.goto("/progreso?lenguaje=python");
  await expect(page.getByRole("button", { name: `${solvedTitle} Resuelto` })).toBeVisible();
});

test("la administración publica tras ejecutar las referencias y rechaza una referencia rota",async({page})=>{
  const adminEmail = `admin-${email}`;
  const signup = await page.request.post("/api/auth/sign-up/email", { headers: { origin: "http://127.0.0.1:3000" }, data: { name: "Administración real", email: adminEmail, password } });
  expect(signup.ok()).toBe(true);
  await db.user.update({where:{email:adminEmail},data:{role:"ADMIN"}});
  await page.goto("/admin/ejercicios/nuevo");

  await page.getByLabel("Título",{exact:true}).fill("Suma real de prueba");
  await page.getByLabel("Identificador URL").fill(badSlug);
  await page.getByLabel("Descripción breve").fill("Suma dos valores con una referencia defectuosa a propósito.");
  await page.getByLabel("Objetivo de aprendizaje",{exact:true}).fill("Practicar la suma de dos valores recibidos en un objeto.");
  await page.getByLabel("Conocimientos previos recomendados",{exact:true}).fill("Usar return\nAcceder a propiedades");
  await page.getByLabel("Qué vas a practicar",{exact:true}).fill("Sumar las propiedades de una entrada agrupada.");
  await page.getByLabel("Enunciado",{exact:true}).fill("Recibe un objeto con a y b, y devuelve la suma de ambos valores.");
  await page.getByLabel("Pistas progresivas").fill("Necesitas combinar dos valores.\nObtén ambos por su nombre.\nUtiliza el operador de suma para combinarlos.");
  await page.getByRole("tab",{name:"Pruebas",exact:true}).click();
  await page.getByLabel("Casos de prueba en JSON").fill(JSON.stringify([{input:{a:3,b:5},expected:8,visible:true},{input:{a:0,b:0},expected:0,visible:true},{input:{a:-2,b:7},expected:5,visible:false}]));
  await page.getByRole("tab",{name:"Python",exact:true}).click();
  await page.locator("#python-solution").fill("def solve(data):\n    return 0");
  await page.locator("#python-explanation").fill("Referencia defectuosa a propósito para comprobar la validación.");
  await expect(page.getByRole("tab", { name: /JavaScript|TypeScript/ })).toHaveCount(0);
  await page.getByRole("button",{name:"Guardar versión"}).click();
  await expect(page).toHaveURL(new RegExp(`/admin/ejercicios/${badSlug}`));
  await page.getByRole("button",{name:"Validar y publicar",exact:true}).click();
  await page.getByRole("button",{name:"Validar y publicar",exact:true}).click();
  await expect(page.getByText(/no supera el caso/)).toBeVisible({timeout:60000});
  expect((await db.exercise.findUniqueOrThrow({where:{slug:badSlug}})).published).toBe(false);

  await page.goto("/admin/ejercicios/nuevo");
  await page.getByLabel("Título",{exact:true}).fill("Suma real correcta");
  await page.getByLabel("Identificador URL").fill(goodSlug);
  await page.getByLabel("Descripción breve").fill("Suma dos valores y valida sus referencias en el sandbox real.");
  await page.getByLabel("Objetivo de aprendizaje",{exact:true}).fill("Practicar la suma de dos valores recibidos en un objeto.");
  await page.getByLabel("Conocimientos previos recomendados",{exact:true}).fill("Usar return\nAcceder a propiedades");
  await page.getByLabel("Qué vas a practicar",{exact:true}).fill("Sumar las propiedades de una entrada agrupada.");
  await page.getByLabel("Enunciado",{exact:true}).fill("Recibe un objeto con a y b, y devuelve la suma de ambos valores.");
  await page.getByLabel("Pistas progresivas").fill("Necesitas combinar dos valores.\nObtén ambos por su nombre.\nUtiliza el operador de suma para combinarlos.");
  await page.getByRole("tab",{name:"Pruebas",exact:true}).click();
  await page.getByLabel("Casos de prueba en JSON").fill(JSON.stringify([{input:{a:3,b:5},expected:8,visible:true},{input:{a:0,b:0},expected:0,visible:true},{input:{a:-2,b:7},expected:5,visible:false}]));
  await page.getByRole("tab",{name:"Python",exact:true}).click();
  await page.locator("#python-solution").fill("def solve(data):\n    return data['a'] + data['b']");
  await page.locator("#python-explanation").fill("Accede a ambos valores y devuelve la suma. Tiempo constante.");
  await expect(page.getByRole("tab", { name: /JavaScript|TypeScript/ })).toHaveCount(0);
  await page.getByRole("button",{name:"Guardar versión"}).click();
  await expect(page).toHaveURL(new RegExp(`/admin/ejercicios/${goodSlug}`));
  expect((await page.request.get(`/ejercicios/${goodSlug}`)).status()).toBe(404);
  await page.getByRole("button",{name:"Validar y publicar",exact:true}).click();
  await page.getByRole("button",{name:"Validar y publicar",exact:true}).click();
  await expect.poll(async()=>(await db.exercise.findUniqueOrThrow({where:{slug:goodSlug}})).published,{timeout:60000}).toBe(true);
  expect((await page.request.get(`/ejercicios/${goodSlug}`)).status()).toBe(200);
});
