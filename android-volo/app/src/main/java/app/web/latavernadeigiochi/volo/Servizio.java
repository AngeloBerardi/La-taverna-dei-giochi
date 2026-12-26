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
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import org.json.JSONArray;
import org.json.JSONObject;

/**
 * Tiene vivi il server e la rete anche a schermo spento (servizio in primo piano, con la notifica «Taverna in volo»).
 * La rete è una LocalOnlyHotspot (wifi senza internet, nome e password decisi da Android); se il telefono la rifiuta o non
 * risponde si prova con un gruppo Wi-Fi Direct, a cui gli altri si collegano come a un wifi qualunque (nome e password fissi).
 * «Prova un’altra rete» passa dall’una all’altra. Ogni accensione riparte da zero e ha un numero (giro): le risposte vecchie non contano.
 */
public class Servizio extends Service {
    static final String ACCENDI = "accendi", CAMBIA = "cambia", CHIUDI = "chiudi";
    static volatile int porta;
    static volatile String guasto = "";
    private static volatile String rete = "spenta", ssid = "", pw = "", err = "";

    private static volatile ServerVolo server;
    private static volatile Set<String> prima = new HashSet<>(); // indirizzi che c'erano già prima della nostra rete
    private final Handler h = new Handler(Looper.getMainLooper());
    private int giro;
    private boolean direct;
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
        ServerVolo s = new ServerVolo(p -> getAssets().open("sito/" + p), Servizio::info, new File(getFilesDir(), "stanze.txt"));
        server = s;
        new Thread(() -> {
            try {
                porta = s.avvia(8080);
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
        } else if (ACCENDI.equals(a)) accendi(false);
        else if (CAMBIA.equals(a)) accendi(true);
        return START_STICKY;
    }

    @Override public void onDestroy() {
        giro++;
        h.removeCallbacksAndMessages(null);
        if (hotspot != null) hotspot.close();
        hotspot = null;
        try { if (canale != null) p2p.removeGroup(canale, null); } catch (Exception e) { /* nessun gruppo */ }
        porta = 0;
        rete = "spenta";
        ssid = pw = err = "";
        ServerVolo s = server;
        new Thread(s::ferma).start();
        if (sveglia.isHeld()) sveglia.release();
        if (wifi.isHeld()) wifi.release();
        super.onDestroy();
    }

    private void accendi(boolean cambia) {
        if (cambia) direct = !direct;
        else if (rete.equals("accesa")) return;
        rete = "attesa";
        err = ssid = pw = "";
        int mio = ++giro;
        if (hotspot != null) hotspot.close();
        hotspot = null;
        // un gruppo Wi-Fi Direct rimasto da prima (anche da un'app chiusa male) impedirebbe di crearne uno nuovo
        togliGruppo(() -> {
            if (mio != giro) return;
            prima = new HashSet<>(indirizzi());
            if (direct) diretta(mio, true, ""); else locale(mio, true, "");
        });
    }

    private void togliGruppo(Runnable poi) {
        try {
            if (canale == null) {
                p2p = getSystemService(WifiP2pManager.class);
                canale = p2p.initialize(this, Looper.getMainLooper(), () -> canale = null);
            }
            p2p.removeGroup(canale, new WifiP2pManager.ActionListener() {
                @Override public void onSuccess() { h.postDelayed(poi, 1500); }
                @Override public void onFailure(int motivo) { h.postDelayed(poi, 300); }
            });
        } catch (Exception e) {
            h.postDelayed(poi, 300);
        }
    }

    private void fallita(int mio, boolean ripiega, boolean eraDiretta, String perche) {
        if (mio != giro || !rete.equals("attesa")) return;
        int nuovo = ++giro;
        if (ripiega) {
            direct = !eraDiretta;
            if (eraDiretta) locale(nuovo, false, perche); else diretta(nuovo, false, perche);
            return;
        }
        boolean wifiSpento = !getApplicationContext().getSystemService(WifiManager.class).isWifiEnabled();
        segnala((wifiSpento ? "Il wifi è spento: accendilo (anche in modalità aereo) e riprova." : "La rete non parte: riprova, oppure usa l’hotspot del telefono.") + " [" + perche + "]");
    }

    private void locale(int mio, boolean ripiega, String prec) {
        h.postDelayed(() -> fallita(mio, ripiega, false, prec + " A:tempo"), 12000);
        try {
            getApplicationContext().getSystemService(WifiManager.class).startLocalOnlyHotspot(new WifiManager.LocalOnlyHotspotCallback() {
                @Override public void onStarted(WifiManager.LocalOnlyHotspotReservation r) {
                    if (mio != giro) { r.close(); return; }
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
                    if (mio != giro) return;
                    hotspot = null;
                    ssid = pw = "";
                    segnala("La rete si è spenta: riaccendila.");
                }
                @Override public void onFailed(int motivo) { fallita(mio, ripiega, false, prec + " A:" + motivo); }
            }, h);
        } catch (Exception e) {
            fallita(mio, ripiega, false, prec + " A:" + e.getMessage());
        }
    }

    private void accesa(String nome, String password) {
        ssid = nome == null ? "" : nome;
        pw = password == null ? "" : password;
        err = "";
        rete = "accesa";
    }

    // Wi-Fi Direct con nome e password nostri (Android 10 o successivo, wifi acceso)
    private void diretta(int mio, boolean ripiega, String prec) {
        if (Build.VERSION.SDK_INT < 29 || canale == null) { fallita(mio, ripiega, true, prec + " B:assente"); return; }
        h.postDelayed(() -> fallita(mio, ripiega, true, prec + " B:tempo"), 15000);
        crea(mio, ripiega, prec, 3);
    }

    private void crea(int mio, boolean ripiega, String prec, int prove) {
        if (mio != giro) return;
        try {
            WifiP2pConfig c = new WifiP2pConfig.Builder().setNetworkName("DIRECT-TV-Taverna").setPassphrase("tavernavolo")
                .setGroupOperatingBand(WifiP2pConfig.GROUP_OWNER_BAND_2GHZ).build();
            p2p.createGroup(canale, c, new WifiP2pManager.ActionListener() {
                @Override public void onSuccess() { gruppo(mio); }
                @Override public void onFailure(int motivo) {
                    if (prove > 1) h.postDelayed(() -> crea(mio, ripiega, prec, prove - 1), 1500);
                    else fallita(mio, ripiega, true, prec + " B:" + motivo);
                }
            });
        } catch (Exception e) {
            fallita(mio, ripiega, true, prec + " B:" + e.getMessage());
        }
    }

    // onSuccess vuol dire solo «richiesta accettata»: la rete c'è quando il gruppo esiste davvero
    private void gruppo(int mio) {
        if (mio != giro || !rete.equals("attesa") || canale == null) return;
        try {
            p2p.requestGroupInfo(canale, g -> {
                if (mio != giro || !rete.equals("attesa")) return;
                if (g != null && g.isGroupOwner() && g.getPassphrase() != null) accesa(g.getNetworkName(), g.getPassphrase());
                else h.postDelayed(() -> gruppo(mio), 500);
            });
        } catch (Exception e) { /* ci pensa il limite di tempo */ }
    }

    // gli indirizzi a cui gli altri possono collegarsi: prima quelli comparsi con la nostra rete, poi per tipo di scheda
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
                    if (a instanceof Inet4Address && a.isSiteLocalAddress()) l.add((prima.contains("http://" + a.getHostAddress() + ":" + porta) ? 5 : 0) + peso(nome) + "http://" + a.getHostAddress() + ":" + porta);
            }
        } catch (Exception e) { /* nessun indirizzo */ }
        Collections.sort(l);
        List<String> r = new ArrayList<>();
        for (String s : l) r.add(s.substring(1));
        return r;
    }

    private static String info() {
        try {
            return new JSONObject().put("rete", rete).put("ssid", ssid).put("pw", pw).put("err", err).put("n", server == null ? 0 : server.visite()).put("urls", new JSONArray(indirizzi())).toString();
        } catch (Exception e) {
            return "{}";
        }
    }
}
