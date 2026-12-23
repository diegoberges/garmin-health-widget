// Garmin Health widget installer for Scriptable / Instalador para Scriptable.
// Paste this into a new script in Scriptable and run it once: it downloads the widget
// from GitHub and saves it as "Garmin Health". You can delete this installer afterwards.
const url = "https://raw.githubusercontent.com/diegoberges/garmin-health-widget/main/scriptable/Garmin%20Health.js";
const req = new Request(url);
const code = await req.loadString().catch(() => "");
const es = String(Device.language()).toLowerCase().startsWith("es");
const a = new Alert();
if (req.response?.statusCode === 200 && code.includes("Garmin Health widget")) {
  let fm = FileManager.local();
  try {
    fm = FileManager.iCloud();
    fm.documentsDirectory();
  } catch {
    fm = FileManager.local();
  }
  fm.writeString(fm.joinPath(fm.documentsDirectory(), "Garmin Health.js"), code);
  a.title = es ? "Instalado ✅" : "Installed ✅";
  a.message = es
    ? "Crea tu clave en Garmin Connect (paso 3) y luego abre «Garmin Health» con ▶️."
    : "Create your key in Garmin Connect (step 3), then open “Garmin Health” and tap ▶️.";
} else {
  a.title = es ? "No se ha instalado" : "Not installed";
  a.message = es
    ? "No se ha podido descargar el widget. Comprueba la conexión y vuelve a ejecutar el instalador."
    : "The widget couldn't be downloaded. Check your connection and run the installer again.";
}
a.addAction("OK");
await a.present();
