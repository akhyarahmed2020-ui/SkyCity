package app.skycity.game;

import android.graphics.Color;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.Window;
import android.webkit.WebView;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import com.getcapacitor.BridgeActivity;
import com.getcapacitor.WebViewListener;
import java.util.Locale;

/**
 * Draws the app edge to edge: its background runs behind the status bar and the
 * home bar. The bar heights are handed to the page as --safe-area-inset-* so the
 * controls stay clear of them. Capacitor's own handling is turned off in
 * capacitor.config.json (SystemBars.insetsHandling = "disable"), because on some
 * WebViews it pads the window instead, which leaves grey bands.
 */
public class MainActivity extends BridgeActivity {

    private Insets bars = Insets.NONE;

    @Override
    public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        Window window = getWindow();
        WindowCompat.setDecorFitsSystemWindows(window, false);
        window.setStatusBarColor(Color.TRANSPARENT);
        window.setNavigationBarColor(Color.TRANSPARENT);
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            window.setNavigationBarContrastEnforced(false);
            window.setStatusBarContrastEnforced(false);
        }

        View decor = window.getDecorView();
        ViewCompat.setOnApplyWindowInsetsListener(decor, (v, insets) -> {
            bars = insets.getInsets(WindowInsetsCompat.Type.systemBars() | WindowInsetsCompat.Type.displayCutout());
            boolean keyboard = insets.isVisible(WindowInsetsCompat.Type.ime());
            Insets ime = insets.getInsets(WindowInsetsCompat.Type.ime());
            // Keep the page above the keyboard, but never pad for the system bars.
            v.setPadding(0, 0, 0, keyboard ? ime.bottom : 0);
            injectInsets();
            return insets;
        });

        // A new page load starts without the variables, so set them again.
        getBridge().addWebViewListener(new WebViewListener() {
            @Override
            public void onPageCommitVisible(WebView view, String url) {
                super.onPageCommitVisible(view, url);
                injectInsets();
            }
        });
        decor.requestApplyInsets();
    }

    private void injectInsets() {
        if (getBridge() == null || getBridge().getWebView() == null) return;
        float d = getResources().getDisplayMetrics().density;
        String js = String.format(
            Locale.US,
            "try{var s=document.documentElement.style;" +
            "s.setProperty('--safe-area-inset-top','%.1fpx');" +
            "s.setProperty('--safe-area-inset-right','%.1fpx');" +
            "s.setProperty('--safe-area-inset-bottom','%.1fpx');" +
            "s.setProperty('--safe-area-inset-left','%.1fpx');}catch(e){}",
            bars.top / d, bars.right / d, bars.bottom / d, bars.left / d
        );
        getBridge().executeOnMainThread(() -> getBridge().getWebView().evaluateJavascript(js, null));
    }
}
