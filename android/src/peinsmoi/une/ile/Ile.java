package peinsmoi.une.ile;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.view.MotionEvent;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowManager;
import android.webkit.ValueCallback;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.util.Collections;
import java.util.Map;

/**
 * Le jeu est une page web rangée dans l'application (assets/jeu). Cette activité la sert elle-même à un WebView,
 * sous une adresse fixe : les modules se chargent, et les parties restent gardées d'une fois sur l'autre.
 */
public class Ile extends Activity {
  static final String HOTE = "localhost", ACCUEIL = "https://" + HOTE + "/index.html";
  static final long VEILLE = 3 * 60 * 1000; // l'écran reste allumé trois minutes après le dernier appui
  static final Map<String, String> FRAIS = Collections.singletonMap("Cache-Control", "no-cache");
  private final Handler attente = new Handler(Looper.getMainLooper());
  private final Runnable dors = new Runnable() {
    @Override public void run() { getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON); }
  };
  private WebView vue;

  @SuppressLint("SetJavaScriptEnabled")
  @Override protected void onCreate(Bundle etat) {
    super.onCreate(etat);
    final int papier = Color.rgb(0xfb, 0xf6, 0xec);
    vue = new WebView(this);
    vue.setBackgroundColor(papier);
    vue.setOverScrollMode(View.OVER_SCROLL_NEVER);
    vue.setHapticFeedbackEnabled(false);
    vue.setOnLongClickListener(new View.OnLongClickListener() { // appuyer longtemps ne sélectionne rien
      @Override public boolean onLongClick(View v) { return true; }
    });
    WebSettings r = vue.getSettings();
    r.setJavaScriptEnabled(true);
    r.setDomStorageEnabled(true); // les parties
    r.setMediaPlaybackRequiresUserGesture(false);
    r.setTextZoom(100);
    r.setAllowFileAccess(false);
    r.setAllowContentAccess(false);
    vue.setWebViewClient(new WebViewClient() {
      @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest q) { return sert(q.getUrl()); }
      @Override public boolean shouldOverrideUrlLoading(WebView v, String adresse) { return true; } // on ne quitte pas le jeu
    });
    FrameLayout feuille = new FrameLayout(this);
    feuille.setBackgroundColor(papier);
    feuille.addView(vue, new FrameLayout.LayoutParams(FrameLayout.LayoutParams.MATCH_PARENT, FrameLayout.LayoutParams.MATCH_PARENT));
    feuille.setOnApplyWindowInsetsListener(new View.OnApplyWindowInsetsListener() {
      @Override public WindowInsets onApplyWindowInsets(View v, WindowInsets i) { evite(v, i); return i; }
    });
    setContentView(feuille);
    if (Build.VERSION.SDK_INT >= 28) try { // la feuille va jusqu'en haut, sous la caméra
      WindowManager.LayoutParams p = getWindow().getAttributes();
      WindowManager.LayoutParams.class.getField("layoutInDisplayCutoutMode").setInt(p, 1);
      getWindow().setAttributes(p);
    } catch (ReflectiveOperationException e) { /* téléphone sans encoche */ }
    vue.loadUrl(ACCUEIL);
  }

  /** Le jeu lui-même commence sous la caméra. */
  private static void evite(View v, WindowInsets i) {
    if (Build.VERSION.SDK_INT < 28) return;
    int[] m = new int[4];
    try {
      Object trou = WindowInsets.class.getMethod("getDisplayCutout").invoke(i);
      String[] cotes = {"Left", "Top", "Right", "Bottom"};
      if (trou != null) for (int k = 0; k < 4; k++) m[k] = (Integer) trou.getClass().getMethod("getSafeInset" + cotes[k]).invoke(trou);
    } catch (ReflectiveOperationException e) { return; }
    v.setPadding(m[0], m[1], m[2], m[3]);
  }

  /** Un fichier du jeu, pris dans l'application. Rien d'autre n'existe, et rien ne sort. */
  private WebResourceResponse sert(Uri u) {
    String p = u.getPath();
    if (HOTE.equals(u.getHost()) && p != null && !p.contains("..")) try {
      String type = p.endsWith(".js") ? "text/javascript" : p.endsWith(".html") ? "text/html" : "text/plain";
      return new WebResourceResponse(type, "utf-8", 200, "OK", FRAIS, getAssets().open("jeu" + p));
    } catch (IOException e) { /* absent */ }
    return new WebResourceResponse("text/plain", "utf-8", 404, "Absent", FRAIS, new ByteArrayInputStream(new byte[0]));
  }

  @Override public void onWindowFocusChanged(boolean la) {
    super.onWindowFocusChanged(la);
    if (la) getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
        | View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
  }

  @Override public boolean dispatchTouchEvent(MotionEvent e) {
    if (e.getActionMasked() == MotionEvent.ACTION_DOWN) {
      getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
      attente.removeCallbacks(dors);
      attente.postDelayed(dors, VEILLE);
    }
    return super.dispatchTouchEvent(e);
  }

  @Override protected void onPause() { vue.onPause(); super.onPause(); }
  @Override protected void onResume() { super.onResume(); vue.onResume(); }
  /** Retour : du jeu à l'accueil ; depuis l'accueil on sort, et on retrouvera le jeu où on l'a laissé. */
  @Override public void onBackPressed() {
    vue.evaluateJavascript("!!(self.arriere && self.arriere())", new ValueCallback<String>() {
      @Override public void onReceiveValue(String fait) { if (!"true".equals(fait)) moveTaskToBack(true); }
    });
  }
  @Override protected void onDestroy() { attente.removeCallbacks(dors); vue.destroy(); super.onDestroy(); }
}
