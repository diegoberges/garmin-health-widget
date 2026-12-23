import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { installScriptable } from "./scriptable-env.js";

const read = (path) => readFileSync(resolve(import.meta.dirname, "..", path), "utf8");
const fromReadme = (path) => read(path).match(/```javascript\n(const url = [\s\S]*?)\n```/)[1];
const fromPage = () =>
  read("web/index.html")
    .match(/<code id="installer">([\s\S]*?)<\/code>/)[1]
    .replace(/<\/?span[^>]*>/g, "")
    .replaceAll("&lt;", "<")
    .replaceAll("&amp;", "&");

const copies = {
  "scriptable/install.js": read("scriptable/install.js"),
  "web/index.html": fromPage(),
  "README.md": fromReadme("README.md"),
  "README.en.md": fromReadme("README.en.md"),
};
const AsyncFunction = (async () => {}).constructor;
const FILE = "/docs/Garmin Health.js";
const WIDGET = "// Garmin Health widget for Scriptable\n";

/** Runs one copy of the installer, over an older widget that must survive a failed download. */
async function run(code, { route, language = "es" }) {
  const env = installScriptable({ route, language, files: { [FILE]: "old widget" } });
  await new AsyncFunction(code)();
  return { saved: env.fs.get(FILE), alert: env.presented[0] };
}

describe.each(Object.entries(copies))("installer in %s", (_, code) => {
  it("saves the widget and says so", async () => {
    const { saved, alert } = await run(code, { route: () => ({ status: 200, body: WIDGET }) });
    expect(saved).toBe(WIDGET);
    expect(alert).toMatchObject({ title: "Instalado ✅", actions: ["OK"] });
  });

  it.each([
    ["GitHub answers with an error", () => ({ status: 503, body: WIDGET })],
    ["what arrives is not the widget", () => ({ status: 200, body: "<html>Sign in to the Wi-Fi</html>" })],
    [
      "there is no connection",
      () => {
        throw new Error("offline");
      },
    ],
  ])("keeps the current widget and says it was not installed when %s", async (_case, route) => {
    const es = await run(code, { route });
    expect(es.saved).toBe("old widget");
    expect(es.alert.title).toBe("No se ha instalado");
    const en = await run(code, { route, language: "en" });
    expect(en.saved).toBe("old widget");
    expect(en.alert.title).toBe("Not installed");
  });
});

describe("troubleshooting for the installer", () => {
  it("names the alert the installer shows", () => {
    expect(JSON.parse(read("web/i18n/es.json")).trouble.r6s).toContain("No se ha instalado");
    expect(JSON.parse(read("web/i18n/en.json")).trouble.r6s).toContain("Not installed");
  });
});
