package cl.nazaret.fronteradefuego;

import android.app.Activity;
import android.os.Bundle;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.RenderProcessGoneDetail;
import android.widget.TextView;
import java.io.InputStream;
import java.io.ByteArrayOutputStream;
import java.nio.charset.StandardCharsets;

/** Offline world explorer, private activity; no native JS bridge or external navigation. */
public final class WorldActivity extends Activity {
    private WebView view;
    private void error(String message) {
        TextView label = new TextView(this);
        label.setText(message);
        setContentView(label);
    }
    @Override protected void onCreate(Bundle saved) {
        super.onCreate(saved);
        try {
            String html;
            try (InputStream in = getAssets().open("world_v061.html");
                 ByteArrayOutputStream out = new ByteArrayOutputStream()) {
                byte[] buf = new byte[16384];
                int count;
                while ((count = in.read(buf)) != -1) {
                    if (out.size() + count > 8_000_000) throw new IllegalStateException("world asset too large");
                    out.write(buf, 0, count);
                }
                html = new String(out.toByteArray(), StandardCharsets.UTF_8);
            }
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
                @Override public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail detail) {
                    if (view == v) { setContentView(new TextView(WorldActivity.this)); v.destroy(); view=null; }
                    error("El motor gráfico se detuvo. Vuelve al menú y reinicia el mundo.");
                    return true;
                }
            });
            setContentView(view);
            view.loadDataWithBaseURL("https://frontera.invalid/", html, "text/html", "UTF-8", null);
        } catch (Exception e) {
            error("No se pudo abrir el mundo 3D. Usa Atrás para regresar al menú.");
            android.util.Log.e("FronteraWorld", "Offline world failed", e);
        }
    }
    @Override protected void onPause() {
        if (view != null) {
            view.evaluateJavascript("window.dispatchEvent(new Event('blur'));document.dispatchEvent(new Event('visibilitychange'));", null);
            view.onPause();
            view.pauseTimers();
        }
        super.onPause();
    }
    @Override protected void onResume() {
        super.onResume();
        if (view != null) { view.resumeTimers(); view.onResume(); }
    }
    @Override protected void onDestroy() {
        if (view != null) {
            android.view.ViewParent parent = view.getParent();
            if (parent instanceof android.view.ViewGroup) ((android.view.ViewGroup) parent).removeView(view);
            view.stopLoading();view.destroy();view=null;
        }
        super.onDestroy();
    }
}
