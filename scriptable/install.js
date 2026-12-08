// Garmin Health widget installer for Scriptable.
// Paste this into a new script in Scriptable and run it once: it downloads the widget
// from GitHub and saves it as "Garmin Health". You can delete this installer afterwards.
const url = "https://raw.githubusercontent.com/diegoberges/garmin-health-widget/main/scriptable/Garmin%20Health.js";
const code = await new Request(url).loadString();
let fm = FileManager.local();
try { fm = FileManager.iCloud(); fm.documentsDirectory(); } catch (e) { fm = FileManager.local(); }
fm.writeString(fm.joinPath(fm.documentsDirectory(), "Garmin Health.js"), code);
const a = new Alert();
a.title = "Instalado ✅";
a.message = "Abre el script «Garmin Health» y pulsa ▶️ para poner tu clave.";
a.addAction("OK");
await a.present();
