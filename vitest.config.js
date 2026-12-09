import MagicString from "magic-string";
import { defineConfig } from "vitest/config";

// The Scriptable widget is one plain script (the installer downloads it as a single file), so it cannot export
// anything. For tests we wrap it in an async function: every call runs the whole script against the mocked
// Scriptable globals and returns a `get(name)` hook to reach its internal functions. Line numbers are kept, so
// coverage maps back to the real file.
const scriptableWidget = {
  name: "scriptable-widget",
  enforce: "pre",
  transform(code, id) {
    if (!decodeURIComponent(id).endsWith("scriptable/Garmin Health.js")) return null;
    const s = new MagicString(code);
    s.prepend("export default async function runScript() {");
    s.append("\nreturn (name) => eval(name);\n}\n");
    return { code: s.toString(), map: s.generateMap({ hires: true }) };
  },
};

export default defineConfig({
  plugins: [scriptableWidget],
  test: {
    include: ["tests/**/*.test.js"],
    restoreMocks: true,
    unstubGlobals: true,
    coverage: {
      provider: "v8",
      reporter: ["text", "lcov"],
      reportsDirectory: "coverage",
      include: ["web/assets/**/*.js", "scriptable/**/*.js"],
      exclude: ["scriptable/install.js"],
      // Same bar as the SonarCloud quality gate: the test job fails before Sonar does.
      thresholds: { lines: 80, functions: 80, branches: 80, statements: 80 },
    },
  },
});
