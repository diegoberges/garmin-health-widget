// In-memory stand-ins for the Scriptable APIs the widget uses (https://docs.scriptable.app).
// Drawing and layout objects are permissive stubs that record the texts the widget writes.
import { vi } from "vitest";

/** A stub that accepts any property access, call or `new`, and records every `addText` value. */
function stub(log) {
  const target = class {}; // constructible and callable through the proxy traps
  return new Proxy(target, {
    get(obj, prop) {
      if (prop in obj) return obj[prop];
      if (prop === Symbol.toPrimitive) return () => "stub";
      if (prop === "then") return undefined; // not a thenable, so `await stub` resolves to the stub
      if (prop === "addText") {
        return (text) => {
          log.push(String(text));
          return stub(log);
        };
      }
      return stub(log);
    },
    set(obj, prop, value) {
      obj[prop] = value;
      return true;
    },
    apply: () => stub(log),
    construct: () => stub(log),
  });
}

class Color {
  constructor(hex, alpha = 1) {
    this.hex = hex;
    this.alpha = alpha;
  }
  static gray() {
    return new Color("#8E8E93");
  }
  static black() {
    return new Color("#000000");
  }
  static white() {
    return new Color("#FFFFFF");
  }
  // Light/dark pair: keeps the light colour's hex and alpha, and the dark one beside it.
  static dynamic(light, dark) {
    const c = new Color(light.hex, light.alpha);
    c.dark = dark;
    return c;
  }
}

function base64UrlJson(value) {
  return Buffer.from(JSON.stringify(value)).toString("base64url");
}

/** A JWT whose payload carries `exp` (seconds), as Garmin's token endpoint returns. */
export function fakeJwt(expSeconds) {
  return `${base64UrlJson({ alg: "none" })}.${base64UrlJson({ exp: expSeconds })}.sig`;
}

/**
 * Installs the Scriptable globals. `route(url, request)` answers every HTTP request with `{ status, body }`.
 * `alerts` is a queue of answers (action index, or -1 to cancel) for each `Alert.present()`.
 */
export function installScriptable({
  language = "es",
  runsInWidget = true,
  widgetFamily = "medium",
  widgetParameter = null,
  keychain = {},
  files = {},
  route = () => ({ status: 404, body: "" }),
  alerts = [],
  alertText = "",
} = {}) {
  const texts = [];
  const requests = [];
  const presented = [];
  const store = new Map(Object.entries(keychain));
  const fs = new Map(Object.entries(files));

  const fileManager = {
    documentsDirectory: () => "/docs",
    joinPath: (dir, name) => `${dir}/${name}`,
    fileExists: (path) => fs.has(path),
    readString: (path) => fs.get(path),
    writeString: (path, text) => fs.set(path, text),
  };

  class Request {
    constructor(url) {
      this.url = url;
      this.method = "GET";
      this.headers = {};
      this.response = {};
    }
    async loadString() {
      requests.push(this);
      const { status, body = "" } = route(this.url, this);
      this.response = { statusCode: status };
      return body;
    }
  }

  class Alert {
    constructor() {
      this.actions = [];
    }
    addAction(label) {
      this.actions.push(label);
    }
    addCancelAction() {}
    addSecureTextField() {}
    textFieldValue() {
      return alertText;
    }
    async present() {
      presented.push({ title: this.title, message: this.message, actions: this.actions });
      return alerts.length ? alerts.shift() : -1;
    }
  }

  const script = { complete: vi.fn(), setWidget: vi.fn(), name: () => "Garmin Health" };

  const globals = {
    Color,
    Request,
    Alert,
    Script: script,
    Device: { language: () => language },
    args: { widgetParameter },
    config: { runsInWidget, widgetFamily },
    Keychain: {
      contains: (key) => store.has(key),
      get: (key) => store.get(key),
      set: (key, value) => store.set(key, value),
      remove: (key) => store.delete(key),
    },
    Data: {
      fromBase64String: (b64) => ({ toRawString: () => Buffer.from(b64, "base64").toString("utf8") }),
    },
    DateFormatter: class {
      string(date) {
        const pad = (n) => String(n).padStart(2, "0");
        return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
      }
    },
    FileManager: {
      local: () => fileManager,
      iCloud: () => {
        throw new Error("iCloud disabled");
      },
    },
  };
  for (const name of [
    "ListWidget",
    "DrawContext",
    "Font",
    "SFSymbol",
    "LinearGradient",
    "Path",
    "Point",
    "Rect",
    "Size",
    "QuickLook",
  ]) {
    globals[name] = stub(texts);
  }
  for (const [name, value] of Object.entries(globals)) vi.stubGlobal(name, value);
  vi.spyOn(console, "warn").mockImplementation(() => {});

  return { texts, requests, presented, store, fs, script };
}
