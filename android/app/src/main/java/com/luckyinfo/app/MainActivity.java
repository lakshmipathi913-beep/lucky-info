package com.luckyinfo.app;

import android.app.Activity;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Context;
import android.content.Intent;
import android.graphics.Color;
import android.graphics.Typeface;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.text.TextUtils;
import android.util.TypedValue;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.view.Window;
import android.webkit.CookieManager;
import android.webkit.JavascriptInterface;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.LinearLayout;
import android.widget.ProgressBar;
import android.widget.TextView;
import android.widget.Toast;

public class MainActivity extends Activity {
    private WebView webView;
    private LinearLayout portalOverlay;
    private WebView portalWebView;
    private TextView portalTitleView;
    private ProgressBar portalProgress;
    private String pendingTrackId = "";

    private int dp(int value) {
        return Math.round(TypedValue.applyDimension(
            TypedValue.COMPLEX_UNIT_DIP, value, getResources().getDisplayMetrics()
        ));
    }

    private boolean isEmbeddedPortalHost(String host) {
        if (host == null) return false;
        String h = host.toLowerCase();
        return h.endsWith("indiapost.gov.in")
            || h.endsWith("epostoffice.gov.in")
            || h.endsWith("ippbonline.com")
            || h.endsWith("data.gov.in")
            || h.endsWith("pgportal.gov.in");
    }

    private void openEmbeddedPortal(final String url, final String title, final String trackId) {
        runOnUiThread(new Runnable() {
            @Override
            public void run() {
                pendingTrackId = trackId != null ? trackId.trim().toUpperCase() : "";
                if (!pendingTrackId.isEmpty()) {
                    try {
                        ClipboardManager cm = (ClipboardManager) getSystemService(Context.CLIPBOARD_SERVICE);
                        if (cm != null) {
                            cm.setPrimaryClip(ClipData.newPlainText("Consignment Number", pendingTrackId));
                            Toast.makeText(MainActivity.this, "Copied " + pendingTrackId + " for tracking", Toast.LENGTH_SHORT).show();
                        }
                    } catch (Exception ignored) {
                    }
                }
                portalTitleView.setText(title != null && !title.isEmpty() ? title : "India Post Official Portal");
                portalProgress.setProgress(10);
                portalProgress.setVisibility(View.VISIBLE);
                portalOverlay.setVisibility(View.VISIBLE);
                portalWebView.loadUrl(url);
            }
        });
    }

    private void closeEmbeddedPortal() {
        portalOverlay.setVisibility(View.GONE);
        portalWebView.stopLoading();
        portalWebView.loadUrl("about:blank");
        pendingTrackId = "";
    }

    public class PortalBridge {
        @JavascriptInterface
        public void openPortal(String url, String title, String trackId) {
            openEmbeddedPortal(url, title, trackId);
        }

        @JavascriptInterface
        public boolean isAvailable() {
            return true;
        }
    }

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.LOLLIPOP) {
            Window window = getWindow();
            window.setStatusBarColor(0xFF991B1B);
        }

        FrameLayout root = new FrameLayout(this);
        root.setFitsSystemWindows(true);

        // 1. Primary Lucky Info App WebView
        webView = new WebView(this);
        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(true);
        settings.setAllowFileAccessFromFileURLs(true);
        settings.setAllowUniversalAccessFromFileURLs(true);
        settings.setBuiltInZoomControls(false);

        webView.addJavascriptInterface(new PortalBridge(), "AndroidPortal");
        webView.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri uri = request.getUrl();
                String scheme = uri.getScheme() != null ? uri.getScheme().toLowerCase() : "";
                if ("file".equals(scheme)) {
                    return false;
                }
                if (("https".equals(scheme) || "http".equals(scheme)) && isEmbeddedPortalHost(uri.getHost())) {
                    openEmbeddedPortal(uri.toString(), "India Post Official Portal", "");
                    return true;
                }
                try {
                    Intent intent = new Intent(Intent.ACTION_VIEW, uri);
                    startActivity(intent);
                } catch (Exception ignored) {
                }
                return true;
            }
        });
        root.addView(webView, new FrameLayout.LayoutParams(
            ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT
        ));

        // 2. Embedded Native Official India Post Portal Overlay (Track Consignment / Locate Post Office / DIGIPIN / Dak Bima)
        portalOverlay = new LinearLayout(this);
        portalOverlay.setOrientation(LinearLayout.VERTICAL);
        portalOverlay.setBackgroundColor(Color.WHITE);
        portalOverlay.setVisibility(View.GONE);

        LinearLayout header = new LinearLayout(this);
        header.setOrientation(LinearLayout.HORIZONTAL);
        header.setBackgroundColor(0xFF991B1B);
        header.setGravity(Gravity.CENTER_VERTICAL);
        header.setPadding(dp(8), dp(8), dp(8), dp(8));

        TextView backBtn = new TextView(this);
        backBtn.setText("\u2190 App");
        backBtn.setTextColor(Color.WHITE);
        backBtn.setTextSize(13f);
        backBtn.setTypeface(null, Typeface.BOLD);
        backBtn.setPadding(dp(10), dp(6), dp(12), dp(6));
        backBtn.setBackgroundColor(0xFF7F1D1D);
        backBtn.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                closeEmbeddedPortal();
            }
        });
        header.addView(backBtn);

        portalTitleView = new TextView(this);
        portalTitleView.setText("India Post Official Portal");
        portalTitleView.setTextColor(Color.WHITE);
        portalTitleView.setTextSize(13.5f);
        portalTitleView.setTypeface(null, Typeface.BOLD);
        portalTitleView.setSingleLine(true);
        portalTitleView.setEllipsize(TextUtils.TruncateAt.END);
        portalTitleView.setPadding(dp(10), 0, dp(8), 0);
        LinearLayout.LayoutParams titleLp = new LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f);
        header.addView(portalTitleView, titleLp);

        TextView reloadBtn = new TextView(this);
        reloadBtn.setText("\u21BB");
        reloadBtn.setTextColor(Color.WHITE);
        reloadBtn.setTextSize(16f);
        reloadBtn.setTypeface(null, Typeface.BOLD);
        reloadBtn.setPadding(dp(10), dp(4), dp(10), dp(4));
        reloadBtn.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                portalWebView.reload();
            }
        });
        header.addView(reloadBtn);

        TextView extBtn = new TextView(this);
        extBtn.setText("\u2197");
        extBtn.setTextColor(Color.WHITE);
        extBtn.setTextSize(15f);
        extBtn.setTypeface(null, Typeface.BOLD);
        extBtn.setPadding(dp(10), dp(4), dp(8), dp(4));
        extBtn.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                String currentUrl = portalWebView.getUrl();
                if (currentUrl != null && currentUrl.startsWith("http")) {
                    try {
                        startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(currentUrl)));
                    } catch (Exception ignored) {
                    }
                }
            }
        });
        header.addView(extBtn);

        portalOverlay.addView(header, new LinearLayout.LayoutParams(
            ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT
        ));

        portalProgress = new ProgressBar(this, null, android.R.attr.progressBarStyleHorizontal);
        portalProgress.setMax(100);
        portalOverlay.addView(portalProgress, new LinearLayout.LayoutParams(
            ViewGroup.LayoutParams.MATCH_PARENT, dp(3)
        ));

        portalWebView = new WebView(this);
        WebSettings pSettings = portalWebView.getSettings();
        pSettings.setJavaScriptEnabled(true);
        pSettings.setDomStorageEnabled(true);
        pSettings.setDatabaseEnabled(true);
        pSettings.setBuiltInZoomControls(true);
        pSettings.setDisplayZoomControls(false);
        pSettings.setUseWideViewPort(true);
        pSettings.setLoadWithOverviewMode(true);
        CookieManager cookieManager = CookieManager.getInstance();
        cookieManager.setAcceptCookie(true);
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.LOLLIPOP) {
            cookieManager.setAcceptThirdPartyCookies(portalWebView, true);
        }

        portalWebView.setWebChromeClient(new WebChromeClient() {
            @Override
            public void onProgressChanged(WebView view, int newProgress) {
                portalProgress.setProgress(newProgress);
                portalProgress.setVisibility(newProgress >= 100 ? View.GONE : View.VISIBLE);
            }
        });

        portalWebView.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri uri = request.getUrl();
                String scheme = uri.getScheme() != null ? uri.getScheme().toLowerCase() : "";
                if ("http".equals(scheme) || "https".equals(scheme)) {
                    return false;
                }
                try {
                    startActivity(new Intent(Intent.ACTION_VIEW, uri));
                } catch (Exception ignored) {
                }
                return true;
            }

            @Override
            public void onPageFinished(WebView view, String url) {
                super.onPageFinished(view, url);
                if (!pendingTrackId.isEmpty() && url != null && url.contains("indiapost.gov.in")) {
                    final String safeId = pendingTrackId.replaceAll("[^A-Z0-9]", "");
                    String js = "(function(){try{"
                        + "var els=document.querySelectorAll('input[type=\"text\"],input:not([type])');"
                        + "for(var i=0;i<els.length;i++){"
                        + "var p=(els[i].placeholder||'')+' '+(els[i].name||'')+' '+(els[i].id||'');"
                        + "if(/track|consign|article|number/i.test(p)){"
                        + "var setter=Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype,'value').set;"
                        + "setter.call(els[i],'" + safeId + "');"
                        + "els[i].dispatchEvent(new Event('input',{bubbles:true}));"
                        + "els[i].dispatchEvent(new Event('change',{bubbles:true}));"
                        + "break;}}}catch(e){}})();";
                    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.KITKAT) {
                        view.evaluateJavascript(js, null);
                    }
                    pendingTrackId = "";
                }
            }
        });

        portalOverlay.addView(portalWebView, new LinearLayout.LayoutParams(
            ViewGroup.LayoutParams.MATCH_PARENT, 0, 1f
        ));

        root.addView(portalOverlay, new FrameLayout.LayoutParams(
            ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT
        ));

        setContentView(root);
        webView.loadUrl("file:///android_asset/index.html");
    }

    @Override
    public void onBackPressed() {
        if (portalOverlay != null && portalOverlay.getVisibility() == View.VISIBLE) {
            if (portalWebView != null && portalWebView.canGoBack()) {
                portalWebView.goBack();
            } else {
                closeEmbeddedPortal();
            }
            return;
        }
        if (webView != null && webView.canGoBack()) {
            webView.goBack();
        } else {
            super.onBackPressed();
        }
    }
}
