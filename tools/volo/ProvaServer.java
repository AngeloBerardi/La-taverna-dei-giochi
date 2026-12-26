import app.web.latavernadeigiochi.volo.ServerVolo;
import java.io.File;
import java.io.FileInputStream;

/** Il server della Taverna in volo sul PC, per le prove: java ProvaServer <cartella dist> <porta> <file di salvataggio>. */
public class ProvaServer {
    public static void main(String[] a) throws Exception {
        int[] porta = { 0 };
        ServerVolo s = new ServerVolo(p -> new FileInputStream(new File(a[0], p)),
            () -> "{\"rete\":\"accesa\",\"ssid\":\"Taverna \\\"prova\\\"\",\"pw\":\"birra;fresca\",\"urls\":[\"http://127.0.0.1:" + porta[0] + "\"]}", new File(a[2]));
        porta[0] = s.avvia(Integer.parseInt(a[1]));
        System.out.println("porta " + porta[0]);
        Thread.sleep(Long.MAX_VALUE);
    }
}
