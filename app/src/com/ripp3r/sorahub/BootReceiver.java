/*
 * SPDX-FileCopyrightText: 2026 Taslimul Hasan Toufique
 * SPDX-License-Identifier: Apache-2.0
 */

package com.ripp3r.sorahub;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

import java.io.File;

public class BootReceiver extends BroadcastReceiver {
    @Override
    public void onReceive(Context ctx, Intent intent) {
        if (!Intent.ACTION_BOOT_COMPLETED.equals(intent.getAction())) {
            return;
        }
        Script.install(ctx);
        File sh = new File(Script.dir(ctx), "sorahub.sh");
        if (!sh.exists()) {
            return;
        }
        PendingResult done = goAsync();
        new Thread(() -> {
            try {
                Script.installKsud(ctx);
                Script.run("sh " + sh.getAbsolutePath() + " boot");
            } finally {
                done.finish();
            }
        }).start();
    }
}
