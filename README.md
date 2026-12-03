# Smart Open Day

## Struttura del progetto

```text
.
├── index.html       # struttura e navigazione della pagina
├── css/
│   └── styles.css   # stili, colori e layout responsive
├── js/
│   ├── data.js      # dati dimostrativi di gruppi e laboratori
│   └── app.js       # interazioni, schermate e stato della demo
├── docs/
│   └── CALIBRAZIONE_GPS.md # procedura per la stima del lato del corridoio
└── README.md        # descrizione del progetto e istruzioni
```

## Avvio rapido

Apri `index.html` in un browser per esplorare il prototipo. Non serve installare pacchetti o avviare un server di sviluppo. La pagina carica stili da `css/styles.css`, dati di esempio da `js/data.js` e le interazioni da `js/app.js`: mantieni questa struttura quando sposti o pubblichi i file. Per GitHub Pages, seleziona nelle impostazioni del repository la pubblicazione dal branch e dalla cartella principale.

La pagina carica dal web Google Fonts e le librerie jsQR e qrcode-generator tramite CDN. Per visualizzare il prototipo e usare le funzioni QR è quindi necessaria una connessione internet. La fotocamera può richiedere HTTPS e il permesso del browser; in alternativa la demo offre l’inserimento manuale e il caricamento di una foto del QR.

## Funzioni già esplorabili

- Scelta di un gruppo dimostrativo e visualizzazione del suo stato.
- Ricerca dei laboratori e filtri per disponibilità o preferiti.
- Preferiti salvati nel browser.
- Percorso personale: aggiunta, riordino e completamento manuale delle tappe.
- Informazioni generali per l’accoglienza, da adattare alla scuola.
- Mappa schematica di sei livelli, selezionabili manualmente, con corridoio a U e aule numerate come segnaposto.
- Stima del lato del corridoio con GPS sul piano scelto, se la calibrazione del piano e l’accuratezza lo consentono.
- Schede dei laboratori raggiungibili dai rispettivi QR, con descrizione, piano, orario e docenti.
- Check-in, challenge QR, feedback e pannello staff già presenti nella demo.

Queste interazioni servono a esplorare l’esperienza. I dati restano nel browser corrente e non vengono sincronizzati con altri visitatori o dispositivi.

Il percorso personale è indipendente dagli orari ufficiali: permette di preparare una lista di laboratori, riordinarla e segnare le tappe completate. Si salva solo sul dispositivo corrente e non presume durate o spostamenti.

La mappa segue i sei livelli e le assegnazioni dei laboratori descritti dall’autore del progetto:

| Livello | Laboratori indicati |
| --- | --- |
| Piano interrato | Energia |
| Piano terra | Nessuno |
| Primo piano | Informatica, Telecomunicazioni |
| Secondo piano | Informatica 2, Disegno tecnico (TTRG/AutoCAD) |
| Terzo piano | Fisica |
| Quarto piano | Chimica, Domotica |

Il piano terra mostra poche aule laterali; nel seminterrato il numero delle aule resta da verificare. Gli altri conteggi sono indicativi (28 aule di esempio) e rappresentano ambienti su entrambi i lati dei corridoi. La geometria precisa e l’esatta numerazione delle classi vanno aggiornate dopo aver ricevuto la planimetria più dettagliata. Il disegno non è in scala.

Il visitatore seleziona manualmente il piano; la posizione live del dispositivo serve solo a stimare il lato del corridoio su quel piano. La geolocalizzazione del browser può combinare GPS/GNSS, Wi-Fi e rete cellulare secondo dispositivo e disponibilità; non usa direttamente le immagini satellitari o i dati interni di Google Maps. Per attivare la stima serve calibrare ciascun piano. L’area Staff include un modulo per acquisire un punto GPS sul posto, associarlo a coordinate della pianta e a una scala misurata, salvare la calibrazione sul dispositivo e generare il blocco da pubblicare in `js/data.js`. La procedura richiede HTTPS (o localhost) e la planimetria in scala. Finché questi riferimenti mancano, la pagina mostra accuratezza e limiti senza indovinare il lato. Se l’accuratezza è insufficiente o attraversa il corridoio, la pagina non restituisce una stima. La soglia di 8 metri è un filtro prudenziale, non una garanzia di precisione. La posizione del visitatore non viene salvata né inviata. Dettagli: [`docs/CALIBRAZIONE_GPS.md`](docs/CALIBRAZIONE_GPS.md).

Un QR fisso collocato in un punto noto può identificare quel punto e il piano. Un QR che contiene solo il piano apre la mappa giusta, ma non calibra da solo il GPS né ne aumenta la precisione.

I QR dei laboratori aprono una scheda con descrizione, piano, orario e docenti. I QR aggiuntivi dei piani aprono la mappa al livello corrispondente. Orari e nominativi sono inizialmente vuoti; i QR definitivi vanno generati dopo aver pubblicato la pagina, così i codici contengono l’indirizzo online corretto.

## Documento di progetto

**Smart Open Day** è una proposta di supporto digitale all’Open Day scolastico. L’obiettivo è rendere più semplice seguire un programma con orari prestabiliti e gruppi accompagnati, offrendo a visitatori e organizzatori un punto di riferimento accessibile tramite QR code.

Questo repository costituisce una **base progettuale da completare** quando saranno disponibili le informazioni ufficiali della scuola. Orari, gruppi, percorsi, ambienti, referenti e contenuti qui descritti come esempi non rappresentano dati reali dell’istituto.

## Sintesi

Durante un Open Day organizzato in turni e percorsi, famiglie e studenti devono sapere dove presentarsi, quale tappa visitare e come comportarsi in caso di variazioni. Gli organizzatori, a loro volta, devono poter comunicare aggiornamenti e tenere sotto controllo lo svolgimento delle visite.

Smart Open Day propone un portale web fruibile da smartphone, raggiungibile attraverso un QR code generale dell’evento. La demo genera anche un QR per ogni laboratorio, che apre la scheda informativa corrispondente. La prima versione del progetto privilegia programma, informazioni essenziali, percorso del gruppo e avvisi; le funzioni definitive saranno scelte in base ai dati e alle necessità effettive della scuola.

## Contesto e problema

Le informazioni di un Open Day possono essere distribuite tra cartelli, comunicazioni e indicazioni date sul posto. Quando sono previsti turni e gruppi, questo può rendere meno immediato trovare il punto di ritrovo, ricordare la tappa successiva o ricevere un aggiornamento. Il progetto esplora un modo semplice per raccogliere le informazioni utili in un’unica esperienza digitale.

## Obiettivi

- Rendere programma e indicazioni consultabili rapidamente da telefono.
- Aiutare i visitatori a riconoscere il proprio gruppo e seguire le sue tappe.
- Rendere visibili eventuali avvisi organizzativi.
- Presentare indirizzi di studio, laboratori e attività scolastiche.
- Offrire agli organizzatori una base per aggiornare le informazioni dell’evento.
- Preparare una struttura riutilizzabile, da compilare quando la scuola fornirà i dati reali.

## Destinatari

- **Famiglie e futuri studenti:** consultano il programma e le informazioni sulle attività.
- **Studenti accompagnatori e docenti:** seguono il percorso assegnato e comunicano aggiornamenti.
- **Organizzatori:** preparano e aggiornano i contenuti dell’evento.

## Proposta di esperienza

1. Il visitatore scansiona il QR code dell’evento e apre il portale.
2. Consulta le informazioni generali e individua il turno o il gruppo assegnato, secondo le modalità che verranno definite dalla scuola.
3. Visualizza il programma del gruppo: orario, tappa e indicazione pratica.
4. Durante la visita consulta le schede delle attività e gli eventuali avvisi.
5. Al termine può lasciare un breve feedback, se previsto dall’organizzazione.

Gli organizzatori predispongono prima dell’evento contenuti e programma; durante l’Open Day pubblicano eventuali aggiornamenti. L’assegnazione ai gruppi e l’eventuale registrazione dei visitatori sono decisioni da definire con la scuola.

## Funzionalità proposte

### Nucleo iniziale

- **Pagina di benvenuto:** presentazione dell’evento, istruzioni e informazioni essenziali.
- **Programma per turno o gruppo:** sequenza delle tappe con orari, luoghi e durata, da compilare con dati ufficiali.
- **Stato del percorso:** tappa in corso o successiva, se gli organizzatori possono mantenere aggiornato questo dato.
- **Avvisi:** comunicazioni su ritardi, cambi di aula o modifiche al percorso.
- **Schede delle tappe:** descrizioni brevi di laboratori, indirizzi, attività e progetti.
- **Contatti e accessibilità:** punto di riferimento per assistenza, indicazioni di accesso e informazioni utili, da concordare con la scuola.

### Estensioni da valutare

- Mappa navigabile della scuola.
- QR code dedicati alle singole tappe, per aprire una scheda o partecipare a una challenge.
- Feedback digitale a fine visita.
- Check-in e conteggio dei partecipanti, solo se necessari e con modalità di raccolta dati approvate.
- Pannello di gestione per organizzatori e accompagnatori.
- Notifiche ai visitatori, se la soluzione tecnica e le modalità di consenso saranno definite.

Le estensioni non sono tutte necessarie per una prima versione. La priorità sarà scelta dopo aver raccolto i requisiti e verificato le risorse disponibili.

## Perimetro della prima versione

La prima versione dovrebbe consentire di consultare da smartphone:

1. le informazioni generali dell’Open Day;
2. un programma di esempio organizzato per turno o gruppo;
3. schede di esempio per le tappe;
4. un’area avvisi dimostrativa;
5. un’indicazione chiara che i dati sono segnaposto finché non vengono sostituiti da quelli ufficiali.

Non si assume che aggiornamenti in tempo reale, autenticazione, registrazione dei visitatori, scansione dei QR o salvataggio condiviso siano già disponibili. Questi aspetti richiedono scelte tecniche e organizzative ulteriori.

## Dati da raccogliere dalla scuola

Prima di configurare l’evento sarà utile ottenere:

- data, orari di apertura e turni;
- modalità di iscrizione o accesso e capienza, se applicabili;
- numero e composizione dei gruppi;
- punto di ritrovo, accompagnatore e contatti di riferimento;
- ordine, durata e luogo delle tappe;
- elenco di aule e laboratori e relativa descrizione;
- planimetria utilizzabile e indicazioni di accessibilità;
- procedura per pubblicare e rimuovere avvisi;
- eventuali regole per foto, feedback e trattamento dei dati.

Fino alla raccolta di queste informazioni, ogni esempio deve essere etichettato come **dato dimostrativo** e non deve essere presentato come programma confermato.

## Requisiti non funzionali

- Interfaccia leggibile su schermi piccoli e utilizzabile con tastiera e tecnologie assistive.
- Linguaggio semplice e istruzioni brevi.
- Contrasto adeguato e informazioni non comunicate solo tramite colore.
- Pagine leggere e accessibili tramite un collegamento condivisibile o QR code.
- Contenuti aggiornabili senza dover riscrivere ogni pagina.
- Raccolta minima dei dati personali: evitare informazioni identificative se non indispensabili.
- Informazioni importanti disponibili anche tramite cartelli o supporto dello staff, per chi non può o non vuole usare uno smartphone.

## Privacy e uso responsabile

Il progetto parte dal principio di non chiedere dati personali non necessari. Prima di introdurre check-in, questionari o registrazioni occorre definire con la scuola finalità, dati raccolti, tempi di conservazione, accessi autorizzati e informativa per gli utenti. La demo o gli esempi non devono contenere dati reali di studenti o visitatori.

## Ruoli e gestione dei contenuti

- **Responsabile dei contenuti:** verifica testi, orari e informazioni pubblicate.
- **Organizzatore:** aggiorna programma e avvisi durante l’evento, secondo una procedura concordata.
- **Accompagnatore:** supporta il gruppo sul posto e segnala eventuali cambiamenti.
- **Visitatore:** consulta le informazioni senza dover installare un’app.

I ruoli sono proposti come modello e dovranno essere confermati dall’istituto.

## Fasi di lavoro

1. **Raccolta dei requisiti:** intervistare gli organizzatori e raccogliere i dati dell’evento.
2. **Definizione delle priorità:** scegliere le funzioni utili per la prima versione e rinviare quelle non necessarie.
3. **Progettazione dell’esperienza:** definire pagine, flussi, linguaggio e struttura dei contenuti.
4. **Realizzazione del prototipo:** sviluppare e popolare il portale usando dati di esempio chiaramente indicati.
5. **Verifica con utenti:** provare il percorso da smartphone e raccogliere osservazioni da visitatori e staff.
6. **Preparazione dell’evento:** sostituire i segnaposto con dati approvati, generare il QR code e verificare le informazioni.
7. **Valutazione:** raccogliere feedback e individuare miglioramenti per edizioni successive.

## Criteri di valutazione

- I visitatori riescono a trovare rapidamente il programma e il punto di ritrovo.
- Le tappe e le istruzioni sono comprensibili su smartphone.
- Gli organizzatori riescono ad aggiornare gli avvisi con una procedura chiara.
- Il portale resta fruibile anche senza funzioni opzionali come mappa o challenge.
- I dati raccolti sono limitati a quanto serve per l’evento.
- Il feedback di visitatori e staff indica che le informazioni sono facili da trovare e aggiornate.

## Rischi e mitigazioni

| Rischio | Mitigazione proposta |
| --- | --- |
| Orari o percorsi non aggiornati | Definire un responsabile e una procedura di aggiornamento. |
| Connessione debole o visitatore senza smartphone | Affiancare cartelli, programma stampabile e supporto dello staff. |
| Eccesso di funzioni per la prima versione | Dare priorità al programma, alle indicazioni e agli avvisi. |
| Raccolta non necessaria di dati personali | Progettare il flusso senza identificazione, salvo necessità approvata. |
| QR code illeggibile o collocato male | Provare la scansione su più telefoni e posizionarlo in luoghi visibili. |

## Materiale di partenza

Il file `index.html`, ricavato dalla pagina `Smart Open Day.html` fornita come riferimento, mostra una demo con check-in, gruppi, una mappa, disponibilità dei laboratori, challenge QR, feedback e schermata staff. È utile per provare le interazioni e lo stile dell’esperienza.

La demo è un riferimento iniziale: prima di riutilizzarne le funzioni occorre verificarne il comportamento e adattare contenuti e gestione dati al contesto reale. In particolare, salva i dati nel `localStorage` del browser e non li condivide tra dispositivi; i gruppi, i laboratori e il PIN mostrati sono esempi. Il PIN presente nella demo non è un sistema di autenticazione sicuro e non va usato per proteggere dati reali. Questo documento descrive la proposta e non afferma che le funzioni siano già collegate a un servizio centrale.

## Stato del progetto

**Fase:** definizione della proposta e raccolta dei requisiti.  
**Dati dell’istituto:** da raccogliere.  
**Programma e gruppi:** segnaposto, da confermare.  
**Prossimo passo:** ottenere dagli organizzatori i dati elencati nella sezione “Dati da raccogliere dalla scuola” e scegliere le funzioni della prima versione.

## Licenza

Da definire in base alle indicazioni della scuola e alle componenti che verranno eventualmente riutilizzate.
