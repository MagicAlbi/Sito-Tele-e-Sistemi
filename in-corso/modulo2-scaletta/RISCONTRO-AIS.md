# Traccia AIS · Che cosa prepara il Modulo 2

Il riquadro appartiene all’ordinaria 2025 di Telecomunicazioni. Alla fine del Modulo 2 gli studenti devono saper **leggere la tabella e distinguere i dati utili dallo spazio totale occupato**. La scaletta approvata dà già questo obiettivo alla 2.4 e introduce il confronto tra traffico e capacità nella 2.2. Propongo di rendere esplicito il collegamento usando proprio il riquadro della traccia come breve esercizio di trasferimento nella 2.4. [Ordinaria 2025, parte I C](https://simonezanella.it/wp-content/uploads/2020/10/A045_ORD25.pdf#page=2).

## In 2.4 · Leggere il riquadro

| Termine della traccia | Spiegazione per gli studenti |
|---|---|
| **AIS** · Sistema di identificazione automatica | Le imbarcazioni lo usano per comunicare via radio informazioni come identità, posizione e velocità. È il contesto dell’esercizio. |
| **Slot** | Un intervallo di tempo in cui può avvenire una trasmissione. Si legge la durata fornita dalla traccia. |
| **HDLC** | Il protocollo richiamato dalla traccia per il formato della trama. Qui serve riconoscere i segnali che segnano inizio e fine e distinguere i dati dal controllo degli errori. |
| **Payload** | I dati utili del messaggio. Nel riquadro ci sono 168 bit di payload. |
| **Flag** | Sequenza che segna l’inizio o la fine della trama. |
| **CRC** | Controllo a ridondanza ciclica. Chi riceve lo usa per accorgersi se durante il viaggio alcuni bit si sono alterati. |
| **Ramp-up, preambolo, buffer** | Il trasmettitore avvia il segnale, il ricevitore si sincronizza e alla fine c’è un margine di tempo. Lo schema li conta nello spazio dello slot. |

**Esercizio breve.** Quanti bit occupa complessivamente lo slot? Quanti sono dati utili? Quanti posti restano fuori dal payload?

**Riscontro.** I sette valori della tabella sommano a **256 bit**. I dati utili sono **168 bit**. Gli altri campi e il margine occupano **88 bit** nello schema. Se si chiede la percentuale utile, è **65,625%**, circa **65,6%**. [Struttura dello slot AIS, ITU-R M.1371-6, tabella 12](https://www.itu.int/dms_pubrec/itu-r/rec/m/R-REC-M.1371-6-202602-I%21%21PDF-E.pdf#page=28).

## In 2.2 e nel Modulo 3 · Valutare la saturazione

Nella 2.2 lo studente confronta i messaggi in arrivo con quelli che il collegamento può smaltire nello stesso tempo. Nel Modulo 3 applica il metodo alla radio AIS: conta gli slot richiesti dai messaggi delle imbarcazioni, tiene conto di quanto spesso li inviano e confronta la domanda con gli slot disponibili sui canali. Qui entrano **TDMA**, la condivisione a turni, e le modalità **CS-TDMA** e **SO-TDMA** della traccia.

Per leggere il riquadro basta riconoscere **GMSK** come il tipo di modulazione indicato. Lo studio della modulazione viene ripreso nel Modulo 3. **9,6 kbit/s** indica quanti bit passano in un secondo, mentre **25 o 12,5 kHz** indica la larghezza del canale radio. Per l’esercizio sulla tabella si usano le lunghezze e la durata date nella traccia.

Il docente conferma che AM e FM vanno introdotte da zero in un blocco dedicato da collocare fuori dal passaggio fra i Moduli 2 e 3. La collocazione è da decidere con il docente. Nella 3.5 si può presentare GMSK come esempio di modulazione digitale usata nell’AIS, spiegando l’idea necessaria al momento. Per la traccia basta collegarla alla trasmissione dei bit sul canale radio. [ITU-R M.1371-6, sezione A2-2.3](https://www.itu.int/epublications/fr/publication/recommendation-itu-r-m-1371-6-02-2026-technical-characteristics-for-vhf-automatic-identification-system-using-time-division-multiple-access-in-the-maritime-mobile-se/en).
