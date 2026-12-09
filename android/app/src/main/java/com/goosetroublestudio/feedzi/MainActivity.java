package com.goosetroublestudio.feedzi;

import android.os.Bundle;
import androidx.activity.EdgeToEdge;
import com.getcapacitor.BridgeActivity;

/**
 * Feedzi'nin tek ekranı: sitenin sayfaları (assets/public) uygulamanın içinde açılır.
 * Sayfalar klasör adresleriyle bağlanır ("/cark-cevir/"); bunları SitePagesWebViewClient
 * klasördeki index.html'e çevirir.
 */
public class MainActivity extends BridgeActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        // Uygulamanın kendi eklentileri köprü kurulmadan önce kaydedilir (InAppReviewPlugin: Play puanlama penceresi).
        registerPlugin(InAppReviewPlugin.class);
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);
        bridge.setWebViewClient(new SitePagesWebViewClient(bridge));
    }
}
