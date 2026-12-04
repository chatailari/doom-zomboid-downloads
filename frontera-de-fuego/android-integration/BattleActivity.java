package cl.nazaret.fronteradefuego;

import android.app.Activity;
import android.os.Bundle;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.widget.TextView;
import java.io.InputStream;
import java.io.ByteArrayOutputStream;
import java.nio.charset.StandardCharsets;

/** Private offline battle activity. No network, file URLs or native JavaScript bridge. */
public final class BattleActivity extends Activity {
    private WebView view;
    @Override protected void onCreate(Bundle saved) {
        super.onCreate(saved);
        try {
            String html;
            try (InputStream in = getAssets().open("battle_v06.html");
                 ByteArrayOutputStream out = new ByteArrayOutputStream()) {
                byte[] buf = new byte[8192];
                int count;
                while ((count = in.read(buf)) != -1) {
                    if (out.size() + count > 1024 * 1024) throw new IllegalStateException("asset too large");
                    out.write(buf, 0, count);
                }
                html = new String(out.toByteArray(), StandardCharsets.UTF_8);
            }
            String initial = "espanol".equals(getIntent().getStringExtra("battle_side")) ? "espanol" : "mapuche";
            String marker = "let s=createBattle(),paused=true";
            if (!html.contains(marker)) throw new IllegalStateException("battle marker missing");
            html = html.replace(marker, "let s=createBattle('" + initial + "'),paused=true");
            view = new WebView(this);
            WebSettings settings = view.getSettings();
            settings.setJavaScriptEnabled(true);
            settings.setDomStorageEnabled(false);
            settings.setAllowFileAccess(false);
            settings.setAllowContentAccess(false);
            settings.setBlockNetworkLoads(true);
            settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
            settings.setJavaScriptCanOpenWindowsAutomatically(false);
            settings.setSupportMultipleWindows(false);
            view.setWebViewClient(new WebViewClient() {
                @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest request) { return true; }
                @Override public boolean shouldOverrideUrlLoading(WebView v, String url) { return true; }
            });
            setContentView(view);
            view.loadDataWithBaseURL("https://frontera.invalid/", html, "text/html", "UTF-8", null);
        } catch (Exception e) {
            TextView message = new TextView(this);
            message.setText("No se pudo abrir la batalla. Usa Atrás para volver al menú.");
            setContentView(message);
            android.util.Log.e("FronteraBattle", "Offline battle failed", e);
        }
    }
    @Override protected void onPause() {
        if (view != null) { view.evaluateJavascript("if(typeof pause==='function')pause();", null); view.onPause(); }
        super.onPause();
    }
    @Override protected void onResume() { super.onResume(); if (view != null) view.onResume(); }
    @Override protected void onDestroy() {
        if (view != null) {
            android.view.ViewParent parent = view.getParent();
            if (parent instanceof android.view.ViewGroup) ((android.view.ViewGroup) parent).removeView(view);
            view.stopLoading(); view.destroy(); view=null;
        }
        super.onDestroy();
    }
}
