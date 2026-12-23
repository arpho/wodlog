# WodLog Changelog

Tutte le novità e gli aggiornamenti del progetto WodLog.

## Dicembre 2026 (v2.5.0)

### Nuovi Dialog & Toast Glassmorphism (Bottom Sheet Mobile)
- **UX (Sistema Dialog Centralizzato)**: Introdotti `DialogService` e `AppDialogComponent` in stile Glassmorphism coerente con tutti i temi dell'app, con icona contestuale in badge circolare colorato (eliminazioni, PR, conferme, prompt), apertura come **bottom sheet** comodo col pollice su smartphone e dialog centrato su desktop.
- **UX (Rimozione Alert Stock & `window.confirm`)**: Sostituiti tutti gli `AlertController` standard e l'ultimo `window.confirm()` nativo (PR, WOD del Box, Libreria WOD, Allenamenti/Skill, Gestione Utenti e grafico PR) con i nuovi dialog glassmorphism.
- **UX (Toast Glassmorphism)**: Aggiornato lo stile globale di tutti gli `ion-toast` con pillole floating arrotondate, effetto vetro sfocato e ombra morbida.

## Dicembre 2026 (v2.4.2)

### Badge Rapido Aggiornamento in Testa all'App
- **UX (Aggiornamenti App)**: Aggiunto un badge compatto e non intrusivo in testa all'applicazione quando è disponibile una nuova versione, permettendo di aggiornare subito con un solo tap da qualsiasi schermata senza coprire i controlli di navigazione.

## Dicembre 2026 (v2.4.1)

### Rifinitura Testo Avviso Aggiornamento
- **UX (Aggiornamenti App)**: Rinominato il pulsante di rinvio nel toast di nuova versione disponibile da *"Dopo"* a **"Ricordamelo più tardi"**.

## Dicembre 2026 (v2.4.0)

### Libreria WOD, WOD Canonici, Condivisione Email & Ruolo Superuser
- **Features (Libreria WOD)**: Nuova sezione **Libreria WOD** (`/wod-library`) accessibile da Home e Menu Utente con i WOD canonici CrossFit condivisi (Girls, Hero e Benchmark) e i WOD personali creabili con lo stesso editor dei WOD del Box (inclusa scansione lavagna AI).
- **Features (Risultati Multipli & Sync PR)**: Ogni WOD in libreria supporta uno storico multiplo di risultati personali (For Time, Carico Kg o testo libero, RX/Scalato, RPE e note). Per Hero, Girl e Benchmark misurabili, l'app propone con conferma la sincronizzazione nella sezione **I miei PR** (con celebrazione 🏆 su nuovo record) e integra nello storico eventuali PR preesistenti.
- **Features (Condivisione via Email)**: Nuova Cloud Function `shareLibraryWod` e modale con inserimento email a chip per condividere la scheda di un WOD (senza mai condividere i risultati personali) con altri utenti registrati, con notifica push e badge *"Condiviso da..."*.
- **UX (WOD del Box)**: Rinominata la sezione *I miei WOD* in **WOD del Box** e aggiunta l'azione rapida per copiare un WOD del Box nella propria Libreria WOD.
- **Security (Ruolo Superuser)**: Introdotto il ruolo globale `superuser` (gerarchia `user < editor < superuser`) con accesso esclusivo alla gestione dei WOD canonici e alla nomina/gestione di altri Superuser, supportato da regole Firebase RTDB, Cloud Functions (`setClaims`, `deleteUser`), script CLI (`functions/set-claims.js`, `functions/seed-canonical-wods.js`) e UI dedicata.

## Dicembre 2026 (v2.3.2)

### Copertura Completa Test Unitari CRUD & UI
- **Test (CRUD & UI)**: Estesa la suite di test unitari coprendo sistematicamente le operazioni CRUD e il rendering delle viste su **Allenamenti/Skill** (`TrainingsListPage`, `TrainingDetailPage`, `TrainingSessionModalComponent`), **WOD e Risultati** (`CreateWodPage`, `EditWodPage`, `ListWodPage`, `ResultHandlerComponent`, `ResultFormComponent`), **PR** (`CreateActivityPage`, `ActivityFormComponent`, `PrListComponent`, `PrTableComponent`), **Profilo**, **Gestione Utenti** (`UsersListPage`, `UserPrivilegesPage`), **Home** e `CustomSliderComponent`.

## Dicembre 2026 (v2.3.1)

### Ordinamento Cronologico Allenamenti e WOD
- **Fix (Ordinamento Date)**: Garantito l'ordinamento decrescente per data (dal più recente al più vecchio) nella lista degli allenamenti/skill (con fallback sulla data di creazione e ordinamento deterministico a parità di giorno), nello storico delle sessioni e nella lista WOD tramite Pure Signals (`computed()`). Corretto inoltre `CustomSorterPipe` per applicare correttamente la funzione di ordinamento.

## Dicembre 2026 (v2.3.0)

### Sezione Allenamenti / Skill Personali
- **Features (Lista Allenamenti / Skill)**: Nuova sezione privata (`/trainings`) accessibile dalla Home e dal Menu Utente per tracciare allenamenti e skill distinte dai WOD (es. *Corsa*, *Double Unders*, *Nuoto*), con visualizzazione immediata della data dell'ultimo allenamento e del conteggio sessioni.
- **UX (Registrazione Rapida & Storico)**: Aggiunta rapida di una sessione direttamente dalla lista (pulsante `+`) o dal dettaglio della skill (`/trainings/:skillKey`), con data, note libere, RPE opzionale (1–10) e ricerca nello storico delle uscite.

## Dicembre 2026 (v2.2.0)

### Aggiornamento PWA Non Intrusivo
- **UX (Aggiornamenti App)**: Riprogettata la notifica di nuova versione tramite `AppUpdateService` (Pure Signals). L'avviso viene ora posticipato automaticamente durante la creazione/modifica di WOD, PR o profilo (e a modale aperta) per evitare perdite di dati.
- **UX (Banner Gentile & Badge Persistente)**: Al rientro in una pagina sicura compare un toast discreto in alto con i pulsanti **Aggiorna** e **Dopo**. Se rimandato, resta comunque visibile un indicatore discreto nel menu utente e una voce dedicata in **Impostazioni** per aggiornare quando si desidera.

## Dicembre 2026 (v2.1.0)

### Navigazione Rapida al Dettaglio PR
- **UX (Dettaglio PR)**: Dopo aver registrato un nuovo PR dal menu contestuale della lista, l'app chiede ora all'utente se desidera aprire subito la pagina di dettaglio del PR (attendendo prima la conclusione della celebrazione con coppa e coriandoli in caso di nuovo record assoluto).

## Novembre 2026 (v2.0.0)

### Celebrazione Coppa PR, Release Tracking & Ottimizzazioni
- **Features (Coppa Animata PR)**: Estesa la celebrazione dei nuovi record personali anche al menu contestuale della lista PR con coppa dorata animata oltre ai coriandoli.
- **Features (Versione App)**: Visualizzazione del numero di release nel menu utente, nelle Impostazioni e nella notifica di aggiornamento PWA.
- **UX (Tipo PR)**: Nel form dei PR le etichette del selettore unità sono ora **RM** e **for time**.
- **Fix (Risultato WOD)**: Risolto il blocco nella chiusura dell'alert per aggiungere un risultato dopo la creazione di un WOD.
- **Performance (Pulizia & Firebase Modulare)**: Rimossi `IonicModule` e Firebase `compat`, introdotto il caching delle query utente/risultati con unsubscribe dei listener real-time e aggiornato il runtime Cloud Functions a Node.js 22.

## Settembre 2026

### PR UI & Celebration Update
- **UX (Modali PR)**: Sostituiti i vecchi `alert` nativi con nuovi `<ion-modal>` integrati e intelligenti, che si adattano dinamicamente all'unità di misura (Kg o sec) per l'aggiunta e modifica dei massimali.
- **Features (Celebrazione Record)**: Aggiunta un'animazione di fuochi d'artificio a schermo intero (tramite `canvas-confetti`) e un popup di notifica 🏆 quando l'utente registra un nuovo Personal Record (PR) assoluto.

### PR List Fix & Signals Migration
- **Features (Architettura Reattiva)**: Refactoring profondo della pagina della lista dei Massimali (PR), che ora sfrutta nativamente i Signal di Angular (v17+) per una change detection istantanea e pulita, in sostituzione al vecchio approccio ibrido con ChangeDetectorRef.
- **Bug Fixes (Risoluzione Crash)**: Risolto un bug critico che bloccava il caricamento della lista dei massimali all'avvio, in particolare per quegli esercizi che non avevano ancora alcuno storico di risultati (PR).
- **Performance (Ottimizzazione Ricerca)**: Il filtro sulla lista dei PR si attiva ora solo al momento dell'effettiva digitazione. Eliminati i pesanti ricalcoli in-place durante la fase di rendering, risolvendo definitivamente i picchi anomali della CPU che bloccavano l'app.
- **Fix (Subscriptions)**: Corretto un difetto di subscription multipla su Firebase per i listener real-time delle attività, evitando memory leak e scritture incoerenti.

## Luglio 2026

### WOD Ownership & Permissions
- **Security**: Aggiornate le regole di Firebase per permettere la modifica e l'eliminazione dei WOD esclusivamente al rispettivo creatore o agli amministratori.
- **Features**: Tracciamento dell'autore (`userKey` e `creatorName`) in fase di creazione del WOD.
- **UX**: Nome dell'autore visibile nella lista WOD. Nascosti i pulsanti di Modifica/Elimina e bloccata l'apertura tramite tap sulla riga per gli utenti non autorizzati.

## Giugno 2026

### WOD Filtering & Search
- **Features**: Aggiunto un sistema di filtraggio avanzato per la lista dei WOD. È ora possibile filtrare per flag (Hero, Girl, Benchmark), per data specifica e tramite una comoda barra di ricerca testuale per gli esercizi (forza e WOD).
- **Features**: Estesa la ricerca dei WOD anche al campo "Note", aggiornando l'interfaccia di conseguenza.

### Bug Fixes
- **Fix**: Corretto il layout di `WodFormComponent` (form di creazione e modifica WOD) assicurando che i campi "nome wod" e "note" siano correttamente renderizzati in componenti `<ion-item>`.
- **Security**: Risolta una vulnerabilità critica nelle regole di sicurezza di Firebase Realtime Database (nodo `results`) che esponeva i dati a sovrascritture accidentali o malevole.

### PWA & UX Improvements
- **UX**: Aggiunto un listener per i cambiamenti di visibilità dell'app (Visibility API). Ora l'app controlla automaticamente gli aggiornamenti del Service Worker in background non appena torna in primo piano. Questo garantisce che il prompt di aggiornamento venga mostrato immediatamente al rientro, evitando perdite accidentali di dati nei form attivi causate da reload ritardati.

### WOD List UX Enhancement
- **UX**: Introdotti gli **Sliding Buttons** (swipe-to-reveal) nella lista dei WOD. Ora le azioni di modifica, eliminazione e aggiunta del risultato sono gestite tramite uno swipe laterale, rendendo l'interfaccia molto più pulita, moderna e a prova di tap accidentali.
- **UX**: Aggiunta la chiusura automatica degli **Sliding Buttons** dopo il click su una delle opzioni, migliorando l'esperienza d'uso.

### WOD & Results Rating System
- **Features**: Implementato un nuovo sistema di valutazione (Rating) a stelle per i WOD e i relativi risultati. Gli atleti possono ora valutare i WOD (da 1 a 5 stelle), permettendo di calcolare e visualizzare la media dei voti della community direttamente nella lista.
- **UX**: Rimpiazzati gli alert di sistema base con slider customizzati: uno slider a 5 stelle interattive per la valutazione del WOD e un indicatore a barre verticali per esprimere lo sforzo percepito (RPE da 1 a 10) nel risultato del WOD.


### Gemini API SDK Migration
- **Features (Migrazione GenAI)**: Rimosso il pacchetto obsoleto `@google/generative-ai` e migrato l'intero strato backend OCR all'SDK ufficiale `@google/genai` per una lettura stabile e duratura dei WOD ed Esercizi di Forza.
- **Performance (Pulizia Backend)**: Rimossi completamente i pacchetti `genkit` e ottimizzate le Cloud Functions per un'esecuzione più veloce e leggera.

## Maggio 2026

### Real-time Active Notifications & Security Fixed
- **Security**: Ottimizzate le regole di sicurezza (`database.rules.json`) usando `!== false` ed introdotto un meccanismo di fallback sicuro sul database per abilitare l'amministratore all'istante.
- **Fix**: Rimosso il vincolo di abilitazione per l'accesso del proprio profilo `userProfile/$uid`, evitando blocchi e ripristinando il corretto caricamento di Gravatar.
- **Features**: Integrazione reattiva in `AppComponent` per avvisare subito l'utente con una notifica Toast targata **WodLog** quando l'account viene abilitato, eseguendo in background l'auto-refresh dei claims locali.
- **Design**: Aggiornato il menù utente con la voce *"Permessi Utenti"* ed inserito il pulsante quadrato reattivo in Home.
- **Database**: Creato `migrate-to-firestore.js` per il passaggio strutturato e compatibile dei dati a Cloud Firestore Native.

### User Administration & Secure Onboarding
- **Performance**: Rimosse interamente le librerie `primeng` e `primeicons` dal progetto, riducendo drasticamente il peso del bundle mobile ed eliminando codice inutilizzato.
- **Features**: Riscritto il grafico dei massimali (`PrGraphComponent`) utilizzando direttamente un elemento HTML5 `<canvas>` e la libreria nativa `chart.js` per caricamenti istantanei su smartphone.
- **Security**: I nuovi utenti registrati non sono abilitati di default (`enabled: false`), bloccando accessi non autorizzati in attesa di approvazione.
- **Features**: Nuova console di amministrazione accessibile ai soli Editor (`/users`) per visualizzare, cercare e filtrare tutti gli atleti.
- **Features**: Schermata sicura di gestione privilegi (`/users/:uid/privilegies`) per promuovere gli atleti a Editor o abilitare/disabilitare gli account.
- **Features**: Notifiche Real-time per segnalare istantaneamente nuove iscrizioni in attesa.
- **Fix**: Correzione Test Unitari (34/34 SUCCESS).

### Multi-User Security & Privileges
- **Security**: Implementato modello di sicurezza multilivello basato su Firebase Auth Custom Claims (enabled e role).
- **Features**: Auto-Onboarding e Gestione privilegi tramite Cloud Function sicura `setClaims`.
- **Features**: OCR Protetti per limitare le funzioni AI ai soli utenti autenticati.
- **Performance**: Ottimizzazione delle query dei risultati WOD.

### PR Details & UX Enhancements
- **Features**: Visualizzazione estesa dei PR nel profilo e link rapido Home.
- **UX**: Rimpiazzato l'interruttore nel form delle attività con un elegante controllo a segmenti `ion-segment`.
- **Design**: Aggiunti tooltip descrittivi con effetto blur glassmorphism.

### Athlete Profile & Storage Update
- **Features**: Modalità doppia Vista e Modifica per il Profilo Atleta e integrazione di Firebase Storage per le immagini.
- **Design**: Layout premium glassmorphic.

### Drag & Drop Update
- **Features**: Ripristinato il Drag & Drop per il riordinamento manuale degli esercizi.
- **UX**: Separazione delle gesture tramite maniglia nativa.

### Midnight Ocean Update
- **Design**: Restyling completo con estetica Midnight Ocean e Theme Switcher dinamico.
- **UX**: Integrazione globale del User Menu.
- **Fix**: Ripristinata interamente la suite di Test Unitari.

## Version 1.0.0
### Initial Release
- Lancio ufficiale di WodLog: gestione workout, massimali e statistiche.
