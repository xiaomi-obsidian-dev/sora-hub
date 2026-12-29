/*
 * SPDX-FileCopyrightText: 2026 Taslimul Hasan Toufique
 * SPDX-License-Identifier: Apache-2.0
 */

package com.ripp3r.sorahub;

import android.app.Activity;
import android.content.ContentResolver;
import android.content.ContentValues;
import android.content.Intent;
import android.content.pm.ApplicationInfo;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Bundle;
import android.os.Environment;
import android.provider.MediaStore;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

import java.io.BufferedReader;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.FileReader;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

public class MainActivity extends Activity {
    private static final String HOST = "appassets.androidplatform.net";
    private static final String HOME = "https://" + HOST + "/webroot/index.html";
    private static final Pattern CALLBACK = Pattern.compile("[A-Za-z0-9_]+");
    private static final Pattern MODULE_ID = Pattern.compile("[a-zA-Z][a-zA-Z0-9._-]+");
    private static final Pattern ARGS = Pattern.compile("[A-Za-z0-9_.]+( [A-Za-z0-9_.]+){0,3}");
    private static final int PICK = 1;
    private static final int FLASH = 2;

    private final ExecutorService worker = Executors.newSingleThreadExecutor();
    private final ExecutorService pool = Executors.newCachedThreadPool();
    private WebView web;
    private ValueCallback<Uri[]> pending;
    private String flashCallback;
    private boolean flashKernel;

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
        if (request == FLASH && flashCallback != null) {
            String cb = flashCallback;
            flashCallback = null;
            Uri uri = result == RESULT_OK && data != null ? data.getData() : null;
            if (uri == null) {
                reply(cb, "'done',-2");
                return;
            }
            final boolean k = flashKernel;
            worker.execute(() -> flash(uri, cb, k));
            return;
        }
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

    private void flash(Uri uri, String cb, boolean forKernel) {
        File zip = new File(getCacheDir(), forKernel ? "kernel.zip" : "module.zip");
        reply(cb, "'line'," + JSONObject.quote("- Copying " + uri.getLastPathSegment()));
        try (InputStream in = getContentResolver().openInputStream(uri);
                OutputStream out = new FileOutputStream(zip)) {
            if (in == null) {
                throw new IOException("cannot open file");
            }
            byte[] buf = new byte[65536];
            int n;
            while ((n = in.read(buf)) > 0) {
                out.write(buf, 0, n);
            }
        } catch (IOException | SecurityException e) {
            zip.delete();
            reply(cb, "'line'," + JSONObject.quote("! " + e.getMessage()));
            reply(cb, "'done',-1");
            return;
        }
        if (forKernel) {
            installKernel(zip, cb);
        } else {
            streamTo(Script.ksud(this) + " module install " + zip.getAbsolutePath(), cb);
        }
        zip.delete();
    }

    private void streamTo(String cmd, String cb) {
        int code = Script.stream(cmd, (s) -> reply(cb, "'line'," + JSONObject.quote(s)));
        reply(cb, "'done'," + code);
    }

    private static final String RELEASES = "https://api.github.com/repos/xiaomi-obsidian-dev/sora-hub/releases/latest";
    private static final String KERNEL_RELEASES = "https://api.github.com/repos/xiaomi-obsidian-dev/android_kernel_xiaomi_obsidian/releases/latest";
    private static final Pattern KERNEL_ZIP = Pattern.compile("Sora-[A-Za-z0-9._-]+-KSU-AnyKernel3\\.zip");
    private static final Pattern CI_KERNEL = Pattern.compile("\\(sora@sora-ci\\) .*#([0-9]{1,9}) ");

    private volatile JSONObject kernel;

    private static JSONObject latest(String url) throws IOException, JSONException {
        HttpURLConnection c = (HttpURLConnection) new URL(url).openConnection();
        c.setConnectTimeout(8000);
        c.setReadTimeout(8000);
        c.setRequestProperty("Accept", "application/vnd.github+json");
        ByteArrayOutputStream body = new ByteArrayOutputStream();
        try (InputStream in = c.getInputStream()) {
            byte[] buf = new byte[16384];
            int n;
            while ((n = in.read(buf)) > 0 && body.size() < 1 << 20) {
                body.write(buf, 0, n);
            }
        } finally {
            c.disconnect();
        }
        return new JSONObject(body.toString(StandardCharsets.UTF_8.name()));
    }

    private static String firstLine(String path) {
        try (BufferedReader r = new BufferedReader(new FileReader(path))) {
            String s = r.readLine();
            return s == null ? "" : s;
        } catch (IOException e) {
            return "";
        }
    }

    private String newerKernel() throws IOException, JSONException {
        JSONObject r = latest(KERNEL_RELEASES);
        String tag = r.optString("tag_name");
        if (!tag.matches("sora-[0-9]{1,9}")) {
            return null;
        }
        long build = Long.parseLong(tag.substring(5));
        String version = firstLine("/proc/version");
        Matcher m = CI_KERNEL.matcher(version);
        if (m.find() && Long.parseLong(m.group(1)) >= build) {
            return null;
        }
        JSONArray assets = r.optJSONArray("assets");
        for (int i = 0; assets != null && i < assets.length(); i++) {
            JSONObject a = assets.getJSONObject(i);
            String name = a.optString("name");
            String url = a.optString("browser_download_url");
            String digest = a.optString("digest");
            long size = a.optLong("size");
            if (KERNEL_ZIP.matcher(name).matches() && url.startsWith("https://github.com/xiaomi-obsidian-dev/")
                    && digest.matches("sha256:[0-9a-f]{64}") && size > 0 && size < 256L << 20) {
                JSONObject k = new JSONObject();
                k.put("file", name);
                k.put("url", url);
                k.put("sha256", digest.substring(7));
                k.put("size", size);
                kernel = k;
                JSONObject o = new JSONObject();
                o.put("name", r.optString("name", tag));
                o.put("notes", r.optString("body"));
                o.put("size", size);
                o.put("running", version.replaceFirst("^Linux version (\\S+).*$", "$1"));
                return o.toString();
            }
        }
        return null;
    }

    private File kernelZip() {
        return new File(new File(getFilesDir(), "kernel"), "kernel.zip");
    }

    private void downloadKernel(JSONObject k, String cb) {
        File dir = kernelZip().getParentFile();
        File part = new File(dir, "kernel.zip.part");
        dir.mkdirs();
        kernelZip().delete();
        long size = k.optLong("size");
        try {
            MessageDigest sha = MessageDigest.getInstance("SHA-256");
            HttpURLConnection c = (HttpURLConnection) new URL(k.getString("url")).openConnection();
            c.setConnectTimeout(15000);
            c.setReadTimeout(30000);
            long got = 0;
            int last = -1;
            try (InputStream in = c.getInputStream(); OutputStream out = new FileOutputStream(part)) {
                byte[] buf = new byte[65536];
                int n;
                while ((n = in.read(buf)) > 0) {
                    got += n;
                    if (got > size) {
                        throw new IOException("download is larger than expected");
                    }
                    sha.update(buf, 0, n);
                    out.write(buf, 0, n);
                    int pct = (int) (got * 100 / size);
                    if (pct != last) {
                        last = pct;
                        reply(cb, "'progress'," + pct);
                    }
                }
            } finally {
                c.disconnect();
            }
            StringBuilder hex = new StringBuilder();
            for (byte b : sha.digest()) {
                hex.append(String.format("%02x", b));
            }
            if (got != size || !hex.toString().equals(k.getString("sha256"))) {
                throw new IOException("checksum does not match the release");
            }
            if (!part.renameTo(kernelZip())) {
                throw new IOException("cannot save the download");
            }
            reply(cb, "'done',0");
        } catch (Exception e) {
            part.delete();
            reply(cb, "'error'," + JSONObject.quote(String.valueOf(e.getMessage())));
        }
    }

    private void saveKernel(String name, String cb) {
        ContentValues v = new ContentValues();
        v.put(MediaStore.MediaColumns.DISPLAY_NAME, name);
        v.put(MediaStore.MediaColumns.MIME_TYPE, "application/zip");
        v.put(MediaStore.MediaColumns.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS);
        v.put(MediaStore.MediaColumns.IS_PENDING, 1);
        ContentResolver cr = getContentResolver();
        Uri uri = cr.insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, v);
        if (uri == null) {
            reply(cb, "-1,''");
            return;
        }
        try (InputStream in = new FileInputStream(kernelZip()); OutputStream out = cr.openOutputStream(uri)) {
            if (out == null) {
                throw new IOException("cannot open Downloads");
            }
            byte[] buf = new byte[65536];
            int n;
            while ((n = in.read(buf)) > 0) {
                out.write(buf, 0, n);
            }
        } catch (IOException e) {
            cr.delete(uri, null, null);
            reply(cb, "-1,''");
            return;
        }
        v.clear();
        v.put(MediaStore.MediaColumns.IS_PENDING, 0);
        cr.update(uri, v, null, null);
        reply(cb, "0," + JSONObject.quote(Environment.DIRECTORY_DOWNLOADS + "/" + name));
    }

    private void installKernel(File zip, String cb) {
        streamTo("sh " + new File(getFilesDir(), "sorahub.sh").getAbsolutePath() + " kflash " + zip.getAbsolutePath(), cb);
    }

    private String newerBuild() throws IOException, JSONException, PackageManager.NameNotFoundException {
        JSONObject r = latest(RELEASES);
        String tag = r.optString("tag_name");
        if (!tag.matches("build-[0-9]{1,9}")) {
            return null;
        }
        long have = getPackageManager().getPackageInfo(getPackageName(), 0).getLongVersionCode();
        if (Long.parseLong(tag.substring(6)) <= have) {
            return null;
        }
        String apk = null;
        JSONArray assets = r.optJSONArray("assets");
        for (int i = 0; assets != null && i < assets.length(); i++) {
            String u = assets.getJSONObject(i).optString("browser_download_url");
            if (u.startsWith("https://github.com/") && u.endsWith(".apk")) {
                apk = u;
            }
        }
        if (apk == null) {
            return null;
        }
        JSONObject o = new JSONObject();
        o.put("name", r.optString("name", tag));
        o.put("notes", r.optString("body"));
        o.put("apk", apk);
        return o.toString();
    }

    private void pick(String callback, boolean forKernel) {
        if (callback == null || !CALLBACK.matcher(callback).matches()) {
            return;
        }
        runOnUiThread(() -> {
            if (flashCallback != null) {
                return;
            }
            Intent i = new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*")
                    .putExtra(Intent.EXTRA_MIME_TYPES, new String[] {"application/zip", "application/x-zip-compressed"});
            flashCallback = callback;
            flashKernel = forKernel;
            try {
                startActivityForResult(i, FLASH);
            } catch (android.content.ActivityNotFoundException e) {
                flashCallback = null;
                reply(callback, "'done',-1");
            }
        });
    }

    private class Sora {
        @JavascriptInterface
        public void kernelUpdate(String callback) {
            if (callback == null || !CALLBACK.matcher(callback).matches()) {
                return;
            }
            pool.execute(() -> {
                String u;
                try {
                    u = newerKernel();
                } catch (Exception e) {
                    u = null;
                }
                reply(callback, u == null ? "null" : u);
            });
        }

        @JavascriptInterface
        public void kernelDownload(String callback) {
            final JSONObject k = kernel;
            if (callback == null || !CALLBACK.matcher(callback).matches() || k == null) {
                return;
            }
            worker.execute(() -> downloadKernel(k, callback));
        }

        @JavascriptInterface
        public void kernelSave(String callback) {
            final JSONObject k = kernel;
            if (callback == null || !CALLBACK.matcher(callback).matches() || k == null) {
                return;
            }
            worker.execute(() -> {
                if (kernelZip().isFile()) {
                    saveKernel(k.optString("file"), callback);
                } else {
                    reply(callback, "-1,''");
                }
            });
        }

        @JavascriptInterface
        public void kernelInstall(String callback) {
            if (callback == null || !CALLBACK.matcher(callback).matches()) {
                return;
            }
            worker.execute(() -> {
                if (kernelZip().isFile()) {
                    installKernel(kernelZip(), callback);
                } else {
                    reply(callback, "'done',-1");
                }
            });
        }

        @JavascriptInterface
        public void kernelFlash(String callback) {
            pick(callback, true);
        }

        @JavascriptInterface
        public void update(String callback) {
            if (callback == null || !CALLBACK.matcher(callback).matches()) {
                return;
            }
            pool.execute(() -> {
                String u = null;
                try {
                    u = newerBuild();
                } catch (Exception e) {
                    u = null;
                }
                reply(callback, u == null ? "null" : u);
            });
        }

        @JavascriptInterface
        public void action(String id, String callback) {
            if (id == null || callback == null || !CALLBACK.matcher(callback).matches()
                    || !MODULE_ID.matcher(id).matches()) {
                return;
            }
            worker.execute(() -> streamTo(Script.ksud(MainActivity.this) + " module action " + id, callback));
        }

        @JavascriptInterface
        public void flash(String callback) {
            pick(callback, false);
        }

        @JavascriptInterface
        public void ctl(String args, String callback) {
            if (args == null || callback == null || !CALLBACK.matcher(callback).matches()
                    || !ARGS.matcher(args).matches()) {
                return;
            }
            pool.execute(() -> {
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
            pool.execute(() -> {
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
