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

// 2) Accesso amministratore (admin.html e risultati.html): una sola password.
//    La controlla Firebase Authentication: è la password dell'utente ADMIN_EMAIL
//    (Firebase → Authentication → Users). L'indirizzo non riceve email, serve solo come nome utente.
window.ADMIN_EMAIL = "admin@natale-ingegneria.firebaseapp.com";
//    Solo per la modalità demo (senza Firebase): impronta SHA-256 della password.
window.RESULTS_PASSWORD_SHA256 = "65182b63534d1317e95b4e2b73a2c634882d827f83d843c5ce5a4e1e503ddafe";

// 3) Nomi tra cui votare (per ora inventati: sostituiscili con quelli veri)
window.NAMES = [
  "Alessandro Gatti", "Beatrice Benedetti", "Carlo Fabbri", "Chiara Bianchi",
  "Davide Orlando", "Elena Sala", "Federico Ferrara", "Francesca Villa",
  "Giorgio Rinaldi", "Giulia Fontana", "Lorenzo Bruno", "Luca Pellegrini",
  "Marco Bassi", "Martina Caruso", "Matteo Guerra", "Paola Grasso",
  "Riccardo Longo", "Roberta De Luca", "Simone Greco", "Stefano Farina",
  "Valentina Barbieri", "Andrea Santoro", "Silvia Mariani", "Tommaso Esposito",
  "Sara Silvestri", "Nicola Morelli", "Alessia Riva", "Fabio Cirillo",
  "Laura Cattaneo", "Emanuele Colombo", "Irene Coppola", "Gabriele Leone",
  "Anna Bellini", "Pietro Marino", "Elisa Ricci", "Michele Neri",
  "Sofia Rossetti", "Filippo Ruggiero", "Marta Vitale", "Daniele Monti",
  "Camilla Testa", "Antonio Pace", "Giada Giordano", "Massimo Rizzo",
  "Alice Sartori", "Paolo Ferretti", "Ilaria Lombardi", "Enrico Martini",
  "Serena Donati", "Claudio Serra", "Federica Conti", "Roberto Galli",
  "Noemi Gentile", "Vittorio Messina", "Cristina Moretti", "Mattia Valli",
  "Debora Romano", "Alberto Costa", "Greta Marchetti", "Leonardo Mancini"
];

// 4) Domande. "prize" NON viene mostrato a chi vota:
//    compare solo nella pagina risultati (risultati.html).
//    Non cambiare gli "id" dopo che sono iniziate le votazioni.
window.QUESTIONS = [
  { id: "q1", text: "Chi ha il maglione di Natale più bello?",
    prize: "Premio miglior aiutante di Babbo Natale" },
  { id: "q2", text: "Chi è il più bello dell'ufficio?",
    prize: "Premio Il sex symbol di Ingegneria" },
  { id: "q3", text: "Sei in call, qualcuno vicino a te parla a voce alta e devi spegnere il microfono… chi è il colpevole?",
    prize: "Premio Abbassa il volume" },
  { id: "q4", text: "È il momento della pausa: a chi chiedi di offrirti un caffè?",
    prize: "Premio Sponsor ufficiale del caffè" },
  { id: "q5", text: "Chi si veste meglio in ufficio?",
    prize: "Premio Icona di stile" },
  { id: "q6", text: "Chi ha il record di campionature perse?",
    prize: "Premio Vittima di Graziano" },
  { id: "q7", text: "Quale manager ha sollecitato più entrate merci?",
    prize: "Il Re delle EM" },
  { id: "q8", text: "Quale manager è sempre in riunione quando devi cercarlo?",
    prize: "Premio Il peggior calendario del giorno" }
];
