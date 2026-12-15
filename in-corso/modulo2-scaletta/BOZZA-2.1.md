# 2.1 · Come arriva una misura da una sede all’altra?

## Una misura deve arrivare in ufficio

Nel magazzino di un consorzio c’è un sensore che misura per esempio **18 °C**. Il computer della sede centrale deve poter leggere quel valore. Le due sedi sono lontane e ciascuna ha una propria rete locale. Come passa la misura da una rete all’altra?

Il dato raggiunge il **router** del magazzino. Il router decide dove inoltrarlo. Nel collegamento del nostro esempio lo consegna a un **modem**, che prepara un segnale adatto alla linea tra le sedi. Dall’altra parte, un secondo modem ricava i dati dal segnale e li passa al router della sede. Da lì il dato può raggiungere il computer dell’ufficio.

```text
MAGAZZINO                                               SEDE CENTRALE
Sensore → Router → Modem ═══ linea tra le sedi ═══ Modem → Router → PC
           DTE      DCE                           DCE      DTE
```

## Due ruoli sullo stesso collegamento

Guarda la coppia **router–modem**. Chi consegna o riceve i dati? Chi si occupa del segnale sulla linea?

| Sigla | Qui è… | Che cosa fa |
|---|---|---|
| **DTE** · Apparato terminale dei dati | Il router | Invia o riceve i dati sul collegamento con il modem. |
| **DCE** · Apparato di terminazione del circuito dati | Il modem | Adatta i dati al segnale della linea in partenza e li ricava dal segnale in arrivo. |

Il sensore misura la temperatura. Nello schema, le sigle DTE e DCE descrivono i ruoli **sul collegamento tra router e modem**. Per riconoscerli, individua prima il tratto di collegamento di cui stai parlando.

La rete del magazzino e quella dell’ufficio sono due **LAN**, cioè due reti locali. Il collegamento tra le sedi fa parte della **WAN**, la rete geografica che permette alle due reti locali di comunicare.

## Prova tu

Ora dall’ufficio parte una richiesta verso il magazzino. Indica il percorso e assegna i ruoli DTE e DCE alla coppia di apparati dell’ufficio.

<details>
<summary>Mostra soluzione</summary>

La richiesta parte dal computer dell’ufficio, passa al router e poi al modem. Il router è il DTE della coppia e il modem è il DCE. Il modem dell’ufficio invia il segnale sulla linea. Dall’altra parte, il modem del magazzino ricava i dati e li consegna al proprio router.

</details>

## Seguiamo ancora quei 18 °C

Immagina che il programma del magazzino debba avvisare quello dell’ufficio. In questo esempio lo fa con un messaggio che contiene il nome del sensore e la misura **18 °C**. Per farlo arrivare, ogni parte della rete ha un compito.

1. **Applicazione.** Il programma del magazzino prepara il messaggio. All’arrivo, il programma dell’ufficio legge il valore e lo mostra come temperatura.
2. **Trasporto.** I due programmi usano TCP. Se una parte del messaggio va persa, TCP permette di ritrasmetterla e consegna i dati al programma ricevente nell’ordine corretto.
3. **Internet.** IP indica l’indirizzo del computer di destinazione. I router leggono quell’indirizzo e decidono a chi passare il pacchetto per avvicinarlo alla meta.
4. **Accesso alla rete.** Su ogni tratto, il pacchetto viaggia dentro una **trama**, un blocco di dati preparato per quel collegamento. Sul tratto tra le sedi, il modem adatta i bit al segnale che può viaggiare sulla linea. All’arrivo il modem ricava i bit dal segnale.

Per inoltrare il pacchetto, il router consulta l’indirizzo IP. A leggere il valore **18 °C** e a capire che indica una temperatura è il programma dell’ufficio.

## Gli stessi compiti nei due modelli

**ISO/OSI** è un modello di riferimento che descrive la comunicazione in **sette livelli**. **TCP/IP** è l’insieme di protocolli usato nelle reti Internet. Qui lo rappresentiamo in **quattro livelli**. La tabella mostra come le funzioni del nostro esempio si possono accostare nei due modelli.

| ISO/OSI, dall’alto al basso | TCP/IP | Nel viaggio dei 18 °C |
|---|---|---|
| 7 Applicazione, 6 Presentazione, 5 Sessione | Applicazione | Il programma prepara e legge la misura. Si accorda sul formato e gestisce lo scambio con l’altro programma. |
| 4 Trasporto | Trasporto | Nell’esempio TCP consegna i dati in ordine e permette di recuperare quelli persi. |
| 3 Rete | Internet | IP indica la destinazione e i router scelgono dove inoltrare il pacchetto. |
| 2 Collegamento dati, 1 Fisico | Accesso alla rete | La trama serve a far viaggiare il pacchetto sul tratto. Il livello fisico porta i bit come segnale sul mezzo. |

Quando il messaggio parte, ogni livello aggiunge le informazioni che gli servono. Al destinatario queste informazioni vengono lette ai livelli corrispondenti e il messaggio arriva al programma. Per esempio, l’indirizzo IP serve ai router lungo il percorso. Il valore della temperatura serve al programma che lo mostra.

## Prova d’esame · Confronta i due modelli

Usa l’esempio dei **18 °C** per descrivere ISO/OSI e confrontarlo con TCP/IP. In poche righe spiega dove collocheresti il programma dell’ufficio, la scelta della direzione da parte del router e il segnale sulla linea.

<details>
<summary>Mostra soluzione</summary>

ISO/OSI è un modello di riferimento a sette livelli. TCP/IP è la suite di protocolli di Internet e qui la descriviamo con quattro livelli. Il programma che mostra i 18 °C lavora al livello Applicazione. TCP, al livello Trasporto, consegna i dati in ordine. Il router usa l’indirizzo IP, al livello Rete di ISO/OSI e Internet di TCP/IP. Il segnale che porta i bit appartiene al livello Fisico di ISO/OSI, compreso nell’Accesso alla rete quando descriviamo TCP/IP in quattro livelli.

</details>

## Da ricordare

- Il **DTE** scambia i dati con il **DCE**. Il DCE adatta i dati al segnale che può viaggiare sulla linea.
- **ISO/OSI** descrive sette livelli. La suite **TCP/IP** si può descrivere in quattro, raggruppando alcune funzioni.
- Nel nostro esempio il programma interpreta la misura, TCP cura la consegna, IP permette ai router di inoltrare i pacchetti e il collegamento porta il segnale da un apparato al successivo.

## Nota per la revisione del docente

Il testo della lezione è approvato. Il confronto tra i modelli usa la rappresentazione a quattro livelli di TCP/IP e una corrispondenza orientativa con ISO/OSI. L’esercizio riprende la richiesta del quesito 2 dell’ordinaria 2025, applicandola alla misura usata nella lezione. [Traccia ordinaria 2025](https://simonezanella.it/wp-content/uploads/2020/10/A045_ORD25.pdf#page=3) · [IETF, livelli della suite Internet](https://datatracker.ietf.org/doc/html/rfc1122#section-1.1.3) · [Cisco, interfacce seriali](https://www.cisco.com/c/en/us/td/docs/routers/access/interfaces/nm/hardware/installation/guide/ConntSer.html).
