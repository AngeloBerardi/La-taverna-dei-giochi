package app.web.latavernadeigiochi.volo;

import android.Manifest;
import android.app.Activity;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.net.ConnectivityManager;
import android.net.LinkAddress;
import android.net.LinkProperties;
import android.net.Network;
import android.net.NetworkCapabilities;
import android.net.RouteInfo;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.provider.Settings;
import android.webkit.JavascriptInterface;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;
import java.lang.ref.WeakReference;
import java.net.HttpURLConnection;
import java.net.Inet4Address;
import java.net.URL;
import java.util.LinkedHashSet;
import java.util.Set;

/** La Taverna a tutto schermo sul telefono che ospita: una pagina web servita dal server interno (Servizio). */
public class Principale extends Activity {
    private static WeakReference<Principale> aperta = new WeakReference<>(null);
    private final Handler h = new Handler(Looper.getMainLooper());
    private WebView w;
    private String amico; // indirizzo del telefono che ospita, quando non siamo noi
    private String richiesta = Servizio.ACCENDI;

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        aperta = new WeakReference<>(this);
        Servizio.avvia(this, null);
        w = new WebView(this);
        w.setBackgroundColor(Color.parseColor("#0b1233"));
        WebSettings s = w.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setTextZoom(100);
        w.addJavascriptInterface(new Ponte(), "VoloApp");
        w.setWebChromeClient(new WebChromeClient());
        w.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                String host = String.valueOf(r.getUrl().getHost());
                return !host.equals("127.0.0.1") && !host.equals(amico); // i link verso internet qui non portano da nessuna parte
            }
            @Override public void onReceivedError(WebView v, WebResourceRequest r, WebResourceError e) {
                if (r.isForMainFrame() && amico != null) { // il telefono dell'amico non risponde più
                    Toast.makeText(Principale.this, "La Taverna del tuo amico non risponde", Toast.LENGTH_LONG).show();
                    casa();
                }
            }
            @Override public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) {
                recreate();
                return true;
            }
        });
        setContentView(w);
        carica(0);
    }

    private void carica(int giri) {
        if (isDestroyed()) return;
        if (Servizio.porta > 0) w.loadUrl("http://127.0.0.1:" + Servizio.porta + "/");
        else if (!Servizio.guasto.isEmpty() || giri > 100) Toast.makeText(this, Servizio.guasto.isEmpty() ? "Il server non risponde: riapri l’app" : Servizio.guasto, Toast.LENGTH_LONG).show();
        else h.postDelayed(() -> carica(giri + 1), 100);
    }

    static void chiudi() {
        Principale p = aperta.get();
        if (p != null) p.finishAndRemoveTask();
    }

    @Override public void onBackPressed() { moveTaskToBack(true); } // la partita resta aperta

    @Override protected void onDestroy() {
        h.removeCallbacksAndMessages(null);
        w.destroy();
        super.onDestroy();
    }

    // torna alla Taverna di questo telefono
    private void casa() {
        amico = null;
        getSystemService(ConnectivityManager.class).bindProcessToNetwork(null);
        Servizio.avvia(this, null);
        carica(0);
    }

    // chi ospita è il «router» della rete wifi a cui siamo collegati: si chiede lì, senza dover inquadrare l'indirizzo
    private void cerca() {
        ConnectivityManager cm = getSystemService(ConnectivityManager.class);
        Network wifi = null;
        Set<String> candidati = new LinkedHashSet<>();
        for (Network n : cm.getAllNetworks()) {
            NetworkCapabilities c = cm.getNetworkCapabilities(n);
            LinkProperties l = cm.getLinkProperties(n);
            if (c == null || l == null || !c.hasTransport(NetworkCapabilities.TRANSPORT_WIFI)) continue;
            wifi = n;
            for (RouteInfo r : l.getRoutes()) if (r.getGateway() instanceof Inet4Address && !r.getGateway().isAnyLocalAddress()) candidati.add(r.getGateway().getHostAddress());
            for (LinkAddress a : l.getLinkAddresses())
                if (a.getAddress() instanceof Inet4Address) candidati.add(a.getAddress().getHostAddress().replaceFirst("\\d+$", "1"));
        }
        candidati.add("192.168.49.1"); // Wi-Fi Direct
        for (String host : candidati)
            for (int p = 8080; p < 8083 && wifi != null; p++) {
                String base = "http://" + host + ":" + p;
                try {
                    HttpURLConnection u = (HttpURLConnection) wifi.openConnection(new URL(base + "/volo/info"));
                    u.setConnectTimeout(1500);
                    u.setReadTimeout(2000);
                    byte[] b = new byte[64];
                    int n = u.getInputStream().read(b);
                    u.disconnect();
                    if (n < 8 || !new String(b, 0, n).contains("\"rete\"")) continue;
                } catch (Exception e) {
                    continue;
                }
                Network rete = wifi;
                h.post(() -> {
                    cm.bindProcessToNetwork(rete); // anche con i dati mobili accesi si passa dal wifi dell'amico
                    amico = host;
                    stopService(new Intent(this, Servizio.class));
                    w.loadUrl(base + "/");
                });
                return;
            }
        Servizio.segnala(wifi == null ? "Collegati prima al wifi del telefono che ospita, poi riprova." : "Su questa rete non trovo nessuna Taverna: controlla di essere collegato al wifi del telefono che ospita.");
    }

    private String permesso() {
        return Build.VERSION.SDK_INT >= 33 ? Manifest.permission.NEARBY_WIFI_DEVICES : Manifest.permission.ACCESS_FINE_LOCATION;
    }

    private void accendi(String azione) {
        richiesta = azione;
        if (checkSelfPermission(permesso()) == PackageManager.PERMISSION_GRANTED) Servizio.avvia(this, azione);
        else if (Build.VERSION.SDK_INT >= 33) requestPermissions(new String[] { permesso() }, 1);
        else requestPermissions(new String[] { permesso(), Manifest.permission.ACCESS_COARSE_LOCATION }, 1);
    }

    @Override public void onRequestPermissionsResult(int cod, String[] p, int[] esito) {
        if (checkSelfPermission(permesso()) == PackageManager.PERMISSION_GRANTED) Servizio.avvia(this, richiesta);
        else Servizio.segnala("Serve il permesso «Dispositivi nelle vicinanze»: Impostazioni › App › Taverna in volo › Autorizzazioni. In alternativa usa l’hotspot del telefono.");
    }

    /** Ciò che la pagina può chiedere all'app (window.VoloApp in 24v-volo.js). */
    private final class Ponte {
        @JavascriptInterface public void accendi() { h.post(() -> Principale.this.accendi(Servizio.ACCENDI)); }
        @JavascriptInterface public void cambia() { h.post(() -> Principale.this.accendi(Servizio.CAMBIA)); }
        @JavascriptInterface public void cerca() { new Thread(Principale.this::cerca).start(); }
        @JavascriptInterface public void casa() { h.post(Principale.this::casa); }
        @JavascriptInterface public void chiudi() { h.post(() -> Servizio.avvia(Principale.this, Servizio.CHIUDI)); }
        @JavascriptInterface public void impostazioni() {
            h.post(() -> {
                try {
                    startActivity(new Intent().setClassName("com.android.settings", "com.android.settings.TetherSettings"));
                } catch (Exception e) {
                    startActivity(new Intent(Settings.ACTION_WIRELESS_SETTINGS));
                }
            });
        }
    }
}
