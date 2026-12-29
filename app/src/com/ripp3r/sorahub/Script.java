/*
 * SPDX-FileCopyrightText: 2026 Taslimul Hasan Toufique
 * SPDX-License-Identifier: Apache-2.0
 */

package com.ripp3r.sorahub;

import android.content.Context;

import java.io.BufferedReader;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.concurrent.locks.ReentrantLock;

final class Script {
    static final class Result {
        final int code;
        final String out;
        final String err;

        Result(int code, String out, String err) {
            this.code = code;
            this.out = out;
            this.err = err;
        }
    }

    private Script() {
    }

    static String dir(Context ctx) {
        return ctx.getFilesDir().getAbsolutePath();
    }

    static void install(Context ctx) {
        ctlPath = new File(ctx.getApplicationInfo().nativeLibraryDir, "libsoractl.so").getAbsolutePath();
        File dst = new File(ctx.getFilesDir(), "sorahub.sh");
        File tmp = new File(ctx.getFilesDir(), "sorahub.sh.tmp");
        try (InputStream in = ctx.getAssets().open("sorahub.sh");
                OutputStream out = new FileOutputStream(tmp)) {
            copy(in, out);
        } catch (IOException e) {
            tmp.delete();
            return;
        }
        if (!tmp.renameTo(dst)) {
            tmp.delete();
        }
    }

    private static volatile String ctlPath;
    private static volatile Boolean ctlRoot;

    private static boolean ctlWorks() throws IOException {
        Boolean ok = ctlRoot;
        if (ok == null) {
            String ctl = ctlPath;
            ok = ctl != null && new File(ctl).canExecute()
                    && collect(new ProcessBuilder(ctl, "sh", "-c", "id -u").start()).out.trim().equals("0");
            ctlRoot = ok;
        }
        return ok;
    }

    interface Line {
        void on(String s);
    }

    static String ksud(Context ctx) {
        return new File(ctx.getApplicationInfo().nativeLibraryDir, "libksud.so").getAbsolutePath();
    }

    static int stream(String cmd, Line line) {
        final Process p;
        try {
            p = start(cmd + " 2>&1");
        } catch (IOException e) {
            line.on("sh: " + e.getMessage());
            return -1;
        }
        try {
            p.getOutputStream().close();
            try (BufferedReader r = new BufferedReader(new InputStreamReader(p.getInputStream(), StandardCharsets.UTF_8))) {
                String s;
                while ((s = r.readLine()) != null) {
                    line.on(s);
                }
            }
            return p.waitFor();
        } catch (IOException e) {
            p.destroy();
            return -1;
        } catch (InterruptedException e) {
            p.destroy();
            Thread.currentThread().interrupt();
            return -1;
        }
    }

    static void installKsud(Context ctx) {
        String k = ksud(ctx);
        run("[ \"$(/data/adb/ksud -V 2>/dev/null)\" = \"$(" + k + " -V)\" ] || " + k + " install");
    }

    private static Process start(String cmd) throws IOException {
        if (ctlWorks()) {
            return new ProcessBuilder(ctlPath, "sh", "-c", cmd).start();
        }
        try {
            return new ProcessBuilder("su", "-c", cmd).start();
        } catch (IOException e) {
            return new ProcessBuilder("sh", "-c", cmd).start();
        }
    }

    private static final ReentrantLock SHARED = new ReentrantLock();
    private static final String MARK = "SORAHUB_" + UUID.randomUUID().toString().replace("-", "");
    private static final ExecutorService ERR = Executors.newSingleThreadExecutor();
    private static Process shell;
    private static OutputStream shellIn;
    private static BufferedReader shellOut;
    private static BufferedReader shellErr;

    private static boolean openShell() throws IOException {
        if (shell != null && shell.isAlive()) {
            return true;
        }
        if (!ctlWorks()) {
            return false;
        }
        shell = new ProcessBuilder(ctlPath, "sh").start();
        shellIn = shell.getOutputStream();
        shellOut = new BufferedReader(new InputStreamReader(shell.getInputStream(), StandardCharsets.UTF_8));
        shellErr = new BufferedReader(new InputStreamReader(shell.getErrorStream(), StandardCharsets.UTF_8));
        return true;
    }

    private static void closeShell() {
        if (shell != null) {
            shell.destroy();
        }
        shell = null;
    }

    private static List<String> until(BufferedReader r, String prefix) throws IOException {
        List<String> lines = new ArrayList<>();
        String s;
        while ((s = r.readLine()) != null) {
            if (s.startsWith(prefix)) {
                lines.add(s);
                return lines;
            }
            lines.add(s);
        }
        throw new IOException("root shell closed");
    }

    private static Result shared(String cmd) {
        try {
            if (!openShell()) {
                return null;
            }
            String script = "(\n" + cmd + "\n) </dev/null; r=$?; echo; echo \"" + MARK + " $r\"; echo >&2; echo " + MARK + " >&2\n";
            final BufferedReader err = shellErr;
            Future<List<String>> errLines = ERR.submit(() -> until(err, MARK));
            shellIn.write(script.getBytes(StandardCharsets.UTF_8));
            shellIn.flush();
            List<String> out = until(shellOut, MARK + " ");
            List<String> e = errLines.get();
            int code = Integer.parseInt(out.remove(out.size() - 1).substring(MARK.length() + 1).trim());
            e.remove(e.size() - 1);
            return new Result(code, String.join("\n", out), String.join("\n", e));
        } catch (Exception e) {
            closeShell();
            return new Result(-1, "", "root shell: " + e.getMessage());
        }
    }

    static Result run(String cmd) {
        if (SHARED.tryLock()) {
            try {
                Result r = shared(cmd);
                if (r != null) {
                    return r;
                }
            } finally {
                SHARED.unlock();
            }
        }
        try {
            return collect(start(cmd));
        } catch (IOException e) {
            return new Result(-1, "", "sh: " + e.getMessage());
        }
    }

    static Result ctl(Context ctx, String... args) {
        String[] argv = new String[args.length + 1];
        argv[0] = new File(ctx.getApplicationInfo().nativeLibraryDir, "libsoractl.so").getAbsolutePath();
        System.arraycopy(args, 0, argv, 1, args.length);
        try {
            return collect(new ProcessBuilder(argv).start());
        } catch (IOException e) {
            return new Result(-1, "", "soractl: " + e.getMessage());
        }
    }

    private static Result collect(final Process p) {
        try {
            p.getOutputStream().close();
            ByteArrayOutputStream err = new ByteArrayOutputStream();
            Thread drain = new Thread(() -> {
                try (InputStream in = p.getErrorStream()) {
                    copy(in, err);
                } catch (IOException ignored) {
                }
            });
            drain.start();
            ByteArrayOutputStream out = new ByteArrayOutputStream();
            try (InputStream in = p.getInputStream()) {
                copy(in, out);
            }
            int code = p.waitFor();
            drain.join();
            return new Result(code, out.toString(StandardCharsets.UTF_8.name()),
                    err.toString(StandardCharsets.UTF_8.name()));
        } catch (IOException e) {
            p.destroy();
            return new Result(-1, "", e.getMessage() == null ? "io" : e.getMessage());
        } catch (InterruptedException e) {
            p.destroy();
            Thread.currentThread().interrupt();
            return new Result(-1, "", "interrupted");
        }
    }

    private static void copy(InputStream in, OutputStream out) throws IOException {
        byte[] buf = new byte[8192];
        int n;
        while ((n = in.read(buf)) > 0) {
            out.write(buf, 0, n);
        }
    }
}
