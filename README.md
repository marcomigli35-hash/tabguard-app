# TabGuard

App Android per ristoratori: aiuta a prevenire e gestire i clienti che
scappano senza pagare (dine and dash).

## Cosa funziona davvero in questa versione

- **Dashboard** — tavoli veri, aggiunti da te con "+ Aggiungi tavolo"
  (non più dati di esempio). Ogni tavolo registra l'orario di apertura
  reale e il rischio si calcola automaticamente da lì (conto aperto da
  tempo + importo alto + nessuna carta = rischio alto; gruppo numeroso
  senza prenotazione = da verificare). "Chiudi conto" rimuove il
  tavolo. Dati salvati sul telefono (locale, nessun server).
- **Nuovo incidente** — salva davvero la segnalazione sul telefono.
- **Abbonamento / Iscrizione / Pagamento** — flusso completo di
  esempio, ma **nessun pagamento reale**: non c'è ancora Stripe
  collegato, come deciso insieme.
- **Rete** — mostra solo un esempio di come apparirà: la vera rete tra
  locali richiede un server condiviso (prossimo passo).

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

- Collegare un server condiviso (es. Supabase, come per l'app TBM) per
  far funzionare davvero la Rete tra locali.
- Collegare Stripe per i pagamenti reali.
- Account/login per ogni locale, invece dei dati salvati solo sul
  singolo telefono.
