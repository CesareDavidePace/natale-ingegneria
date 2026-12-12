# Cena di Natale · Ingegneria — note per Claude Code

Sito statico (HTML/CSS/JS, nessun build) per votazioni anonime da telefono alla cena di Natale.
Va pubblicato su **GitHub Pages**, mentre i voti vengono salvati su **Firebase Firestore** (piano gratuito Spark).

## File
- `index.html` — pagina per votare: intro con interruttore SACE Emax E1.2 in 3D (CSS), 8 domande con ricerca dei nomi, schermata finale "Buon Natale".
- `risultati.html` — proclamazione dei vincitori, stessa password del pannello admin (login Firebase Auth come `ADMIN_EMAIL`, vedi `config.js`). Password attuale: `emax-natale`. Ha il tasto "Scarica voti" per esportare un CSV.
- `admin.html` — pannello per aprire/chiudere il voto, programmare inizio/fine (documento `settings/voting`) e svuotare i voti (incrementa `round`: i telefoni con un round diverso azzerano lo stato locale). Si entra con la sola password (login Firebase Auth come `ADMIN_EMAIL`); in `firestore.rules` solo l'UID admin può scrivere gli orari, leggere e cancellare i voti (segnaposto `INCOLLA_QUI_IL_TUO_UID` finché l'utente non lo fornisce). Nessun documento = voto sempre aperto.
- `qr.html` + `qrcode.js` — generatore del QR code del sito (libreria MIT locale, nessuna CDN).
- `config.js` — **unico file da modificare**: `FIREBASE_CONFIG`, `ADMIN_EMAIL` (+ hash SHA-256 della password solo per la modalità demo), `NAMES` (per ora 60 nomi inventati), `QUESTIONS` (il campo `prize` compare solo nei risultati).
- `store.js` — salvataggio dei voti. Se `apiKey` è vuota parte la modalità demo, con i voti in localStorage.
- `firestore.rules` — regole: solo creazione di `votes/{deviceId}_{q}` e solo dentro la finestra di `settings/voting`, nessun update/delete, lettura aperta.

## Anti-doppio voto
Al dispositivo viene assegnato un ID casuale, salvato in localStorage. L'ID del documento è `deviceId_q`. Le regole permettono solo `create`, quindi un secondo voto produce `permission-denied`, che il sito gestisce come "già votato".
Le risposte restano in bozza sul telefono (`xmas_draft` in localStorage: si può chiudere la pagina e riprendere, tornare indietro o ricominciare) e partono tutte insieme, in un'unica `writeBatch`, solo dal riepilogo finale ("Invia i voti"). Dopo l'invio viene salvato `xmas_sent` e il sito mostra "Hai già votato.".

## Da fare
1. `git init`, creare il repo **pubblico** `natale-ingegneria` sull'account `CesareDavidePace` (`gh repo create natale-ingegneria --public --source=. --push`).
2. Attivare Pages dal branch `main`, cartella root:
   `gh api -X POST repos/CesareDavidePace/natale-ingegneria/pages -f "source[branch]=main" -f "source[path]=/"`
   URL: https://cesaredavidepace.github.io/natale-ingegneria/
3. Incollare in `config.js` la `firebaseConfig` del progetto Firebase dell'utente e pubblicare `firestore.rules` nella console di Firebase.
4. Sostituire `NAMES` con i nomi veri, quando l'utente li fornisce.

Per provare in locale: `python3 -m http.server` (serve http, perché `store.js` è un ES module).
