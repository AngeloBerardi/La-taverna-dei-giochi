package app.web.latavernadeigiochi.volo;

import android.Manifest;
import android.app.Activity;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.provider.Settings;
import android.webkit.JavascriptInterface;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;
import java.lang.ref.WeakReference;

/** La Taverna a tutto schermo sul telefono che ospita: una pagina web servita dal server interno (Servizio). */
public class Principale extends Activity {
    private static WeakReference<Principale> aperta = new WeakReference<>(null);
    private final Handler h = new Handler(Looper.getMainLooper());
    private WebView w;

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
                return !"127.0.0.1".equals(r.getUrl().getHost()); // i link verso internet qui non portano da nessuna parte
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

    private String permesso() {
        return Build.VERSION.SDK_INT >= 33 ? Manifest.permission.NEARBY_WIFI_DEVICES : Manifest.permission.ACCESS_FINE_LOCATION;
    }

    private void accendi() {
        if (checkSelfPermission(permesso()) == PackageManager.PERMISSION_GRANTED) Servizio.avvia(this, Servizio.ACCENDI);
        else if (Build.VERSION.SDK_INT >= 33) requestPermissions(new String[] { permesso() }, 1);
        else requestPermissions(new String[] { permesso(), Manifest.permission.ACCESS_COARSE_LOCATION }, 1);
    }

    @Override public void onRequestPermissionsResult(int cod, String[] p, int[] esito) {
        if (checkSelfPermission(permesso()) == PackageManager.PERMISSION_GRANTED) Servizio.avvia(this, Servizio.ACCENDI);
        else Servizio.segnala("Serve il permesso «Dispositivi nelle vicinanze» per creare la rete. In alternativa usa l’hotspot del telefono.");
    }

    /** Ciò che la pagina può chiedere all'app (window.VoloApp in 24v-volo.js). */
    private final class Ponte {
        @JavascriptInterface public void accendi() { h.post(Principale.this::accendi); }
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
