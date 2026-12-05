package com.goosetroublestudio.feedzi;

import android.net.Uri;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebView;
import com.getcapacitor.Bridge;
import com.getcapacitor.BridgeWebViewClient;
import java.util.Map;

/**
 * Capacitor'ın yerel sunucusu uzantısız her adrese kök index.html'i döner (tek sayfalık uygulamalar için).
 * Feedzi ise çok sayfalıdır: "/instagram/" → "/instagram/index.html", "/en/wheel/" → "/en/wheel/index.html".
 * Bu sınıf "/" ile biten uygulama adreslerini klasördeki index.html'e çevirir; geri kalan her şey
 * (dosyalar, API vekili, dış bağlantılar) Capacitor'ın varsayılan davranışıyla işlenir.
 */
public class SitePagesWebViewClient extends BridgeWebViewClient {

    private final Bridge bridge;

    public SitePagesWebViewClient(Bridge bridge) {
        super(bridge);
        this.bridge = bridge;
    }

    @Override
    public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
        Uri url = request.getUrl();
        String path = url.getPath();
        if (bridge.getHost().equals(url.getHost()) && path != null && path.length() > 1 && path.endsWith("/")) {
            Uri page = url.buildUpon().path(path + "index.html").build();
            return bridge.getLocalServer().shouldInterceptRequest(new PageRequest(request, page));
        }
        return super.shouldInterceptRequest(view, request);
    }

    /** İsteğin aynısı, yalnızca adresi klasördeki index.html. */
    private static final class PageRequest implements WebResourceRequest {

        private final WebResourceRequest original;
        private final Uri url;

        PageRequest(WebResourceRequest original, Uri url) {
            this.original = original;
            this.url = url;
        }

        @Override
        public Uri getUrl() {
            return url;
        }

        @Override
        public boolean isForMainFrame() {
            return original.isForMainFrame();
        }

        @Override
        public boolean isRedirect() {
            return original.isRedirect();
        }

        @Override
        public boolean hasGesture() {
            return original.hasGesture();
        }

        @Override
        public String getMethod() {
            return original.getMethod();
        }

        @Override
        public Map<String, String> getRequestHeaders() {
            return original.getRequestHeaders();
        }
    }
}
