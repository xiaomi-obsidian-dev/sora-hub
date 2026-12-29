/*
 * SPDX-FileCopyrightText: 2026 Taslimul Hasan Toufique
 * SPDX-License-Identifier: Apache-2.0
 */

package com.ripp3r.sorahub;

import android.content.Context;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;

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

    private static Process start(String cmd) throws IOException {
        try {
            return new ProcessBuilder("su", "-c", cmd).start();
        } catch (IOException e) {
            return new ProcessBuilder("sh", "-c", cmd).start();
        }
    }

    static Result run(String cmd) {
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
