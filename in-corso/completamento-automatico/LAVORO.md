# Completamento automatico dei sottomoduli

**Stato** Approvata dal docente il 1° dicembre 2026, integrata nei file del sito e verificata in locale. Resta il salvataggio con MagicAlbi Sync. Base Git `28728a7`, allineata al riferimento locale di `origin/main` dopo l’ultima sincronizzazione registrata alle 13:27.

## Regola approvata

- Il sottomodulo viene completato alla risposta finale se ogni quiz di autovalutazione ha tutte le risposte corrette. Ogni quiz può essere ripetuto. Se la pagina contiene più quiz, conta un tentativo perfetto per ciascuno nella stessa visita.
- Il checkpoint è separato dalla spiegazione. Il cerchio del risultato mostra la percentuale di risposte corrette del tentativo. Il riepilogo raccoglie tutte le risposte e per ogni errore mostra anche la risposta corretta con la spiegazione.
- Con almeno un errore compaiono la regola e «Riprova». Con tutte le risposte corrette compare «Lezione completata» con il collegamento «Lezione x.x» dove presente. Dopo l’ultima lezione compare la conferma da sola.
- I collegamenti generali a lezioni, indice e allenamento si trovano nel menu laterale. I riquadri separati delle fonti dopo il checkpoint sono stati rimossi. I riferimenti puntuali negli esempi e nelle presentazioni restano associati ai materiali che documentano.
- I completamenti già registrati nel profilo restano validi, anche dopo un nuovo tentativo con errori. I vecchi completamenti conservati solo nel browser restano visibili lì. Per importarli nel profilo Wi‑Fi occorre superare il quiz con tutte le risposte corrette.
- Il Wi‑Fi usa il servizio di sincronizzazione quando lo studente ha fatto accesso. Il WAN conserva i progressi nel browser, come nella versione di partenza. La regola è applicata dal sito. Il servizio Cloudflare e il database online sono fuori dalla bozza.

## File integrati

- `assets/js/app.js` applica la regola comune e aggiorna i progressi.
- `assets/js/studio.js` controlla quali completamenti locali possono essere importati nel profilo.
- `assets/css/style.css` contiene la grafica del risultato compatto.
- `modulo1/lezione-1-*.html` e `modulo2/lezione-2-*.html` contengono il checkpoint separato e 55 quesiti aggiornati.

## Collegamento con le lezioni

| Lezione | Concetti ripresi nei quiz |
| --- | --- |
| 1.1 | Livelli OSI, BSSID, topologia ad hoc, scansione passiva, insieme di celle ESS |
| 1.2 | MIMO e larghezza di canale nel Wi-Fi 4, banda del Wi-Fi 5, velocità utile, OFDMA, banda del Wi-Fi 6E |
| 1.3 | Canali 1, 6 e 11, sovrapposizione, attenuazione in spazio libero, microonde, DFS |
| 1.4 | Rilevamento delle collisioni, nodi nascosti, CTS, attesa con NAV, tempo di occupazione del canale |
| 1.5 | Sottoportanti OFDM, flussi MIMO, beamforming, fading, rapporto segnale-rumore nelle modulazioni dense |
| 1.6 | Perdite dei cavi, potenza ricevuta, margine, cifratura, passaggio da WEP a WPA3 |
| 2.1 | Modem, sorgente del clock, permesso CTS, incrocio TX/RX, conteggio dei bit 8N1 |
| 2.2 | Tratta di accesso, accesso commutato, coda, inoltro MPLS, tempo di invio |
| 2.3 | FTTC, attenuazione del doppino, splitter passivo, FTTH, capacità condivisa |
| 2.4 | Controllo FCS, bit stuffing, ordine delle fasi PPP, autenticazione, quota utile |
| 2.5 | Consegna Ethernet nella stessa rete, ARP, prefisso più lungo, rete /26, assenza di una rotta |

## Controlli

- Chrome sul PC, sotto il percorso `/Sito-Tele-e-Sistemi/`. In tutti gli 11 sottomoduli sono stati provati errore singolo, nuovo tentativo, risposte tutte corrette, aggiornamento dello stato e riapertura. Controllati anche l’indice di ciascun modulo, l’uso della tastiera su una risposta e il punteggio della verifica Wi‑Fi.
- I 55 quesiti hanno quattro opzioni, una sola risposta corretta e una spiegazione. Verificati con Node i risultati numerici e il calcolo del prefisso /26. Le presentazioni sono identiche a quelle di partenza.
- Per tutti gli 11 quiz sono stati verificati il cerchio all’80% dopo quattro risposte corrette, il cerchio al 100% dopo cinque e il riepilogo con la spiegazione della risposta corretta. Provata anche la resa a 390 pixel.
- Verificati la sola azione «Riprova» dopo un errore, i numeri e i percorsi delle lezioni successive dopo un tentativo perfetto e la conferma senza pulsante a fine modulo. L’anteprima del quiz 2.1 è navigabile sul PC da `http://127.0.0.1:17841/`.
- Una pagina di prova con due quiz si completa quando entrambi sono superati.
- Con un servizio e un profilo di prova, verificati il mantenimento del completamento precedente, il salvataggio dei tentativi, il recupero del nuovo completamento e l’importazione dei soli completamenti locali idonei.
- `_config.yml` esclude `in-corso` dal sito degli studenti. I file destinati alla pubblicazione sono separati dalla bozza. Il database reale e il sito online non sono stati usati per il collaudo.
- Dopo l’integrazione, i 14 file del sito sono stati confrontati con la bozza approvata e risultano identici. Ripetuti dai file definitivi il collaudo degli 11 quiz, le prove con profilo fittizio, il controllo dei quiz di verifica e dei calcoli, l’apertura delle presentazioni e la generazione della stampa della verifica Wi-Fi. La banca degli esercizi numerici Wi-Fi, già approvata in un altro lavoro, è stata preservata.

## Prossimo passo

Il docente può usare **Salva su GitHub** in MagicAlbi Sync per aggiornare il sito online. Dopo il salvataggio resta da verificare un tentativo con un errore e uno con tutte le risposte corrette sul sito pubblicato. L’esempio con un errore si apre con `?esempio=risultato#checkpoint` nella lezione 2.1 dell’anteprima locale.
