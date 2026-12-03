# Sigle nei quiz di allenamento

**Stato · 3 dicembre 2026.** Versione approvata dal docente e integrata nei file del sito. Pubblicazione da eseguire con MagicAlbi Sync.

## Anteprime

- [Modulo 1 · Wireless LAN](modulo1.html)
- [Modulo 2 · Reti WAN](modulo2.html)

Apri «Sigle usate nel quiz». Ogni sigla sta su una riga, con la sigla in caratteri piccoli a sinistra e la spiegazione allineata a destra. Le piccole etichette sono arrotondate e della stessa larghezza. I quattro gruppi riprendono la sfumatura dei riquadri del formulario. Il bordo superiore è sottile e sfuma nel bordo del riquadro. Tra i riquadri ci sono circa 23 pixel di spazio verticale alla dimensione di testo predefinita. I titoli si inseriscono nel bordo superiore e riprendono il colore del riquadro in una tonalità più tenue.

## Base e file

Base Git: `462574c`. Le anteprime riprendono `modulo1/allenamento.html` e `modulo2/allenamento.html`. Le regole approvate e riutilizzabili sono in `assets/css/quiz-allenamento.css`. Le anteprime caricano gli stessi dati e lo stesso codice dei quiz originali.

Il Modulo 2 contiene già lo stesso elenco Wi-Fi del Modulo 1. Le voci con più sigle sono state distribuite su righe individuali.

## Controlli

- I titoli dei gruppi e le definizioni coincidono con gli originali salvo la formulazione necessaria per separare GHz, MHz e le tre generazioni WPA e per allineare dBm. Fuori dal riquadro, le copie aggiungono soltanto i collegamenti necessari all’anteprima.
- Nei file definitivi, in Chrome a 1280, 620 e 360 px, ogni quiz mostra 30 voci su 30 righe, con sigle più piccole delle spiegazioni e colonne allineate. Il contrasto minimo tra testo e sfondo è 5,69:1 nei due temi. Verificati il bordo superiore e la sfumatura dei quattro riquadri, le sigle intere su una riga, apertura con la barra spaziatrice, chiusura con clic, assenza di testo tagliato nelle righe, caricamento delle dieci domande e consegna con correzione. La resa sulla LIM della classe resta da verificare.
- `_config.yml` esclude `in-corso/` dal sito degli studenti.

## Prossimo passo

I riquadri approvati sono nelle rispettive pagine e lo stile comune è in `assets/css/quiz-allenamento.css`. Nei futuri quiz usare la stessa struttura. Usare il colore azzurro predefinito o indicare il colore con data-color="green", data-color="violet" o data-color="amber". In ogni riga usare training-terms-label per la sigla e uno span per la spiegazione. Il foglio di stile comune applicherà la grafica senza aggiungere regole per ciascuna pagina.

Il docente può usare **Salva su GitHub** per aggiornare il sito. Le bozze in in-corso sono escluse dal sito degli studenti e, se incluse nel salvataggio, sono consultabili nel repository pubblico.
