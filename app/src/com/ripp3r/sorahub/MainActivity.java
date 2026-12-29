/*
 * SPDX-FileCopyrightText: 2026 Taslimul Hasan Toufique
 * SPDX-License-Identifier: Apache-2.0
 */

package com.ripp3r.sorahub;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;

import android.content.pm.ApplicationInfo;
import android.content.pm.PackageManager;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

import java.io.IOException;
import java.io.InputStream;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.regex.Pattern;

public class MainActivity extends Activity {
    private static final String HOST = "appassets.androidplatform.net";
    private static final String HOME = "https://" + HOST + "/webroot/index.html";
    private static final Pattern CALLBACK = Pattern.compile("[A-Za-z0-9_]+");
    private static final Pattern ARGS = Pattern.compile("[A-Za-z0-9_.]+( [A-Za-z0-9_.]+){0,3}");
    private static final int PICK = 1;

    private final ExecutorService worker = Executors.newSingleThreadExecutor();
    private WebView web;
    private ValueCallback<Uri[]> pending;

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        Script.install(this);
        worker.execute(() -> Script.installKsud(this));

        web = new WebView(this);
        web.setBackgroundColor(getColor(R.color.bg));
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        web.setWebViewClient(new Client());
        web.setWebChromeClient(new Chrome());
        web.addJavascriptInterface(new Bridge(), "ksu");
        web.addJavascriptInterface(new Sora(), "sora");
        setContentView(web);

        if (state == null) {
            web.loadUrl(HOME);
        } else {
            web.restoreState(state);
        }
    }

    @Override
    protected void onSaveInstanceState(Bundle out) {
        super.onSaveInstanceState(out);
        web.saveState(out);
    }

    @Override
    protected void onDestroy() {
        worker.shutdownNow();
        web.destroy();
        super.onDestroy();
    }

    @Override
    protected void onActivityResult(int request, int result, Intent data) {
        if (request == PICK && pending != null) {
            pending.onReceiveValue(WebChromeClient.FileChooserParams.parseResult(result, data));
            pending = null;
            return;
        }
        super.onActivityResult(request, result, data);
    }

    private void openOutside(String url) {
        Uri uri = Uri.parse(url);
        String scheme = uri.getScheme();
        if (!"https".equals(scheme) && !"http".equals(scheme)) {
            return;
        }
        try {
            startActivity(new Intent(Intent.ACTION_VIEW, uri));
        } catch (RuntimeException e) {
            Toast.makeText(this, url, Toast.LENGTH_SHORT).show();
        }
    }

    private static String mime(String path) {
        if (path.endsWith(".html")) return "text/html";
        if (path.endsWith(".css")) return "text/css";
        if (path.endsWith(".js")) return "text/javascript";
        if (path.endsWith(".svg")) return "image/svg+xml";
        if (path.endsWith(".png")) return "image/png";
        if (path.endsWith(".json")) return "application/json";
        return "application/octet-stream";
    }

    private class Client extends WebViewClient {
        @Override
        public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest req) {
            Uri uri = req.getUrl();
            if (!HOST.equals(uri.getHost())) {
                return null;
            }
            String path = uri.getPath();
            if (path == null || !path.startsWith("/webroot/") || path.contains("..")) {
                return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found", null, null);
            }
            try {
                InputStream in = getAssets().open(path.substring(1));
                return new WebResourceResponse(mime(path), "utf-8", in);
            } catch (IOException e) {
                return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found", null, null);
            }
        }

        @Override
        public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest req) {
            if (HOST.equals(req.getUrl().getHost())) {
                return false;
            }
            openOutside(req.getUrl().toString());
            return true;
        }
    }

    private class Chrome extends WebChromeClient {
        @Override
        public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> callback,
                FileChooserParams params) {
            if (pending != null) {
                pending.onReceiveValue(null);
            }
            pending = callback;
            try {
                startActivityForResult(params.createIntent(), PICK);
            } catch (RuntimeException e) {
                pending = null;
                callback.onReceiveValue(null);
            }
            return true;
        }
    }

    private void reply(String callback, String js) {
        runOnUiThread(() -> {
            if (!isDestroyed()) {
                web.evaluateJavascript(callback + "(" + js + ")", null);
            }
        });
    }

    private class Sora {
        @JavascriptInterface
        public void ctl(String args, String callback) {
            if (args == null || callback == null || !CALLBACK.matcher(callback).matches()
                    || !ARGS.matcher(args).matches()) {
                return;
            }
            worker.execute(() -> {
                Script.Result r = Script.ctl(MainActivity.this, args.split(" "));
                reply(callback, r.code + "," + JSONObject.quote(r.out));
            });
        }

        @JavascriptInterface
        public void apps(String callback) {
            if (callback == null || !CALLBACK.matcher(callback).matches()) {
                return;
            }
            worker.execute(() -> {
                PackageManager pm = getPackageManager();
                JSONArray list = new JSONArray();
                for (ApplicationInfo ai : pm.getInstalledApplications(0)) {
                    JSONObject o = new JSONObject();
                    try {
                        o.put("pkg", ai.packageName);
                        o.put("label", String.valueOf(ai.loadLabel(pm)));
                        o.put("uid", ai.uid);
                        o.put("system", (ai.flags & ApplicationInfo.FLAG_SYSTEM) != 0);
                    } catch (JSONException e) {
                        continue;
                    }
                    list.put(o);
                }
                reply(callback, list.toString());
            });
        }
    }

    private class Bridge {
        @JavascriptInterface
        public void exec(String cmd, String options, String callback) {
            if (cmd == null || callback == null || !CALLBACK.matcher(callback).matches()) {
                return;
            }
            worker.execute(() -> {
                Script.Result r = Script.run(cmd);
                String js = callback + "(" + r.code + "," + JSONObject.quote(r.out) + ","
                        + JSONObject.quote(r.err) + ")";
                runOnUiThread(() -> {
                    if (!isDestroyed()) {
                        web.evaluateJavascript(js, null);
                    }
                });
            });
        }

        @JavascriptInterface
        public void toast(String msg) {
            runOnUiThread(() -> Toast.makeText(MainActivity.this, msg, Toast.LENGTH_SHORT).show());
        }

        @JavascriptInterface
        public void openExternal(String url) {
            runOnUiThread(() -> openOutside(url));
        }

        @JavascriptInterface
        public String moduleInfo() {
            JSONObject o = new JSONObject();
            try {
                o.put("id", getPackageName());
                o.put("name", getString(R.string.app_name));
                o.put("version", getPackageManager().getPackageInfo(getPackageName(), 0).versionName);
                o.put("moduleDir", Script.dir(MainActivity.this));
            } catch (JSONException | android.content.pm.PackageManager.NameNotFoundException e) {
                return "{}";
            }
            return o.toString();
        }
    }
}
