import { test } from "node:test";
import assert from "node:assert/strict";
import { devProfiles, historicalProfilePaths, profileSlugs, assertDevelopmentDatabase } from "../../scripts/dev-users-data";
import { learningPaths } from "../../src/lib/learning-paths";
import { adminAccountSchema } from "../../src/lib/admin-account-validation";

test("el seed rechaza producción, activación implícita y bases remotas", () => {
  const env = { NODE_ENV: "development", ITERA_DEV_USERS: "1", DATABASE_URL: "postgresql://local:secret@127.0.0.1:5434/itera" };
  assert.equal(assertDevelopmentDatabase(env), "127.0.0.1:5434/itera");
  for (const change of [{ NODE_ENV: "production" }, { ITERA_DEV_USERS: "0" }, { DATABASE_URL: "postgresql://local:secret@db.example.com/itera" }, { DATABASE_URL: "https://localhost/itera" }, { DATABASE_URL: `${env.DATABASE_URL}?host=db.example.com` }, { DATABASE_URL: `${env.DATABASE_URL}?port=5432` }, { DATABASE_URL: `${env.DATABASE_URL}?options=-csearch_path=other` }]) assert.throws(() => assertDevelopmentDatabase({ ...env, ...change }));
});

test("el seed de navegador solo admite la base histórica de la suite simulada", () => {
  const id = "fe0123456789abcd";
  const env = {
    ITERA_TEST_ID: id, ITERA_TEST_SUITE: "simulated", ITERA_CONTAINER: "1",
    ITERA_DEV_USERS: "1", ITERA_E2E_LEGACY: "1",
    BETTER_AUTH_URL: "http://127.0.0.1:3000", PISTON_URL: "http://127.0.0.1:2001",
    DATABASE_URL: `postgresql://itera_test:${"a".repeat(48)}@test-db:5432/itera_e2e_${id}`,
  };
  assert.equal(assertDevelopmentDatabase(env), `test-db:5432/itera_e2e_${id}`);
  for (const patch of [
    { ITERA_E2E_LEGACY: "0" }, { ITERA_DEV_USERS: "0" }, { NODE_ENV: "production" },
    { ITERA_TEST_SUITE: "real", PISTON_URL: "http://piston:2000" },
    { DATABASE_URL: env.DATABASE_URL.replace("test-db", "database") },
    { DATABASE_URL: env.DATABASE_URL + "?host=database" },
  ]) assert.throws(() => assertDevelopmentDatabase({ ...env, ...patch }));
});

test("los perfiles históricos siguen las 224 fichas de Python y la ruta de búsqueda lineal", () => {
  const paths = historicalProfilePaths();
  assert.equal(new Set(paths.flatMap(path => path.slugs)).size, 224);
  assert.deepEqual(paths.filter(path => path.slugs.includes("logica-busqueda-lineal")).map(path => path.slug), ["primeros-pasos"]);
  const advanced = devProfiles.find(profile => profile.key === "avanzado")!;
  assert.ok(profileSlugs(advanced, "python", paths).includes("python-constante"));
});

test("diez perfiles distintos cubren niveles, desactivación y progreso en Python", () => {
  assert.equal(devProfiles.length, 10);
  assert.equal(new Set(devProfiles.map(profile => profile.key)).size, 10);
  const nuevo = devProfiles.find(profile => profile.key === "nuevo")!;
  assert.deepEqual(profileSlugs(nuevo, "python"), []);
  const advanced = devProfiles.find(profile => profile.key === "avanzado")!;
  assert.ok(profileSlugs(advanced, "python").some(slug => learningPaths[3].slugs?.includes(slug)));
  for (const profile of devProfiles) assert.deepEqual(profile.languages, ["python"]);
  assert.equal(devProfiles.filter(profile => profile.disabled).length, 1);
  assert.equal(devProfiles.filter(profile => profile.admin).length, 1);
  for (const profile of devProfiles) for (const language of profile.languages) {
    const slugs = profileSlugs(profile, language);
    assert.equal(new Set(slugs).size, slugs.length);
    assert.deepEqual(slugs, profileSlugs(profile, language));
  }
});

test("las acciones administrativas exigen confirmación, contraseña y estado esperado", () => {
  const input = { userId: "user", operation: "promote", expectedRole: "USER", expectedDisabled: false, password: "contraseña", confirmed: true };
  assert.ok(adminAccountSchema.safeParse(input).success);
  for (const change of [{ confirmed: false }, { confirmed: "true" }, { password: "" }, { operation: "delete" }, { expectedRole: "root" }, { expectedDisabled: "false" }, { role: "ADMIN" }]) assert.equal(adminAccountSchema.safeParse({ ...input, ...change }).success, false);
});
