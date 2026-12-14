// =====================================================================
//  CONFIGURAZIONE — è l'unico file da modificare
// =====================================================================

// 1) Firebase: incolla qui la configurazione del tuo progetto
//    (Console Firebase → Impostazioni progetto → Le tue app → Web).
//    Finché apiKey è vuota il sito gira in "modalità demo":
//    i voti restano solo sul telefono e non vengono inviati a nessuno.
window.FIREBASE_CONFIG = {
  apiKey: "AIzaSyCcOGaIRaOQ7wR0k3TjI-vpWYMfwEi_V9A",
  authDomain: "natale-ingegneria.firebaseapp.com",
  projectId: "natale-ingegneria",
  storageBucket: "natale-ingegneria.firebasestorage.app",
  messagingSenderId: "235302481867",
  appId: "1:235302481867:web:46cffa80fc8548a548104e"
};

// 2) Password della pagina risultati.html (premiazione + gestione del voto).
//    Qui c'è solo l'impronta cifrata (SHA-256), non la password in chiaro.
//    Per cambiarla vedi il README.
window.RESULTS_PASSWORD_SHA256 = "65182b63534d1317e95b4e2b73a2c634882d827f83d843c5ce5a4e1e503ddafe";

// 3) Persone votabili. Ogni nome è scritto UNA volta sola qui e le domande
//    usano queste liste: così lo stesso nome è sempre identico e i voti
//    vengono contati correttamente.
const PERSONE = [
  "Alessandro Chinappi", "Alice Liberati", "Andrea Tagliaferri", "Daniele Di Tomassi",
  "Daniele Iaboni", "Danila Riposati Spurio", "Danilo Calabrese", "Davide Recchia",
  "Domenico Scarapicchia", "Edoardo Raggi", "Emanuele Feudi", "Emanuele Iaboni", "Enzo Felici",
  "Ettore La Fauci", "Fabrizio Cianfrocca", "Flavio Pagani", "Francesca Pellegrini",
  "Francesco Della Posta", "Francesco Fiorillo", "Gianluca Russo", "Gianni Martino",
  "Giordano Cancanelli", "Giovanni Cicchini", "Giulia Alfano", "Giulia Crozzoli",
  "Giuseppe Bracaglia", "Giuseppe Mangiapane", "Italo Vona", "Luca Dell'Orco", "Luca Vona",
  "Manuele Rotondi", "Marcello Del Vescovo", "Marco De Persiis", "Marco Di Sano", "Maria Prisco",
  "Martin Iadipaolo", "Martina Cecchini", "Matteo Baldini", "Matteo Bottoni", "Matteo Forestieri",
  "Micheal Ferrante", "Mihai Helciug", "Paola Francesca Colella", "Paolo Marchetti",
  "Pierluigi Di Cicco", "Pietro Vecchio", "Riccardo Donnini", "Roberto Capponi", "Sandro Coccia",
  "Sergio Masi", "Simone Di Ruzza", "Simone Marino", "Stefano Lisi", "Stefano Rotondi",
  "Stefano Santarsiero"
];

// le persone della lista sopra che NON compaiono nella prima domanda
const SOLO_ALCUNE_DOMANDE = [
  "Alice Liberati", "Danila Riposati Spurio", "Francesca Pellegrini", "Giulia Alfano",
  "Giulia Crozzoli", "Maria Prisco", "Martina Cecchini", "Paola Francesca Colella"
];

const MANAGER = [
  "Danilo Calabrese", "Giuseppe Mangiapane", "Giuseppe Bracaglia", "Luca Dell'Orco",
  "Gianluca Russo", "Enzo Felici"
];

// tutti i nomi (serve alla pagina risultati per l'animazione)
window.NAMES = PERSONE;

// 4) Domande, nell'ordine in cui compaiono. "prize" NON viene mostrato a chi vota:
//    compare solo nella pagina risultati (risultati.html).
//    "names" = le persone tra cui si può scegliere in quella domanda.
//    Non cambiare gli "id" dopo che sono iniziate le votazioni.
window.QUESTIONS = [
  { id: "q1", text: "Piroli è andato via, chi è il più bello dell'ufficio ora?",
    prize: "Premio Il sex symbol di Ingegneria",
    names: PERSONE.filter(n => !SOLO_ALCUNE_DOMANDE.includes(n)) },
  { id: "q2", text: "È il momento della pausa, a chi chiedi di offrirti un caffè?",
    prize: "Premio Sponsor ufficiale del caffè",
    names: PERSONE },
  { id: "q3", text: "Chi ha il record di campionature perse?",
    prize: "Premio Vittima di Graziano",
    names: PERSONE },
  { id: "q7", text: "Chi ha fatto il miglior speech?",
    prize: "Premio Miglior speech",
    names: ["Marco Di Sano", "Matteo Forestieri"] },
  { id: "q4",text: "Quale manager ha sollecitato di più le entrate merci?",
    prize: "Il Re delle EM",
    names: MANAGER },
  { id: "q5", text: "Quale manager tifa la squadra di calcio migliore?",
    prize: "Premio Ultrà dell'anno",
    names: MANAGER },
  { id: "q6", text: "Chi ha il maglione di Natale più bello?",
    prize: "Premio miglior aiutante di Babbo Natale",
    names: PERSONE }
];

// Controllo: ogni nome usato in una domanda deve esistere in PERSONE
window.QUESTIONS.forEach(q => q.names.forEach(n => {
  if (!PERSONE.includes(n)) console.error(`Nome "${n}" (domanda ${q.id}) non è in PERSONE`);
}));
