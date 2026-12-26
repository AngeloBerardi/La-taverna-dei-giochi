package app.web.latavernadeigiochi.volo;

import java.io.BufferedInputStream;
import java.io.BufferedOutputStream;
import java.io.ByteArrayOutputStream;
import java.io.DataInputStream;
import java.io.EOFException;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.InetSocketAddress;
import java.net.ServerSocket;
import java.net.Socket;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.ArrayList;
import java.util.Base64;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.TreeMap;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.LinkedBlockingQueue;
import java.util.concurrent.TimeUnit;
import java.util.zip.GZIPOutputStream;

/**
 * Il server della Taverna in volo: serve il sito e tiene le stanze in memoria (un piccolo Realtime Database).
 * Solo Java standard, niente Android: così si prova anche sul PC (tools/volo/).
 *
 * Messaggi WebSocket: testo, campi separati da "a capo" (i valori sono JSON, dove un "a capo" vero non può comparire).
 * Dal telefono: s/id/percorso/valore scrive; r/id/percorso cancella (anche tutto ciò che sta sotto);
 *   c/id/percorso/versione/valore scrive solo se la versione è ancora quella (0 = non esiste);
 *   d/id/percorso cancella quel percorso quando il telefono si scollega; x/id/percorso annulla; p risponde al ping.
 * Dal server: D/ora inizio della copia completa, T/percorso/versione/valore un dato (valore vuoto = cancellato), E fine della copia,
 *   k/id fatto, n/id versione cambiata, p ping.
 * Se il WebSocket non passa, gli stessi messaggi viaggiano in HTTP: GET /volo/ascolta?c=ID (risposta quando c'è qualcosa) e
 * POST /volo/manda?c=ID, più messaggi separati dal carattere 0x1E.
 */
public final class ServerVolo {
    public interface Risorse {
        InputStream apri(String percorso) throws IOException;
    }

    public interface Info {
        String json();
    }

    private static final int MAX_MSG = 8 * 1024 * 1024;
    private static final class Dato {
        final String v;
        final long n;
        Dato(String v, long n) { this.v = v; this.n = n; }
    }
    private static final class File1 {
        final byte[] b;
        final boolean gz;
        File1(byte[] b, boolean gz) { this.b = b; this.gz = gz; }
    }

    private final Risorse risorse;
    private final Info info;
    private final File salva;
    private final Object blocco = new Object();
    private final TreeMap<String, Dato> dati = new TreeMap<>();
    private final Set<Cliente> clienti = new HashSet<>();
    private final Map<String, Cliente> richieste = new ConcurrentHashMap<>(); // telefoni collegati in HTTP invece che in WebSocket
    private final LinkedHashMap<String, String> esiti = new LinkedHashMap<String, String>() {
        @Override protected boolean removeEldestEntry(Map.Entry<String, String> e) { return size() > 3000; }
    };
    private final Map<String, Long> visite = new ConcurrentHashMap<>(); // indirizzi che hanno raggiunto il server
    private final Map<String, File1> pronti = new ConcurrentHashMap<>();
    private long versione = System.currentTimeMillis();
    private volatile boolean sporco;
    private volatile boolean vivo = true;
    private ServerSocket ss;

    public ServerVolo(Risorse risorse, Info info, File salva) {
        this.risorse = risorse;
        this.info = info;
        this.salva = salva;
    }

    /** Apre la prima porta libera da quella data in su e restituisce quella usata. */
    public int avvia(int porta) throws IOException {
        carica();
        IOException ultimo = null;
        for (int p = porta; p < porta + 10 && ss == null; p++) {
            ServerSocket s = new ServerSocket();
            try {
                s.setReuseAddress(true);
                s.bind(new InetSocketAddress(p), 64);
                ss = s;
            } catch (IOException e) {
                ultimo = e;
                s.close();
            }
        }
        if (ss == null) throw ultimo;
        filo("taverna-accetta", this::accetta);
        filo("taverna-battito", this::battito);
        return ss.getLocalPort();
    }

    public int collegati() {
        synchronized (blocco) { return clienti.size(); }
    }

    /** Quanti altri telefoni hanno raggiunto questo server negli ultimi 5 minuti, anche solo per provare ad aprire la pagina. */
    public int visite() {
        int n = 0;
        for (long t : visite.values()) if (System.currentTimeMillis() - t < 300000) n++;
        return n;
    }

    public void ferma() {
        vivo = false;
        try { if (ss != null) ss.close(); } catch (IOException e) { /* già chiuso */ }
        List<Cliente> l;
        synchronized (blocco) { l = new ArrayList<>(clienti); }
        for (Cliente c : l) c.chiudi();
        scrivi();
    }

    private static void filo(String nome, Runnable r) {
        Thread t = new Thread(r, nome);
        t.setDaemon(true);
        t.start();
    }

    private void accetta() {
        while (vivo) {
            try {
                Socket s = ss.accept();
                filo("taverna-telefono", () -> servi(s));
            } catch (IOException e) {
                if (!vivo) return;
                try { Thread.sleep(200); } catch (InterruptedException x) { return; }
            }
        }
    }

    // ogni secondo salva se serve; ogni 8 s un ping (chi non risponde per 25 s viene staccato dal timeout di lettura)
    private void battito() {
        for (int k = 0; vivo; k++) {
            try { Thread.sleep(1000); } catch (InterruptedException e) { return; }
            if (sporco) scrivi();
            if (k % 8 == 0) synchronized (blocco) { for (Cliente c : clienti) c.manda("p"); }
            for (Map.Entry<String, Cliente> e : richieste.entrySet())
                if (System.currentTimeMillis() - e.getValue().visto > 20000) { richieste.remove(e.getKey()); congeda(e.getValue()); }
        }
    }

    /* ---- stanze ---- */

    // presenza e posizioni valgono solo finché il telefono è collegato: non si salvano
    private static boolean daSalvare(String p) {
        String[] a = p.split("/");
        return !(a.length > 2 && (a[2].equals("p") || a[2].equals("pos")));
    }

    private void carica() {
        if (salva == null || !salva.exists()) return;
        try (InputStream in = new FileInputStream(salva)) {
            String[] r = new String(tutto(in), StandardCharsets.UTF_8).split("\n");
            for (int i = 0; i + 1 < r.length; i += 2) dati.put(r[i], new Dato(r[i + 1], ++versione));
        } catch (IOException e) { /* si riparte da vuoto */ }
    }

    private void scrivi() {
        if (salva == null) return;
        sporco = false;
        StringBuilder b = new StringBuilder();
        synchronized (blocco) {
            for (Map.Entry<String, Dato> e : dati.entrySet())
                if (daSalvare(e.getKey())) b.append(e.getKey()).append('\n').append(e.getValue().v).append('\n');
        }
        File t = new File(salva.getPath() + ".tmp");
        try (OutputStream o = new FileOutputStream(t)) {
            o.write(b.toString().getBytes(StandardCharsets.UTF_8));
        } catch (IOException e) { return; }
        if (!t.renameTo(salva)) t.delete();
    }

    private void metti(String p, String v) {
        long n = ++versione;
        if (v == null) dati.remove(p); else dati.put(p, new Dato(v, n));
        byte[] f = telaio("T\n" + p + "\n" + n + "\n" + (v == null ? "" : v));
        for (Cliente c : clienti) c.accoda(f);
        if (daSalvare(p)) sporco = true;
    }

    private void togli(String p) {
        List<String> via = new ArrayList<>();
        if (dati.containsKey(p)) via.add(p);
        String pre = p + "/";
        for (String k : dati.tailMap(pre, true).keySet()) {
            if (!k.startsWith(pre)) break;
            via.add(k);
        }
        for (String k : via) metti(k, null);
    }

    // copia completa e iscrizione insieme: nessuna modifica si perde in mezzo
    private void iscrivi(Cliente c) {
        synchronized (blocco) {
            c.manda("D\n" + System.currentTimeMillis());
            for (Map.Entry<String, Dato> e : dati.entrySet()) c.manda("T\n" + e.getKey() + "\n" + e.getValue().n + "\n" + e.getValue().v);
            c.manda("E");
            clienti.add(c);
        }
    }

    private void congeda(Cliente c) {
        synchronized (blocco) {
            if (clienti.remove(c)) for (String p : c.addio) togli(p);
        }
        c.chiudi();
    }

    private void messaggio(Cliente c, String m) {
        if (m.equals("p")) return;
        String[] a = m.split("\n", 5);
        if (a.length < 3) return;
        String op = a[0], id = a[1], p = a[2];
        synchronized (blocco) {
            if (op.equals("d")) { c.addio.add(p); return; }
            if (op.equals("x")) { c.addio.remove(p); return; }
            String gia = esiti.get(id); // ripetuto dopo una riconnessione: si risponde come la prima volta
            if (gia == null) {
                gia = "k";
                if (op.equals("s") && a.length >= 4) metti(p, a[3]);
                else if (op.equals("r")) togli(p);
                else if (op.equals("c") && a.length == 5) {
                    Dato d = dati.get(p);
                    if ((d == null ? 0 : d.n) == Long.parseLong(a[3])) metti(p, a[4]); else gia = "n";
                } else return;
                esiti.put(id, gia);
            }
            c.manda(gia + "\n" + id);
        }
    }

    /* ---- HTTP ---- */

    private void servi(Socket s) {
        try {
            s.setTcpNoDelay(true);
            s.setSoTimeout(25000);
            BufferedInputStream in = new BufferedInputStream(s.getInputStream(), 16384);
            OutputStream out = new BufferedOutputStream(s.getOutputStream(), 32768);
            if (!s.getInetAddress().isLoopbackAddress()) visite.put(s.getInetAddress().getHostAddress(), System.currentTimeMillis());
            // Safari e Chrome provano prima in https: senza una chiusura immediata resterebbero appesi ad aspettare una risposta
            in.mark(1);
            if (in.read() == 0x16) return;
            in.reset();
            while (vivo) {
                String riga = riga(in);
                if (riga == null) return;
                if (riga.isEmpty()) continue;
                Map<String, String> h = new TreeMap<>(String.CASE_INSENSITIVE_ORDER);
                for (String l; (l = riga(in)) != null && !l.isEmpty(); ) {
                    int i = l.indexOf(':');
                    if (i > 0) h.put(l.substring(0, i).trim(), l.substring(i + 1).trim());
                }
                String[] r = riga.split(" ");
                if (r.length < 2) return;
                String perc = r[1];
                int q = perc.indexOf('?');
                if (q >= 0) perc = perc.substring(0, q);
                String chiave = h.get("Sec-WebSocket-Key");
                if (perc.equals("/ws") && chiave != null) {
                    ws(s, in, out, chiave);
                    return;
                }
                if (perc.equals("/volo/ascolta") || perc.equals("/volo/manda")) {
                    if (!http(in, out, perc.endsWith("manda"), r[1].substring(q + 1), h.get("Content-Length"))) return;
                    continue;
                }
                boolean testa = r[0].equals("HEAD");
                if (!testa && !r[0].equals("GET")) { rispondi(out, 405, "text/plain", new byte[0], false, false, false); return; }
                boolean gz = String.valueOf(h.get("Accept-Encoding")).contains("gzip");
                if (perc.equals("/volo/info")) rispondi(out, 200, "application/json", info.json().getBytes(StandardCharsets.UTF_8), false, testa, false);
                else risorsa(out, perc, gz, testa);
                if ("close".equalsIgnoreCase(h.get("Connection"))) return;
            }
        } catch (Exception e) {
            // telefono sparito o richiesta incompleta: si chiude e basta
        } finally {
            try { s.close(); } catch (IOException e) { /* già chiuso */ }
        }
    }

    private boolean http(InputStream in, OutputStream out, boolean manda, String domanda, String lungo) throws Exception {
        String id = domanda.replaceFirst("^c=([^&]*).*$", "$1");
        Cliente c = richieste.get(id);
        byte[] corpo = new byte[0];
        if (manda) {
            int n = lungo == null ? 0 : Integer.parseInt(lungo);
            if (n < 0 || n > MAX_MSG) return false;
            corpo = new byte[n];
            new DataInputStream(in).readFully(corpo);
        } else if (c == null && domanda.endsWith("&n=1")) {
            c = new Cliente(null, null);
            iscrivi(c);
            richieste.put(id, c);
        }
        if (c == null || c.chiuso) { // sessione scaduta: il telefono ne apre una nuova e riceve di nuovo tutto
            rispondi(out, 410, "text/plain", new byte[0], false, false, false);
            return true;
        }
        c.visto = System.currentTimeMillis();
        if (manda) for (String m : new String(corpo, StandardCharsets.UTF_8).split("\u001e")) messaggio(c, m);
        rispondi(out, 200, "text/plain; charset=utf-8", manda ? new byte[0] : c.raccogli(), false, false, false);
        c.visto = System.currentTimeMillis();
        return true;
    }

    private void risorsa(OutputStream out, String perc, boolean gz, boolean testa) throws IOException {
        if (perc.equals("/")) perc = "/index.html";
        String nome = perc.substring(1);
        // il service worker non serve: il sito arriva sempre da questo telefono
        if (nome.contains("..") || nome.contains("\\") || nome.contains("%") || nome.equals("sw.js")) {
            rispondi(out, 404, "text/plain", new byte[0], false, testa, false);
            return;
        }
        boolean testo = nome.endsWith(".html") || nome.endsWith(".js") || nome.endsWith(".css") || nome.endsWith(".json") || nome.endsWith(".svg");
        File1 f = pronti.get(nome + (gz && testo ? ".gz" : ""));
        if (f == null) {
            byte[] b;
            try (InputStream in = risorse.apri(nome)) {
                b = tutto(in);
            } catch (IOException e) {
                rispondi(out, 404, "text/plain", new byte[0], false, testa, false);
                return;
            }
            // la pagina sa di essere «in volo» da questo segno (src/js/app/24v-volo.js)
            if (nome.equals("index.html"))
                b = new String(b, StandardCharsets.UTF_8).replaceFirst("<body>", "<body><script>window.VOLO_SRV=1</script>").getBytes(StandardCharsets.UTF_8);
            if (gz && testo) {
                ByteArrayOutputStream o = new ByteArrayOutputStream(b.length / 3);
                try (GZIPOutputStream g = new GZIPOutputStream(o)) { g.write(b); }
                f = new File1(o.toByteArray(), true);
            } else f = new File1(b, false);
            if (testo) pronti.put(nome + (f.gz ? ".gz" : ""), f); // le immagini si rileggono: niente memoria sprecata
        }
        rispondi(out, 200, tipo(nome), f.b, f.gz, testa, !nome.equals("index.html"));
    }

    private static void rispondi(OutputStream out, int cod, String tipo, byte[] b, boolean gz, boolean testa, boolean cache) throws IOException {
        String t = "HTTP/1.1 " + cod + (cod == 200 ? " OK" : cod == 404 ? " Not Found" : " Error") + "\r\nContent-Type: " + tipo
            + "\r\nContent-Length: " + b.length + (gz ? "\r\nContent-Encoding: gzip" : "")
            + "\r\nCache-Control: " + (cache ? "public, max-age=604800" : "no-store") + "\r\nConnection: keep-alive\r\n\r\n";
        out.write(t.getBytes(StandardCharsets.ISO_8859_1));
        if (!testa) out.write(b);
        out.flush();
    }

    private static String tipo(String n) {
        String e = n.substring(n.lastIndexOf('.') + 1).toLowerCase(Locale.ROOT);
        switch (e) {
            case "html": return "text/html; charset=utf-8";
            case "js": return "text/javascript; charset=utf-8";
            case "css": return "text/css; charset=utf-8";
            case "json": return "application/json";
            case "webmanifest": return "application/manifest+json";
            case "svg": return "image/svg+xml";
            case "webp": return "image/webp";
            case "png": return "image/png";
            case "jpg": return "image/jpeg";
            case "woff2": return "font/woff2";
            case "glb": return "model/gltf-binary";
            default: return "application/octet-stream";
        }
    }

    private static String riga(InputStream in) throws IOException {
        StringBuilder b = new StringBuilder();
        for (int c; (c = in.read()) >= 0; ) {
            if (c == '\n') return b.toString();
            if (c != '\r') b.append((char) c);
            if (b.length() > 16384) throw new IOException("riga troppo lunga");
        }
        return b.length() > 0 ? b.toString() : null;
    }

    private static byte[] tutto(InputStream in) throws IOException {
        ByteArrayOutputStream o = new ByteArrayOutputStream(65536);
        byte[] b = new byte[65536];
        for (int n; (n = in.read(b)) > 0; ) o.write(b, 0, n);
        return o.toByteArray();
    }

    /* ---- WebSocket ---- */

    private void ws(Socket s, InputStream in, OutputStream out, String chiave) throws Exception {
        byte[] sha = MessageDigest.getInstance("SHA-1").digest((chiave + "258EAFA5-E914-47DA-95CA-C5AB0DC85B11").getBytes(StandardCharsets.ISO_8859_1));
        out.write(("HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: "
            + Base64.getEncoder().encodeToString(sha) + "\r\n\r\n").getBytes(StandardCharsets.ISO_8859_1));
        out.flush();
        Cliente c = new Cliente(s, out);
        iscrivi(c);
        filo("taverna-invia", c::invia);
        try {
            leggi(c, new DataInputStream(in));
        } finally {
            congeda(c);
        }
    }

    private void leggi(Cliente c, DataInputStream in) throws IOException {
        ByteArrayOutputStream pezzi = new ByteArrayOutputStream();
        while (vivo) {
            int a = in.read();
            if (a < 0) throw new EOFException();
            int b = in.readUnsignedByte(), op = a & 15;
            long n = b & 127;
            if (n == 126) n = in.readUnsignedShort(); else if (n == 127) n = in.readLong();
            if ((b & 128) == 0 || n < 0 || n + pezzi.size() > MAX_MSG) throw new IOException("messaggio non valido");
            byte[] k = new byte[4];
            in.readFully(k);
            byte[] d = new byte[(int) n];
            in.readFully(d);
            for (int i = 0; i < d.length; i++) d[i] ^= k[i & 3];
            if (op == 8) return;
            if (op == 9) { c.accoda(telaio(10, d)); continue; }
            if (op == 10) continue;
            pezzi.write(d);
            if ((a & 128) != 0) {
                String m = new String(pezzi.toByteArray(), StandardCharsets.UTF_8);
                pezzi.reset();
                messaggio(c, m);
            }
        }
    }

    private static byte[] telaio(String t) { return telaio(1, t.getBytes(StandardCharsets.UTF_8)); }

    private static byte[] telaio(int op, byte[] d) {
        int n = d.length, h = n < 126 ? 2 : n < 65536 ? 4 : 10;
        byte[] f = new byte[h + n];
        f[0] = (byte) (128 | op);
        if (h == 2) f[1] = (byte) n;
        else if (h == 4) { f[1] = 126; f[2] = (byte) (n >> 8); f[3] = (byte) n; }
        else { f[1] = 127; for (int i = 0; i < 8; i++) f[9 - i] = (byte) ((long) n >> (8 * i)); }
        System.arraycopy(d, 0, f, h, n);
        return f;
    }

    private static final class Cliente {
        private static final byte[] FINE = new byte[0];
        final Set<String> addio = new HashSet<>();
        volatile long visto = System.currentTimeMillis();
        volatile boolean chiuso;
        private final Socket s;
        private final OutputStream out;
        private final LinkedBlockingQueue<byte[]> coda = new LinkedBlockingQueue<>();

        Cliente(Socket s, OutputStream out) { this.s = s; this.out = out; }
        void manda(String t) { accoda(telaio(t)); }
        void accoda(byte[] f) {
            if (coda.size() > 20000) chiudi(); else coda.add(f);
        }
        void invia() {
            try {
                for (byte[] f; (f = coda.take()) != FINE; ) {
                    out.write(f);
                    if (coda.isEmpty()) out.flush();
                }
            } catch (Exception e) { /* telefono sparito */ }
            chiudi();
        }
        // per chi è collegato in HTTP: aspetta il primo messaggio (al più 9 s) e restituisce tutto ciò che c'è
        byte[] raccogli() throws InterruptedException {
            ByteArrayOutputStream o = new ByteArrayOutputStream();
            for (byte[] f = coda.poll(9, TimeUnit.SECONDS); f != null && f != FINE; f = o.size() > 1 << 20 ? null : coda.poll()) {
                int h = (f[1] & 127) < 126 ? 2 : (f[1] & 127) == 126 ? 4 : 10;
                if (o.size() > 0) o.write(0x1e);
                o.write(f, h, f.length - h);
            }
            return o.toByteArray();
        }
        void chiudi() {
            chiuso = true;
            coda.offer(FINE);
            if (s == null) return;
            try { s.close(); } catch (IOException e) { /* già chiuso */ }
        }
    }
}
