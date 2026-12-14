package com.cindarshope.prototipo;

import android.app.Activity;
import android.net.Uri;
import android.os.Bundle;
import android.webkit.MimeTypeMap;
import android.webkit.ValueCallback;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.util.Collections;
import java.util.Locale;

public final class Jogo extends Activity {
    private static final String HOST = "appassets.androidplatform.net";
    private WebView jogo;

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        jogo = new WebView(this);
        jogo.getSettings().setJavaScriptEnabled(true);
        jogo.getSettings().setDomStorageEnabled(true);
        jogo.getSettings().setAllowFileAccess(false);
        jogo.getSettings().setAllowContentAccess(false);
        jogo.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                return true;
            }

            @Override public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                Uri uri = request.getUrl();
                String path = uri.getPath();
                if ("https".equals(uri.getScheme()) && HOST.equals(uri.getHost()) && path != null &&
                        path.startsWith("/") && !path.contains("..") && !path.contains("\\")) {
                    String ext = MimeTypeMap.getFileExtensionFromUrl(uri.toString()).toLowerCase(Locale.ROOT);
                    String mime = "js".equals(ext) ? "application/javascript" :
                            MimeTypeMap.getSingleton().getMimeTypeFromExtension(ext);
                    try {
                        return new WebResourceResponse(mime == null ? "application/octet-stream" : mime,
                                null, getAssets().open(path.substring(1)));
                    } catch (IOException ignored) { }
                }
                return new WebResourceResponse("text/plain", "UTF-8", 404, "Not Found",
                        Collections.emptyMap(), new ByteArrayInputStream(new byte[0]));
            }
        });
        setContentView(jogo);
        jogo.loadUrl("https://" + HOST + "/prototipo/index.html");
    }

    @Override protected void onPause() {
        jogo.evaluateJavascript("window.dispatchEvent(new Event('pagehide'))", null);
        jogo.onPause();
        super.onPause();
    }

    @Override protected void onResume() {
        super.onResume();
        jogo.onResume();
    }

    @Override public void onBackPressed() {
        jogo.evaluateJavascript("(function(){if(!document.querySelector('#shade')?.hidden){" +
                "document.querySelector('#close')?.click();return true}return false})()", new ValueCallback<String>() {
            @Override public void onReceiveValue(String result) {
                if (!"true".equals(result)) Jogo.super.onBackPressed();
            }
        });
    }
}
