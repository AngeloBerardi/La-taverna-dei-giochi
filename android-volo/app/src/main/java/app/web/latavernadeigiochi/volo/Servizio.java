package app.web.latavernadeigiochi.volo;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.net.wifi.SoftApConfiguration;
import android.net.wifi.WifiConfiguration;
import android.net.wifi.WifiManager;
import android.net.wifi.p2p.WifiP2pConfig;
import android.net.wifi.p2p.WifiP2pManager;
import android.os.Build;
import android.os.Handler;
import android.os.IBinder;
import android.os.Looper;
import android.os.PowerManager;
import java.io.File;
import java.net.Inet4Address;
import java.net.InetAddress;
import java.net.NetworkInterface;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import org.json.JSONArray;
import org.json.JSONObject;

/**
 * Tiene vivi il server e la rete anche a schermo spento (servizio in primo piano, con la notifica «Taverna in volo»).
 * La rete è una LocalOnlyHotspot (wifi senza internet, nome e password decisi da Android); se il telefono la rifiuta
 * si prova con un gruppo Wi-Fi Direct, a cui gli altri si collegano come a un wifi qualunque.
 */
public class Servizio extends Service {
    static final String ACCENDI = "accendi", CHIUDI = "chiudi";
    static volatile int porta;
    static volatile String guasto = "";
    private static volatile String rete = "spenta", ssid = "", pw = "", err = "";

    private ServerVolo server;
    private WifiManager.LocalOnlyHotspotReservation hotspot;
    private WifiP2pManager p2p;
    private WifiP2pManager.Channel canale;
    private PowerManager.WakeLock sveglia;
    private WifiManager.WifiLock wifi;

    static void avvia(Context c, String azione) {
        Intent i = new Intent(c, Servizio.class);
        if (azione != null) i.setAction(azione);
        c.startForegroundService(i);
    }

    static void segnala(String e) {
        rete = "spenta";
        err = e;
    }

    @Override public IBinder onBind(Intent i) { return null; }

    @Override public void onCreate() {
        super.onCreate();
        NotificationManager nm = getSystemService(NotificationManager.class);
        nm.createNotificationChannel(new NotificationChannel("volo", "Taverna aperta", NotificationManager.IMPORTANCE_LOW));
        PendingIntent apri = PendingIntent.getActivity(this, 0, new Intent(this, Principale.class), PendingIntent.FLAG_IMMUTABLE);
        PendingIntent chiudi = PendingIntent.getService(this, 1, new Intent(this, Servizio.class).setAction(CHIUDI), PendingIntent.FLAG_IMMUTABLE);
        startForeground(1, new Notification.Builder(this, "volo")
            .setSmallIcon(android.R.drawable.ic_menu_share)
            .setContentTitle("La Taverna in volo è aperta")
            .setContentText("Gli altri giocano collegati a questo telefono")
            .setContentIntent(apri)
            .addAction(new Notification.Action.Builder(null, "Chiudi", chiudi).build())
            .setOngoing(true)
            .build());
        sveglia = getSystemService(PowerManager.class).newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "taverna:volo");
        sveglia.acquire();
        wifi = getApplicationContext().getSystemService(WifiManager.class).createWifiLock(WifiManager.WIFI_MODE_FULL_HIGH_PERF, "taverna:volo");
        wifi.acquire();
        server = new ServerVolo(p -> getAssets().open("sito/" + p), Servizio::info, new File(getFilesDir(), "stanze.txt"));
        new Thread(() -> {
            try {
                porta = server.avvia(8080);
            } catch (Exception e) {
                guasto = "Il server non parte: " + e.getMessage();
            }
        }).start();
    }

    @Override public int onStartCommand(Intent i, int flags, int id) {
        String a = i == null ? null : i.getAction();
        if (CHIUDI.equals(a)) {
            stopSelf();
            Principale.chiudi();
        } else if (ACCENDI.equals(a)) accendi();
        return START_STICKY;
    }

    @Override public void onDestroy() {
        if (hotspot != null) hotspot.close();
        if (canale != null) p2p.removeGroup(canale, null);
        porta = 0;
        rete = "spenta";
        ssid = pw = err = "";
        ServerVolo s = server;
        new Thread(s::ferma).start();
        if (sveglia.isHeld()) sveglia.release();
        if (wifi.isHeld()) wifi.release();
        super.onDestroy();
    }

    private void accendi() {
        if (rete.equals("attesa") || rete.equals("accesa")) return;
        rete = "attesa";
        err = "";
        try {
            getApplicationContext().getSystemService(WifiManager.class).startLocalOnlyHotspot(new WifiManager.LocalOnlyHotspotCallback() {
                @Override public void onStarted(WifiManager.LocalOnlyHotspotReservation r) {
                    hotspot = r;
                    if (Build.VERSION.SDK_INT >= 30) {
                        SoftApConfiguration c = r.getSoftApConfiguration();
                        accesa(c.getSsid(), c.getPassphrase());
                    } else {
                        WifiConfiguration c = r.getWifiConfiguration();
                        accesa(c.SSID, c.preSharedKey);
                    }
                }
                @Override public void onStopped() {
                    hotspot = null;
                    ssid = pw = "";
                    segnala("La rete si è spenta: riaccendila.");
                }
                @Override public void onFailed(int motivo) { diretta("codice " + motivo); }
            }, new Handler(Looper.getMainLooper()));
        } catch (Exception e) {
            diretta(String.valueOf(e.getMessage()));
        }
    }

    private void accesa(String nome, String password) {
        ssid = nome == null ? "" : nome;
        pw = password == null ? "" : password;
        err = "";
        rete = "accesa";
    }

    // seconda strada: Wi-Fi Direct con nome e password nostri (Android 10 o successivo, wifi acceso)
    private void diretta(String perche) {
        String aiuto = "La rete non parte (" + perche + "). Accendi il wifi e riprova, oppure usa l’hotspot del telefono.";
        if (Build.VERSION.SDK_INT < 29) { segnala(aiuto); return; }
        try {
            p2p = getSystemService(WifiP2pManager.class);
            canale = p2p.initialize(this, Looper.getMainLooper(), null);
            String nome = "DIRECT-TV-Taverna", password = "tavernavolo";
            WifiP2pConfig c = new WifiP2pConfig.Builder().setNetworkName(nome).setPassphrase(password)
                .setGroupOperatingBand(WifiP2pConfig.GROUP_OWNER_BAND_2GHZ).build();
            p2p.createGroup(canale, c, new WifiP2pManager.ActionListener() {
                @Override public void onSuccess() { accesa(nome, password); }
                @Override public void onFailure(int motivo) { canale = null; segnala(aiuto); }
            });
        } catch (Exception e) {
            canale = null;
            segnala(aiuto);
        }
    }

    // gli indirizzi a cui gli altri possono collegarsi, prima quello della rete creata da questo telefono
    private static int peso(String n) {
        if (n.contains("ap")) return 0;
        if (n.startsWith("p2p")) return 1;
        if (n.startsWith("wlan") && !n.equals("wlan0")) return 2;
        return n.equals("wlan0") ? 3 : 4;
    }

    private static List<String> indirizzi() {
        List<String> l = new ArrayList<>();
        try {
            for (NetworkInterface n : Collections.list(NetworkInterface.getNetworkInterfaces())) {
                String nome = n.getName();
                if (!n.isUp() || n.isLoopback() || nome.startsWith("rmnet") || nome.startsWith("ccmni") || nome.startsWith("tun") || nome.startsWith("dummy")) continue;
                for (InetAddress a : Collections.list(n.getInetAddresses()))
                    if (a instanceof Inet4Address && a.isSiteLocalAddress()) l.add(peso(nome) + "http://" + a.getHostAddress() + ":" + porta);
            }
        } catch (Exception e) { /* nessun indirizzo */ }
        Collections.sort(l);
        List<String> r = new ArrayList<>();
        for (String s : l) r.add(s.substring(1));
        return r;
    }

    private static String info() {
        try {
            return new JSONObject().put("rete", rete).put("ssid", ssid).put("pw", pw).put("err", err).put("urls", new JSONArray(indirizzi())).toString();
        } catch (Exception e) {
            return "{}";
        }
    }
}
