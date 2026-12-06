# AGENTS.md — Direttive Obbligatorie per gli Agenti AI (WodLog)

Questo documento definisce le regole architetturali, comportamentali e di rilascio **obbligatorie** per qualsiasi agente AI che analizzi o modifichi il codice del progetto **WodLog**.

---

## 1. Specifiche Architetturali: Angular >= 22, Pure Signals & Zoneless

L'applicazione è basata su **Angular >= 22** e **Ionic 8 Standalone** in architettura completamente **Zoneless** (`provideZonelessChangeDetection()`). Ogni modifica o nuova funzionalità **DEVE** rispettare rigorosamente i seguenti vincoli:

1. **Zoneless Change Detection**:
   - L'applicazione gira **senza `Zone.js`**. Non fare mai affidamento sul monkey-patching di eventi asincroni (`setTimeout`, `Promise`, XHR) per innescare l'aggiornamento della UI.
   - È **vietato** introdurre `Zone.js` o forzare il ciclo di vita con workaround manuali (`ChangeDetectorRef.detectChanges()`, `ApplicationRef.tick()`) al posto dello stato reattivo basato su Signal.
2. **Pure Signals Architecture**:
   - Tutto lo stato dei componenti e dei servizi condivisi deve essere modellato tramite **Pure Signals** (`signal()`, `computed()`, `effect()`, `input()`, `output()`, `model()`, `toSignal()`).
   - Le trasformazioni, i filtri e gli ordinamenti dei dati per la UI devono essere espressi tramite `computed()` puri anziché ricalcoli imperativi nei metodi del template o pipe impure.
3. **Standalone & Control Flow Moderno**:
   - Tutti i componenti, direttive e pipe devono essere `standalone: true` (nessun `NgModule` né `IonicModule.forRoot()`).
   - Nei template HTML utilizzare esclusivamente il **Control Flow nativo** (`@if`, `@else`, `@for (...; track ...)`, `@switch`) al posto di `*ngIf`, `*ngFor`, `*ngSwitch`.
   - Importare nei componenti solo gli elementi di `@ionic/angular/standalone` effettivamente usati nel template (zero warning `NG8113`).
4. **Firebase Modulare**:
   - Utilizzare esclusivamente le API modulari tree-shakable di `@angular/fire/*` (`@angular/fire/auth`, `@angular/fire/database`, `@angular/fire/functions`, `@angular/fire/storage`).
   - È **vietato** usare `@angular/fire/compat/*` o `firebase/compat/*`.
   - Ogni listener realtime (`onValue`) deve restituire e invocare la propria funzione di `unsubscribe` alla distruzione del componente (`ngOnDestroy` / `DestroyRef`).

---

## 2. Rispetto Obbligatorio delle Specifiche di `CLAUDE.md`

 Devono essere sempre applicate e rispettate tutte le linee guida comportamentali definite in [docs/CLAUDE.md](docs/CLAUDE.md):

@[CLAUDE.md](docs/CLAUDE.md)

In sintesi operativa:
- **1. Think Before Coding**: Esplicita le assunzioni, non nascondere ambiguità e chiedi chiarimenti prima di implementare se esistono più interpretazioni.
- **2. Simplicity First**: Scrivi il minimo codice necessario per risolvere il problema richiesto, senza astrazioni speculative o sovra-ingegnerizzazione.
- **3. Surgical Changes**: Modifica solo ciò che è strettamente necessario alla richiesta; rimuovi gli import/simboli resi inutilizzati dalle tue modifiche.
- **4. Goal-Driven Execution**: Definisci criteri di verifica chiari (build, test unitari) e verifica sempre il risultato prima di concludere.

---

## 3. Aggiornamento Obbligatorio del Numero di Release dell'App

**REGOLA TASSATIVA**: Ogni volta che viene modificato il codice sorgente dell'applicazione (`src/` o `functions/`), **DEVE** essere aggiornato il numero di release dell'app prima di considerare completato il task:

1. **Incremento Versione in `package.json` e `ngsw-config.json`**:
   - Aggiornare sempre il campo `"version"` nel file [package.json](package.json) e `"appData.version"` in [ngsw-config.json](ngsw-config.json) (a partire dalla baseline `2.0.0`) seguendo lo standard **Semantic Versioning** (`MAJOR.MINOR.PATCH`):
     - `PATCH` (`x.y.Z+1`): bugfix, rifiniture UI/UX, refactoring interni o pulizie del codice.
     - `MINOR` (`x.Y+1.0`): nuove funzionalità retrocompatibili.
     - `MAJOR` (`X+1.0.0`): modifiche architetturali o breaking changes.
2. **Aggiornamento Obbligatorio del Changelog**:
   - Ogni volta che viene aggiornato il numero di release, **DEVE** essere aggiornata contestualmente la pagina in-app [src/app/pages/changelog/changelog.page.html](src/app/pages/changelog/changelog.page.html) insieme al file [CHANGELOG.md](CHANGELOG.md), riportando il numero di versione e le modifiche introdotte.
3. **Composizione Obbligatoria dei Commit Git**:
   - Contestualmente all'aggiornamento della release e del changelog (dopo aver verificato test unitari e build), **DEVONO** sempre essere composti commit Git ordinati e atomici in formato **Conventional Commits** per tutte le modifiche pendenti, lasciando l'albero di lavoro pulito (senza eseguire `git push` salvo richiesta esplicita dell'utente).

---

## 4. Verifica Obbligatoria con Test Unitari e Build di Produzione

**REGOLA TASSATIVA**: Prima di considerare completato qualsiasi intervento sul codice:

1. **Test Unitari Sempre Verdi**:
   - Verificare sempre il funzionamento dell'applicazione eseguendo i test unitari (`npx ng test --watch=false --browsers=ChromeHeadless`) e aggiungendo/aggiornando i test per nuove funzionalità o bugfix.
   - Nessuna regressione è ammessa: l'intera suite deve concludersi con il 100% di test superati.
2. **Build di Produzione Obbligatoria per Modifiche Importanti/Impattanti**:
   - Dopo modifiche strutturali, nuove funzionalità, aggiornamenti di dipendenze, modifiche a servizi condivisi, routing, PWA/Service Worker o Cloud Functions, verificare sempre che la build di produzione completi senza errori:
     - Frontend: `npx ng build --configuration production`
     - Cloud Functions (se modificate): `npm --prefix functions run build`


