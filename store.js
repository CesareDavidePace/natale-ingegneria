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

// Salva un voto. Un solo documento per (dispositivo, domanda):
// le regole di Firestore rifiutano qualsiasi sovrascrittura.
export async function saveVote(qid, name) {
  const dev = deviceId();
  if (DEMO) {
    const all = JSON.parse(safeGet("xmas_demo_votes") || "{}");
    const key = dev + "_" + qid;
    if (all[key]) return "already";
    all[key] = { deviceId: dev, q: qid, name, ts: Date.now() };
    safeSet("xmas_demo_votes", JSON.stringify(all));
    return "ok";
  }
  await init();
  try {
    await fs.setDoc(fs.doc(db, "votes", dev + "_" + qid), {
      deviceId: dev, q: qid, name, ts: fs.serverTimestamp()
    });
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

// Progresso locale (per riprendere se si chiude la pagina)
export function getDone() { return JSON.parse(safeGet("xmas_done") || "[]"); }
export function markDone(qid) {
  const d = getDone(); if (!d.includes(qid)) d.push(qid);
  safeSet("xmas_done", JSON.stringify(d));
}
