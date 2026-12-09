package com.goosetroublestudio.feedzi;

import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.google.android.play.core.review.ReviewInfo;
import com.google.android.play.core.review.ReviewManager;
import com.google.android.play.core.review.ReviewManagerFactory;

/**
 * Google Play'in uygulama içi puanlama penceresi (src/shell.js → watchDraws çağırır).
 * Pencerenin gösterilip gösterilmeyeceğine Google karar verir (kota, uygulama Play'den mi yüklendi);
 * gösterilmese de çağrı başarılı döner. Kişinin puan verip vermediği uygulamaya bildirilmez.
 */
@CapacitorPlugin(name = "InAppReview")
public class InAppReviewPlugin extends Plugin {

    @PluginMethod
    public void requestReview(PluginCall call) {
        ReviewManager manager = ReviewManagerFactory.create(getContext());
        manager.requestReviewFlow().addOnCompleteListener(request -> {
            if (!request.isSuccessful()) {
                call.reject("Puanlama penceresi hazırlanamadı");
                return;
            }
            ReviewInfo info = request.getResult();
            getActivity().runOnUiThread(() ->
                manager.launchReviewFlow(getActivity(), info).addOnCompleteListener(flow -> call.resolve())
            );
        });
    }
}
