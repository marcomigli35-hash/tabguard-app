# TabGuard

App Android per ristoratori: aiuta a prevenire e gestire i clienti che
scappano senza pagare (dine and dash).

## Cosa funziona davvero in questa versione

- **Dashboard** — tavoli veri, aggiunti da te con "+ Aggiungi tavolo"
  (non più dati di esempio). Ogni tavolo registra l'orario di apertura
  reale e il rischio si calcola automaticamente da lì (conto aperto da
  tempo + importo alto + nessuna carta = rischio alto; gruppo numeroso
  senza prenotazione = da verificare). "Chiudi conto" rimuove il
  tavolo.
- **Multi-dispositivo (sincronizzazione in tempo reale)** — tavoli e
  incidenti vivono sul database (Supabase), non più sul singolo
  telefono: se due camerieri dello stesso locale sono loggati con lo
  stesso account su due telefoni diversi, vedono la stessa sala e si
  aggiornano a vicenda in tempo reale, senza bisogno di ricaricare.
- **Nuovo incidente** — salva davvero la segnalazione nel database.
- **Account per locale** — account vero (email + password) su un
  progetto Supabase dedicato ("tabguard"), separato da quello
  dell'app TBM. L'iscrizione crea l'account e il profilo del
  locale nel database; senza account non si entra nella Dashboard
  (schermata **Accedi** all'avvio, con **Esci** nell'intestazione).
  ⚠️ Prima di far provare l'iscrizione a qualcuno: nel pannello
  Supabase del progetto "tabguard" → **Authentication → Providers →
  Email**, disattiva **"Confirm email"** (altrimenti bisogna
  cliccare un link di conferma via mail prima di poter accedere).
- **Abbonamento / Iscrizione / Pagamento** — flusso completo, ma
  **nessun pagamento reale**: non c'è ancora Stripe collegato, come
  deciso insieme (prossimo passo).
- **Rete** — mostra solo un esempio di come apparirà: la vera rete tra
  locali richiede ancora la tabella condivisa sul database (prossimo
  passo, ora che l'account per locale è pronto).
- **Notifiche push** — predisposte lato codice e database (tabella
  `device_tokens`, controllo automatico ogni 5 minuti su Supabase che
  individua i tavoli appena diventati a rischio). Mancano solo le
  credenziali Firebase per inviarle davvero sul telefono: finché non
  vengono aggiunte, il sistema registra comunque i tavoli a rischio
  ma non manda nessuna notifica (nessun errore, solo "non ancora
  configurato"). Per attivarle del tutto:
  1. Crea un progetto su [console.firebase.google.com](https://console.firebase.google.com),
     aggiungi un'app Android con pacchetto **com.tabguard.app** e
     scarica `google-services.json` → va messo in `android/app/`.
  2. Impostazioni progetto → **Service account** → "Genera nuova
     chiave privata" → il file JSON scaricato va salvato come secret
     `FIREBASE_SERVICE_ACCOUNT_JSON` nell'Edge Function
     `check-risky-tables` (pannello Supabase → Edge Functions →
     quella funzione → Secrets), incollando il contenuto del file.
  Senza questi due file non serve cambiare altro codice.

## Come ottenere l'APK da installare sul telefono

1. Questo codice va messo su un repository GitHub (vedi sotto).
2. Ogni volta che il codice viene aggiornato, GitHub Actions compila
   automaticamente l'APK (stesso sistema già usato per l'app TBM
   Assembly).
3. L'APK pronto si scarica da GitHub, sezione **Actions** →
   l'ultima build → **Artifacts** → `tabguard-apk`.
4. La firma è fissa (chiave in `android/keystore/`), quindi le
   prossime versioni si potranno installare sopra senza disinstallare
   prima, come per l'app TBM.

## Prossimi passi tecnici (quando vorrai)

- Collegare la Rete vera tra locali: una tabella condivisa su
  Supabase (stesso progetto "tabguard") con gli incidenti
  anonimizzati, visibile a tutti i locali iscritti.
- Collegare Stripe per i pagamenti reali.
- Permessi diversi tra titolare e cameriere, resilienza offline,
  termini di servizio/privacy policy — da affrontare prima di far
  pagare davvero i primi locali.
