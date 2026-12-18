# Anonimizzatore Dati Studenti

**Autori:** Enrico Bassi e Liceo Norberto Rosa

Scarica [lo ZIP](https://github.com/AI-Scuola/anonimizzatore-studenti/archive/refs/heads/main.zip) ed estrailo.

Un unico file, `Anonimizzatore_Studenti.html`: si apre con doppio clic in Chrome, Edge o Firefox.
Non va installato niente, funziona anche offline e non invia nessun dato in rete (una Content-Security-Policy blocca ogni connessione).

## Flusso di lavoro
1. **Accesso** con password. Dalla password (PBKDF2-SHA256, 600.000 iterazioni) si ricavano:
   - la chiave HMAC che genera i codici e lo spostamento delle date;
   - la chiave AES-256-GCM che cifra l'archivio delle corrispondenze (salvato nel browser).
2. **Anonimizza** un file .xlsx, .docx, .csv o .txt (oppure del testo incollato) → scarichi `nome_ANON.xxx`.
3. Elabori il file con l'LLM (l'app propone le istruzioni da incollare nel prompt).
4. **De-anonimizza** il file o il testo restituito dall'LLM → scarichi `nome_RIPRISTINATO.xxx`.

## Trasformazioni
| Dato | Diventa | Reversibile con |
|---|---|---|
| Studente (nome + cognome) | `STU-XXXXXX` | archivio cifrato |
| Nome isolato condiviso da più studenti | `NOM-XXXXXX` | archivio cifrato |
| Codice fiscale / e-mail / telefono | `CF-` / `MAIL-` / `TEL-` | archivio cifrato |
| Data | ±1 o ±2 giorni (mai invariata) | basta la password |

- A parità di password, lo stesso studente ha sempre lo stesso codice, anche su un altro computer.
- Le date vengono permutate a blocchi di 5 giorni con una chiave segreta. Lo spostamento è sempre di 1 o 2 giorni ed è esattamente reversibile.
- Riconosce le date gg/mm/aaaa, gg-mm-aaaa, gg.mm.aaaa, gg/mm/aa, aaaa-mm-gg, «12 marzo 2025» e le celle data di Excel.
- In Excel/Word le colonne con intestazione Nome, Cognome, Studente, Alunno, Nominativo… vengono riconosciute automaticamente. Gli studenti poi vengono cercati anche nel testo libero, nei nomi dei fogli, nei commenti, in intestazioni e piè di pagina e nei metadati.
- Formattazione, stili e formule dei file vengono conservati.

## Backup
Archivio → «Esporta backup cifrato»: serve per usare l'archivio su un altro PC o per non perderlo se cancelli i dati del browser.
Senza password, il backup è inutilizzabile.

## Dati e riservatezza
- I documenti restano sul computer. L'archivio delle corrispondenze è cifrato con la password e salvato solo nel browser: esporta un backup, perché cancellando i dati del browser si perde.
- Usa una password lunga e non usata altrove: senza di essa non si recupera nulla.
- La pseudonimizzazione non è anonimizzazione: per il GDPR il testo resta un dato personale. Prima di usare il programma con dati veri, concorda con il DPO della scuola il servizio AI da usare.
- I nomi nel testo libero vengono trovati solo se lo studente è in archivio o nell'elenco aggiuntivo: controlla sempre l'anteprima.

## Ricostruire il file (sviluppatori)
`src/app.src.html` contiene il sorgente. `node src/build.mjs` incorpora `src/jszip.min.js` (JSZip 3.10.1, licenza MIT) e rigenera il file HTML unico.

## Licenza e crediti

Copyright © 2026 Enrico Bassi e Liceo Norberto Rosa.

Anonimizzatore Dati Studenti è software libero, distribuito con licenza [EUPL-1.2](LICENSE) (European Union Public Licence): puoi usarlo, modificarlo e ridistribuirlo. Se distribuisci una versione modificata, o la fai usare ad altri in rete, devi renderne disponibile il codice con la stessa licenza o con una compatibile. Il programma è fornito senza garanzie. Il testo ufficiale in italiano è su [Joinup](https://joinup.ec.europa.eu/collection/eupl/eupl-text-eupl-12).

La licenza non riguarda il logo del Liceo Norberto Rosa, né i componenti di terzi, che mantengono le proprie:

- [JSZip](https://github.com/Stuk/jszip) (MIT), testo in `src/JSZIP_LICENSE.md`.
- Carattere Titillium Web: SIL Open Font License, testo in `src/font/LICENZA-OFL.txt`.
