// Garmin Health widget installer for Scriptable / Instalador para Scriptable.
// Paste this into a new script in Scriptable and run it once: it downloads the widget
// from GitHub and saves it as "Garmin Health". You can delete this installer afterwards.
const url = "https://raw.githubusercontent.com/diegoberges/garmin-health-widget/main/scriptable/Garmin%20Health.js";
const code = await new Request(url).loadString();
let fm = FileManager.local();
try {
  fm = FileManager.iCloud();
  fm.documentsDirectory();
} catch {
  fm = FileManager.local();
}
fm.writeString(fm.joinPath(fm.documentsDirectory(), "Garmin Health.js"), code);
const a = new Alert();
const es = String(Device.language()).toLowerCase().startsWith("es");
a.title = es ? "Instalado ✅" : "Installed ✅";
a.message = es
  ? "Crea tu API key en Garmin Connect (paso 3) y luego abre «Garmin Health» con ▶️."
  : "Create your Garmin Connect API key (step 3), then open “Garmin Health” and tap ▶️.";
a.addAction("OK");
await a.present();
