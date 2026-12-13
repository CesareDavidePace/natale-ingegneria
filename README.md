# Cena di Natale · Ingegneria

Sito per le votazioni anonime della cena di Natale. Si entra accendendo un SACE Emax E1.2 in 3D, si risponde alle domande e alla fine compare "Buon Natale".

| File | A cosa serve |
|---|---|
| `index.html` | Il sito per votare (è la pagina che apre il QR code) |
| `risultati.html` | Protetta da **password**. La proclamazione per la serata e, con **⚙ Gestione voto**, il pannello per aprire o chiudere il voto, programmare inizio e fine, vedere quanti hanno votato e **svuotare le votazioni** |
| `qr.html` | Crea il QR code del sito, gratis e senza siti esterni |
| `config.js` | **L'unico file da modificare**: password dei risultati, nomi, domande, premi e chiavi Firebase |
| `store.js` | Salvataggio dei voti (non va toccato) |
| `firestore.rules` | Regole del database che bloccano il doppio voto |

Finché in `config.js` le chiavi Firebase sono vuote, il sito gira in **modalità demo**: tutto funziona, ma i voti restano sul singolo telefono.

## 1. Firebase (circa 5 minuti, gratis)

Usa il piano gratuito **Spark**, che è quello predefinito: non serve la carta di credito e non può generare costi. Se si superano i limiti gratuiti smette solo di funzionare fino al giorno dopo, ma 60 persone × 8 voti sono circa 500 scritture, molto al di sotto dei limiti. **Non passare al piano Blaze.**

1. Vai su https://console.firebase.google.com, clicca **Aggiungi progetto** e dagli un nome (Google Analytics non serve).
2. Nel menu a sinistra apri **Build → Firestore Database**, poi **Crea database**. Scegli la località `eur3 (Europe)` e la **modalità produzione**.
3. Apri la scheda **Regole**, incolla il contenuto di `firestore.rules` e clicca **Pubblica**.
4. Clicca l'ingranaggio (**Impostazioni progetto**), scorri fino a **Le tue app** e premi l'icona Web `</>`. Registra l'app (Hosting non serve) e copia l'oggetto `firebaseConfig` dentro `window.FIREBASE_CONFIG` nel file `config.js`.

## 2. GitHub Pages

1. Crea un repository su GitHub, anche privato se hai un piano a pagamento (altrimenti deve essere pubblico).
2. Carica tutti i file di questa cartella con **Add file → Upload files**.
3. Vai in **Settings → Pages**, imposta *Source* su `Deploy from a branch`, scegli il branch `main` e la cartella `/ (root)`, poi salva.
4. Dopo circa un minuto il sito è online su `https://<tuo-utente>.github.io/<repo>/`.
5. Apri `https://<tuo-utente>.github.io/<repo>/qr.html`: il QR code del sito è già pronto. Puoi scaricarlo come immagine o stamparlo così com'è, ed è tutto gratis.

La pagina della proclamazione e della gestione del voto è su `https://<tuo-utente>.github.io/<repo>/risultati.html`. Si apre solo con la password, che resta valida su quel browser finché non premi **Esci**. Il tasto **⬇ Scarica voti** salva tutti i conteggi in un file che si apre con Excel. Con le frecce ← → cambi premio e con la barra spaziatrice riveli il vincitore.

## Come funziona l'anonimato

- Al primo accesso il telefono riceve un codice casuale, salvato nel browser.
- Ogni voto viene salvato come `codice_domanda` e il database **accetta solo la creazione**, quindi lo stesso telefono non può votare due volte la stessa domanda.
- Non vengono salvati nomi, email o indirizzi IP di chi vota.
- **Limite:** aprendo il sito in incognito o da un altro browser si ottiene un codice nuovo. Per una cena aziendale va bene.
- Gli orari di apertura e chiusura li applica il database stesso: fuori orario i voti vengono rifiutati.
- La password protegge la pagina, ma non il database: chi sa usare Firebase potrebbe leggere i conteggi o cambiare gli orari. Per una cena aziendale va bene così.

## Prima della cena

- Sostituisci i nomi in `config.js`.
- Prova a votare dal tuo telefono e poi apri `risultati.html` per controllare.
- Per azzerare i voti di prova usa **⚙ Gestione voto → Svuota tutte le votazioni** in `risultati.html`: i telefoni che avevano già votato si sbloccano da soli.
- Imposta nel pannello l'orario di inizio (o premi **Apri ora** al momento giusto).

## Cambiare la password dei risultati

1. Apri una pagina qualsiasi nel browser del computer, premi F12 e vai nella scheda **Console**.
2. Incolla questa riga, mettendo la tua nuova password al posto di `NUOVA-PASSWORD`, e premi Invio:

```js
crypto.subtle.digest("SHA-256",new TextEncoder().encode("NUOVA-PASSWORD")).then(b=>console.log([...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,"0")).join("")))
```

3. Copia il codice che compare e incollalo in `window.RESULTS_PASSWORD_SHA256` nel file `config.js`.
