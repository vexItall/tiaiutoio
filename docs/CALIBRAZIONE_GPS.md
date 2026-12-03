# Calibrazione GPS per il lato del corridoio

## Comportamento previsto

1. Il visitatore seleziona manualmente il piano.
2. Premendo **Stima lato con GPS**, il browser acquisisce la posizione e la sua accuratezza dichiarata.
3. La pagina proietta la posizione sulla pianta di quel piano e confronta il punto con il corridoio più vicino.
4. Mostra il lato solo quando l’errore GPS è contenuto e il margine di errore non attraversa la linea del corridoio. Altrimenti comunica che la stima non è affidabile.

Il GPS non sceglie il piano. I QR dei piani sono scorciatoie per aprire la relativa mappa; non sono richiesti per la scelta manuale.

## Dati necessari per ogni piano

In `js/data.js`, ogni voce di `FLOOR_CALIBRATION` richiede:

- `anchor.lat` e `anchor.lon`: coordinate GPS di un punto di riferimento riconoscibile sul piano;
- `anchorMap.x` e `anchorMap.y`: coordinate dello stesso punto nella pianta SVG;
- `metersPerSvgUnit`: scala della pianta, ricavata da una misura reale;
- `northBearingDeg`: orientamento della parte alta della pianta. Per lo schema fornito è impostato a `0` (Nord in alto).

La calibrazione va fatta separatamente per ciascun piano perché posizione, forma e scala della pianta possono variare. Un punto all’incrocio di corridoi è un riferimento più utile di una posizione generica dentro un’aula.

## Procedura inclusa nell’area Staff

1. Pubblicare o aprire il sito in un contesto sicuro (HTTPS o `localhost`) e accedere all’area Staff.
2. Scegliere un punto riconoscibile sulla planimetria del piano. La pianta attuale è solo schematica: prima bisogna sostituirla o misurarne la geometria.
3. Inserire le coordinate X/Y del punto nel disegno (coordinate SVG della mappa, viewBox 760 × 610) e una scala misurata in metri per unità SVG.
4. Portare il telefono esattamente sul punto scelto e premere **Acquisisci il punto GPS qui**. Concedere al browser l’accesso alla posizione. La lettura salva localmente le coordinate di calibrazione e mostra l’accuratezza dichiarata.
5. Ripetere per ogni piano con un riferimento proprio. Provare in più punti sui due lati del corridoio e su più dispositivi.
6. Premere **Mostra configurazione da pubblicare**, copiare la configurazione generata in `js/data.js` al posto del blocco `FLOOR_CALIBRATION`, quindi ripubblicare il sito.

La procedura salva la calibrazione sul dispositivo usato dallo staff, non sul server. L’esportazione è necessaria per distribuirla a tutti i visitatori. Se la planimetria o la scala sono provvisorie, non usare quei valori per presentare una posizione attendibile.

La geolocalizzazione del browser usa il servizio posizione del dispositivo: può combinare GNSS/GPS, Wi-Fi, rete cellulare e altri segnali secondo sistema operativo e disponibilità. Non è un accesso diretto alle immagini satellitari o ai dati interni di Google Maps. Il GPS può essere impreciso negli edifici. La soglia di 8 metri in `js/data.js` è solo un filtro prudenziale: la stima va disattivata se le prove mostrano errori che attraversano il corridoio.

## QR e posizione

Un QR fisso può aiutare nella calibrazione se il suo codice è associato a uno specifico punto della planimetria. Nel prototipo attuale i QR dei piani selezionano solo il piano; quelli dei laboratori aprono la scheda del laboratorio. Nessuno di questi QR calibra già il GPS. Un codice non migliora la precisione satellitare; per una posizione interna affidabile, i QR collocati presso i laboratori o le tappe sono un’alternativa diretta alla stima GPS.

Le coordinate correnti del visitatore vengono usate solo in memoria per la stima e non vengono salvate né inviate. Le coordinate del punto di calibrazione sono salvate localmente sul dispositivo dello staff; l’esportazione le inserisce come dati statici del progetto. Vanno pubblicate solo dopo aver verificato punto, scala e accuratezza sul posto.
