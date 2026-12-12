// Salvataggio voti: Firebase Firestore se configurato, altrimenti demo locale.
const FB_VER = "10.12.2";
const cfg = window.FIREBASE_CONFIG || {};
export const DEMO = !cfg.apiKey;

let fs = null, db = null;
async function init() {
  if (DEMO || db) return;
  const app = await import(`https://www.gstatic.com/firebasejs/${FB_VER}/firebase-app.js`);
  fs = await import(`https://www.gstatic.com/firebasejs/${FB_VER}/firebase-firestore.js`);
  db = fs.getFirestore(app.initializeApp(cfg));
}



function safeGet(k) { try { return localStorage.getItem(k); } catch { return null; } }
function safeSet(k, v) { try { localStorage.setItem(k, v); } catch {} }

// Codice anonimo del dispositivo (nessun dato personale)
export function deviceId() {
  let id = safeGet("xmas_device_id");
  if (!id) {
    id = (crypto.randomUUID ? crypto.randomUUID()
      : Date.now().toString(36) + Math.random().toString(36).slice(2)).replace(/-/g, "");
    safeSet("xmas_device_id", id);
  }
  return id;
}

// Invia tutte le risposte insieme (answers = { idDomanda: nome }).
// Un documento per (dispositivo, domanda), scritti in un'unica operazione:
// se anche uno solo esiste già, le regole di Firestore rifiutano tutto.
export async function submitVotes(answers) {
  const dev = deviceId();
  const qids = Object.keys(answers);
  if (DEMO) {
    const all = JSON.parse(safeGet("xmas_demo_votes") || "{}");
    if (qids.some(q => all[dev + "_" + q])) return "already";
    for (const q of qids) all[dev + "_" + q] = { deviceId: dev, q, name: answers[q], ts: Date.now() };
    safeSet("xmas_demo_votes", JSON.stringify(all));
    return "ok";
  }
  await init();
  const batch = fs.writeBatch(db);
  for (const q of qids) {
    batch.set(fs.doc(db, "votes", dev + "_" + q), {
      deviceId: dev, q, name: answers[q], ts: fs.serverTimestamp()
    });
  }
  try {
    // senza rete Firestore aspetterebbe all'infinito: dopo 15 s diamo errore
    await Promise.race([
      batch.commit(),
      new Promise((_, rej) => setTimeout(() => rej(new Error("timeout")), 15000))
    ]);
    return "ok";
  } catch (e) {
    if (e && e.code === "permission-denied") return "already";
    throw e;
  }
}

// Legge tutti i voti (per la pagina risultati)
export async function loadVotes() {
  if (DEMO) return Object.values(JSON.parse(safeGet("xmas_demo_votes") || "{}"));
  await init();
  const snap = await fs.getDocs(fs.collection(db, "votes"));
  return snap.docs.map(d => d.data());
}

// Bozza locale: le risposte restano sul telefono finché non si inviano,
// così si può chiudere la pagina e riprendere, o ricominciare da capo.
export function getDraft() {
  try { return JSON.parse(safeGet("xmas_draft") || "{}"); } catch { return {}; }
}
export function setDraft(d) { safeSet("xmas_draft", JSON.stringify(d)); }
export function clearDraft() { try { localStorage.removeItem("xmas_draft"); } catch {} }

// Voti già inviati da questo telefono
export function isSent() {
  if (safeGet("xmas_sent") === "1") return true;
  // compatibilità con la versione precedente (voto domanda per domanda)
  const old = JSON.parse(safeGet("xmas_done") || "[]");
  return (window.QUESTIONS || []).length > 0 && old.length >= window.QUESTIONS.length;
}
export function markSent() { safeSet("xmas_sent", "1"); clearDraft(); }
