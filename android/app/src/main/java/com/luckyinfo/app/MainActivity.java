package com.luckyinfo.app;

import android.Manifest;
import android.app.Activity;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.ContentResolver;
import android.content.ContentValues;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.graphics.Typeface;
import android.media.MediaScannerConnection;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.print.PrintAttributes;
import android.print.PrintDocumentAdapter;
import android.print.PrintManager;
import android.provider.MediaStore;
import android.text.TextUtils;
import android.util.Base64;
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

import java.io.File;
import java.io.FileOutputStream;
import java.io.OutputStream;

public class MainActivity extends Activity {
    private WebView webView;
    private LinearLayout portalOverlay;
    private LinearLayout portalHeader;
    private WebView portalWebView;
    private TextView portalTitleView;
    private ProgressBar portalProgress;
    private String pendingTrackId = "";
    private String pendingJsAfterLoad = "";
    private String currentPortalBaseUrl = "";
    private boolean isInlineDocked = false;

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
                isInlineDocked = false;
                pendingTrackId = trackId != null ? trackId.trim().toUpperCase() : "";
                pendingJsAfterLoad = "";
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
                FrameLayout.LayoutParams fullLp = new FrameLayout.LayoutParams(
                    ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT
                );
                portalOverlay.setLayoutParams(fullLp);
                portalHeader.setVisibility(View.VISIBLE);
                portalTitleView.setText(title != null && !title.isEmpty() ? title : "India Post Official Portal");
                portalProgress.setProgress(10);
                portalProgress.setVisibility(View.VISIBLE);
                portalOverlay.setVisibility(View.VISIBLE);
                currentPortalBaseUrl = url;
                portalWebView.loadUrl(url);
            }
        });
    }

    private void closeEmbeddedPortal() {
        isInlineDocked = false;
        portalOverlay.setVisibility(View.GONE);
        portalWebView.stopLoading();
        portalWebView.loadUrl("about:blank");
        currentPortalBaseUrl = "";
        pendingTrackId = "";
        pendingJsAfterLoad = "";
    }

    private void injectTrackAndJs(WebView view, String url) {
        if (view == null || url == null) return;
        if (!pendingTrackId.isEmpty() && url.contains("indiapost.gov.in")) {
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
        if (!pendingJsAfterLoad.isEmpty()) {
            final String execJs = pendingJsAfterLoad;
            pendingJsAfterLoad = "";
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.KITKAT) {
                view.evaluateJavascript(execJs, null);
            }
        }
    }

    private String sanitizePdfName(String fileName) {
        String clean = (fileName != null ? fileName : "Luckys_Fin_Info_Quote.pdf")
            .replaceAll("[^A-Za-z0-9._-]", "_");
        if (!clean.toLowerCase().endsWith(".pdf")) {
            clean = clean + ".pdf";
        }
        return clean;
    }

    private File writeCachePdf(String safeName, byte[] pdfBytes) throws Exception {
        File dir = new File(getCacheDir(), "pdfs");
        if (!dir.exists()) {
            dir.mkdirs();
        }
        File outFile = new File(dir, safeName);
        FileOutputStream fos = new FileOutputStream(outFile);
        try {
            fos.write(pdfBytes);
            fos.flush();
        } finally {
            fos.close();
        }
        return outFile;
    }

    private boolean saveToDownloadsFolder(String safeName, byte[] pdfBytes) {
        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                ContentValues values = new ContentValues();
                values.put(MediaStore.Downloads.DISPLAY_NAME, safeName);
                values.put(MediaStore.Downloads.MIME_TYPE, "application/pdf");
                values.put(MediaStore.Downloads.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS);
                values.put(MediaStore.Downloads.IS_PENDING, 1);
                ContentResolver resolver = getContentResolver();
                Uri uri = resolver.insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, values);
                if (uri != null) {
                    OutputStream os = resolver.openOutputStream(uri);
                    if (os != null) {
                        os.write(pdfBytes);
                        os.flush();
                        os.close();
                    }
                    values.clear();
                    values.put(MediaStore.Downloads.IS_PENDING, 0);
                    resolver.update(uri, values, null, null);
                    return true;
                }
            } else {
                boolean hasPerm = Build.VERSION.SDK_INT < Build.VERSION_CODES.M
                    || checkSelfPermission(Manifest.permission.WRITE_EXTERNAL_STORAGE) == PackageManager.PERMISSION_GRANTED;
                if (hasPerm) {
                    File dlDir = Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DOWNLOADS);
                    if (!dlDir.exists()) dlDir.mkdirs();
                    File dst = new File(dlDir, safeName);
                    FileOutputStream fos = new FileOutputStream(dst);
                    fos.write(pdfBytes);
                    fos.flush();
                    fos.close();
                    MediaScannerConnection.scanFile(this, new String[]{dst.getAbsolutePath()}, new String[]{"application/pdf"}, null);
                    return true;
                } else if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                    requestPermissions(new String[]{Manifest.permission.WRITE_EXTERNAL_STORAGE}, 101);
                }
            }
        } catch (Exception ignored) {
        }
        return false;
    }

    public class PortalBridge {
        @JavascriptInterface
        public void openPortal(String url, String title, String trackId) {
            openEmbeddedPortal(url, title, trackId);
        }

        @JavascriptInterface
        public void dockInline(final String url, final float left, final float top, final float width, final float height, final float vw, final float vh, final String trackId, final String jsCommand, final boolean forceReload) {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    int rootW = webView.getWidth();
                    int rootH = webView.getHeight();
                    if (rootW <= 0 || rootH <= 0 || vw <= 0 || vh <= 0) return;

                    int pxL = Math.max(0, Math.round((left / vw) * rootW));
                    int pxT = Math.max(0, Math.round((top / vh) * rootH));
                    int pxW = Math.max(100, Math.min(rootW - pxL, Math.round((width / vw) * rootW)));
                    int pxH = Math.max(120, Math.min(rootH - pxT, Math.round((height / vh) * rootH)));

                    isInlineDocked = true;
                    portalHeader.setVisibility(View.GONE);
                    FrameLayout.LayoutParams lp = new FrameLayout.LayoutParams(pxW, pxH);
                    lp.leftMargin = pxL;
                    lp.topMargin = pxT;
                    portalOverlay.setLayoutParams(lp);
                    portalOverlay.setVisibility(View.VISIBLE);

                    pendingTrackId = trackId != null ? trackId.trim().toUpperCase() : "";
                    pendingJsAfterLoad = jsCommand != null ? jsCommand : "";

                    String loadedUrl = portalWebView.getUrl();
                    boolean sameDomainLoaded = loadedUrl != null && !loadedUrl.equals("about:blank")
                        && url.equals(currentPortalBaseUrl);

                    if (!sameDomainLoaded || forceReload) {
                        currentPortalBaseUrl = url;
                        portalProgress.setProgress(15);
                        portalProgress.setVisibility(View.VISIBLE);
                        portalWebView.loadUrl(url);
                    } else {
                        injectTrackAndJs(portalWebView, loadedUrl);
                    }
                }
            });
        }

        @JavascriptInterface
        public void hideInline() {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    if (isInlineDocked) {
                        portalOverlay.setVisibility(View.GONE);
                    }
                }
            });
        }

        @JavascriptInterface
        public void portalGoBack() {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    if (portalWebView != null && portalWebView.canGoBack()) {
                        portalWebView.goBack();
                    }
                }
            });
        }

        @JavascriptInterface
        public void portalReload() {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    if (portalWebView != null) {
                        portalProgress.setProgress(15);
                        portalProgress.setVisibility(View.VISIBLE);
                        portalWebView.reload();
                    }
                }
            });
        }

        @JavascriptInterface
        public void runInPortal(final String js) {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    if (portalWebView != null && js != null && Build.VERSION.SDK_INT >= Build.VERSION_CODES.KITKAT) {
                        portalWebView.evaluateJavascript(js, null);
                    }
                }
            });
        }

        @JavascriptInterface
        public boolean isAvailable() {
            return true;
        }
    }

    public class PdfBridge {
        @JavascriptInterface
        public void savePdf(final String base64Pdf, final String fileName) {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    try {
                        byte[] pdfBytes = Base64.decode(base64Pdf, Base64.DEFAULT);
                        String safeName = sanitizePdfName(fileName);
                        File cacheFile = writeCachePdf(safeName, pdfBytes);
                        boolean savedDownloads = saveToDownloadsFolder(safeName, pdfBytes);
                        Toast.makeText(
                            MainActivity.this,
                            savedDownloads ? "Saved PDF to Downloads/" + safeName : "PDF ready: " + safeName,
                            Toast.LENGTH_LONG
                        ).show();

                        Uri contentUri = Uri.parse("content://" + PdfContentProvider.AUTHORITY + "/" + Uri.encode(cacheFile.getName()));
                        Intent viewIntent = new Intent(Intent.ACTION_VIEW);
                        viewIntent.setDataAndType(contentUri, "application/pdf");
                        viewIntent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_ACTIVITY_NO_HISTORY);
                        try {
                            startActivity(Intent.createChooser(viewIntent, "Open Quotation PDF"));
                        } catch (Exception e) {
                            Intent shareIntent = new Intent(Intent.ACTION_SEND);
                            shareIntent.setType("application/pdf");
                            shareIntent.putExtra(Intent.EXTRA_STREAM, contentUri);
                            shareIntent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                            startActivity(Intent.createChooser(shareIntent, "Share or Save Quotation PDF"));
                        }
                    } catch (Exception e) {
                        Toast.makeText(MainActivity.this, "Could not generate PDF: " + e.getMessage(), Toast.LENGTH_LONG).show();
                    }
                }
            });
        }

        @JavascriptInterface
        public void sharePdf(final String base64Pdf, final String fileName) {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    try {
                        byte[] pdfBytes = Base64.decode(base64Pdf, Base64.DEFAULT);
                        String safeName = sanitizePdfName(fileName);
                        File cacheFile = writeCachePdf(safeName, pdfBytes);
                        saveToDownloadsFolder(safeName, pdfBytes);
                        Uri contentUri = Uri.parse("content://" + PdfContentProvider.AUTHORITY + "/" + Uri.encode(cacheFile.getName()));
                        Intent shareIntent = new Intent(Intent.ACTION_SEND);
                        shareIntent.setType("application/pdf");
                        shareIntent.putExtra(Intent.EXTRA_STREAM, contentUri);
                        shareIntent.putExtra(Intent.EXTRA_SUBJECT, "Lucky's Fin Info - PLI / RPLI Quotation");
                        shareIntent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                        startActivity(Intent.createChooser(shareIntent, "Share Quotation PDF"));
                    } catch (Exception e) {
                        Toast.makeText(MainActivity.this, "Could not share PDF: " + e.getMessage(), Toast.LENGTH_LONG).show();
                    }
                }
            });
        }

        @JavascriptInterface
        public void printPage() {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    try {
                        PrintManager printManager = (PrintManager) getSystemService(Context.PRINT_SERVICE);
                        if (printManager != null) {
                            PrintDocumentAdapter adapter = webView.createPrintDocumentAdapter("Luckys_Fin_Info_Quote");
                            printManager.print("Luckys Fin Info Quotation", adapter, new PrintAttributes.Builder().build());
                        }
                    } catch (Exception e) {
                        Toast.makeText(MainActivity.this, "Print unavailable on this device", Toast.LENGTH_SHORT).show();
                    }
                }
            });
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

        // 1. Primary Lucky's Fin Info App WebView
        webView = new WebView(this);
        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(true);
        settings.setAllowFileAccessFromFileURLs(true);
        settings.setAllowUniversalAccessFromFileURLs(true);
        settings.setBuiltInZoomControls(false);

        webView.addJavascriptInterface(new PortalBridge(), "AndroidPortal");
        webView.addJavascriptInterface(new PdfBridge(), "AndroidPdf");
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

        // 2. Embedded Native Official India Post Portal (supports both inline slot dock & fullscreen)
        portalOverlay = new LinearLayout(this);
        portalOverlay.setOrientation(LinearLayout.VERTICAL);
        portalOverlay.setBackgroundColor(Color.WHITE);
        portalOverlay.setVisibility(View.GONE);

        portalHeader = new LinearLayout(this);
        portalHeader.setOrientation(LinearLayout.HORIZONTAL);
        portalHeader.setBackgroundColor(0xFF991B1B);
        portalHeader.setGravity(Gravity.CENTER_VERTICAL);
        portalHeader.setPadding(dp(8), dp(8), dp(8), dp(8));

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
        portalHeader.addView(backBtn);

        portalTitleView = new TextView(this);
        portalTitleView.setText("India Post Official Portal");
        portalTitleView.setTextColor(Color.WHITE);
        portalTitleView.setTextSize(13.5f);
        portalTitleView.setTypeface(null, Typeface.BOLD);
        portalTitleView.setSingleLine(true);
        portalTitleView.setEllipsize(TextUtils.TruncateAt.END);
        portalTitleView.setPadding(dp(10), 0, dp(8), 0);
        LinearLayout.LayoutParams titleLp = new LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f);
        portalHeader.addView(portalTitleView, titleLp);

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
        portalHeader.addView(reloadBtn);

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
        portalHeader.addView(extBtn);

        portalOverlay.addView(portalHeader, new LinearLayout.LayoutParams(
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
                injectTrackAndJs(view, url);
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
            } else if (!isInlineDocked) {
                closeEmbeddedPortal();
            } else {
                webView.evaluateJavascript("window.LuckyNavHome && window.LuckyNavHome();", null);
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
