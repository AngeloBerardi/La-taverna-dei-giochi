# Taverna in volo (senza internet)

Un'app Android (`android-volo/`, pacchetto `app.web.latavernadeigiochi.volo`) contiene tutto il sito e fa da server: il telefono che ospita crea una rete wifi sua, gli altri (Android, iPhone, PC) si collegano e giocano dal browser senza installare nulla.

## Pezzi
- `android-volo/…/ServerVolo.java`: server HTTP + WebSocket in Java puro (niente Android, si prova sul PC). Serve `dist/` dagli asset e tiene le stanze in memoria come un piccolo Realtime Database; le salva in `stanze.txt`, così una partita sopravvive al riavvio dell'app. Il protocollo è descritto in testa al file.
- `Servizio.java`: servizio in primo piano (server vivo a schermo spento) e rete. Prova la LocalOnlyHotspot e poi il Wi-Fi Direct (nome e password fissi), con limiti di tempo; «Prova un’altra rete» passa dall’una all’altra. Se fallisce, tra parentesi quadre c'è il motivo: A = LocalOnlyHotspot, B = Wi-Fi Direct, con il codice di Android.
- `Principale.java`: la WebView e il ponte `window.VoloApp`. «Entro da un amico» cerca la Taverna sul router del wifi a cui si è collegati e ci porta la WebView, anche con i dati mobili accesi.
- `src/js/app/24v-volo.js`: `VOLO` (scelta ospito/entro, QR, stato del collegamento) e `VSDK`, che imita l'SDK del Realtime Database usato da `RT` (24m). Stanze, voti, presenza e mosse sono quelli di sempre. Se il WebSocket non passa, gli stessi messaggi viaggiano in HTTP (`VHttp`). Si attiva solo se il server mette `window.VOLO_SRV` nella pagina: sul sito non cambia nulla.
- Il posto al tavolo è legato al nome (`VOLO.dev`): se la rete riparte con un altro indirizzo si rientra con lo stesso nome e si ritrova la mano. Due telefoni collegati con lo stesso nome diventano «Luca» e «Luca 2» (`VOLO.posto`).
- «Telefoni arrivati fin qui» conta chi ha raggiunto il server negli ultimi 5 minuti: se resta a zero il problema è il wifi, se sale è la pagina.

## Limiti
Niente Firebase: monete, classifiche, account e partite a distanza restano sul sito. In http i browser non tengono acceso lo schermo. Un iPhone può giocare ma non ospitare.

## Prove e pubblicazione
- `npm run build && python3 tools/volo/prova.py [cartella foto]`: server vero e sei telefoni in Chromium.
- `.github/workflows/volo.yml` compila, firma e pubblica l'APK nella release `volo`. Parte quando cambia `android-volo/` o `24v-volo.js`; per portare nell'app le altre novità del sito: Actions → «Taverna in volo» → Run workflow.
