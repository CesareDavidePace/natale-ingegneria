// Salvataggio voti: Firebase Firestore se configurato, altrimenti demo locale.
const FB_VER = "10.12.2";
const cfg = window.FIREBASE_CONFIG || {};
export const DEMO = !cfg.apiKey;

const CDN = `https://www.gstatic.com/firebasejs/${FB_VER}`;
let fs = null, db = null, app = null;
async function init() {
  if (DEMO || db) return;
  const A = await import(`${CDN}/firebase-app.js`);
  fs = await import(`${CDN}/firebase-firestore.js`);
  app = A.initializeApp(cfg);
  db = fs.getFirestore(app);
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
    if (e && e.code === "permission-denied") {
      // rifiutato: o la votazione è chiusa, o questo telefono ha già votato
      const snap = await fs.getDoc(fs.doc(db, "settings", "voting")).catch(() => null);
      if (snap && !votingState(snap.exists() ? snap.data() : null).open) return "closed";
      return "already";
    }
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

// ---------------------------------------------------------------------
// Orari della votazione (documento settings/voting, modificabile solo
// dall'amministratore da admin.html). Campi: start, end (data o null).
// Nessun documento = votazione sempre aperta.
// ---------------------------------------------------------------------
const ms = t => t == null ? null : (typeof t === "number" ? t : t.toMillis());

export function votingState(s, now = Date.now()) {
  if (!s) return { open: true, start: null, end: null, reason: "always" };
  const start = ms(s.start), end = ms(s.end);
  if (start === null || now < start) return { open: false, start, end, reason: "before" };
  if (end !== null && now >= end) return { open: false, start, end, reason: "after" };
  return { open: true, start, end, reason: "open" };
}

// Chiama cb(impostazioni) subito e a ogni modifica (in tempo reale)
export async function watchSettings(cb) {
  if (DEMO) {
    const read = () => { try { return JSON.parse(safeGet("xmas_demo_settings") || "null"); } catch { return null; } };
    cb(read());
    addEventListener("storage", e => { if (e.key === "xmas_demo_settings") cb(read()); });
    addEventListener("xmas-demo-settings", () => cb(read()));
    return;
  }
  await init();
  fs.onSnapshot(fs.doc(db, "settings", "voting"),
    snap => cb(snap.exists() ? snap.data() : null),
    err => console.error("impostazioni non leggibili", err));
}

// Salva gli orari (millisecondi o null). Solo l'amministratore può farlo.
function demoSettings(patch) {
  const cur = JSON.parse(safeGet("xmas_demo_settings") || "null") || {};
  safeSet("xmas_demo_settings", JSON.stringify({ ...cur, ...patch }));
  dispatchEvent(new Event("xmas-demo-settings"));
}
export async function saveSettings(start, end) {
  if (DEMO) return demoSettings({ start, end });
  await init();
  const T = v => v == null ? null : fs.Timestamp.fromMillis(v);
  await fs.setDoc(fs.doc(db, "settings", "voting"),
    { start: T(start), end: T(end), updatedAt: fs.serverTimestamp() }, { merge: true });
}

// "Giro" di votazione: cambia quando si svuotano i voti, così i telefoni
// che avevano già votato possono votare di nuovo.
export const roundOf = s => (s && s.round) || 0;
export function localRound() { return Number(safeGet("xmas_round") || 0); }
export function resetLocal(round) {
  try { ["xmas_sent", "xmas_done", "xmas_draft"].forEach(k => localStorage.removeItem(k)); } catch {}
  safeSet("xmas_round", String(round));
}

// Svuota tutte le votazioni (solo amministratore) e apre un nuovo giro
export async function clearVotes(currentRound) {
  if (DEMO) {
    try { localStorage.removeItem("xmas_demo_votes"); } catch {}
    return demoSettings({ round: currentRound + 1 });
  }
  await init();
  const snap = await fs.getDocs(fs.collection(db, "votes"));
  for (let i = 0; i < snap.docs.length; i += 400) {
    const b = fs.writeBatch(db);
    snap.docs.slice(i, i + 400).forEach(d => b.delete(d.ref));
    await b.commit();
  }
  await fs.setDoc(fs.doc(db, "settings", "voting"),
    { round: currentRound + 1, updatedAt: fs.serverTimestamp() }, { merge: true });
  return snap.docs.length;
}

// Voti in tempo reale (per il contatore della dashboard)
export async function watchVotes(cb) {
  if (DEMO) { cb(Object.values(JSON.parse(safeGet("xmas_demo_votes") || "{}"))); return; }
  await init();
  fs.onSnapshot(fs.collection(db, "votes"), snap => cb(snap.docs.map(d => d.data())),
    err => console.error("voti non leggibili", err));
}

// ---------------------------------------------------------------------
// Accesso amministratore: una sola password (utente ADMIN_EMAIL su
// Firebase Authentication). L'accesso resta valido su questo browser
// finché non si preme "Esci", ed è condiviso tra admin.html e risultati.html.
// ---------------------------------------------------------------------
let authP = null;
function authMod() {
  if (!authP) authP = init().then(async () => {
    const au = await import(`${CDN}/firebase-auth.js`);
    return { au, auth: au.getAuth(app) };
  });
  return authP;
}
async function sha256(t) {
  const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(t));
  return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, "0")).join("");
}
// cb(true/false) subito e a ogni cambio di accesso
export async function watchAdmin(cb) {
  if (DEMO) { cb(safeGet("xmas_demo_admin") === "1"); return; }
  const { au, auth } = await authMod();
  au.onAuthStateChanged(auth, u => cb(!!u));
}
// Ritorna "ok", "wrong" (password sbagliata), "setup" (Firebase non configurato) o "error"
export async function adminLogin(password) {
  if (DEMO) {
    if (await sha256(password) !== (window.RESULTS_PASSWORD_SHA256 || "").toLowerCase()) return "wrong";
    safeSet("xmas_demo_admin", "1"); return "ok";
  }
  const { au, auth } = await authMod();
  try { await au.signInWithEmailAndPassword(auth, window.ADMIN_EMAIL, password); return "ok"; }
  catch (e) {
    console.error(e);
    const c = (e && e.code) || "";
    if (/invalid|wrong|not-found|credential/.test(c)) return "wrong";
    if (/operation-not-allowed|configuration-not-found/.test(c)) return "setup";
    if (/too-many-requests/.test(c)) return "slow";
    return "error";
  }
}
export async function adminLogout() {
  if (DEMO) { try { localStorage.removeItem("xmas_demo_admin"); } catch {} return; }
  const { au, auth } = await authMod();
  await au.signOut(auth);
}
export async function adminUid() {
  if (DEMO) return "demo";
  const { auth } = await authMod();
  return auth.currentUser ? auth.currentUser.uid : "";
}
