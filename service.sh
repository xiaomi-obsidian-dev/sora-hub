#!/system/bin/sh
# SPDX-FileCopyrightText: 2026 Taslimul Hasan Toufique
# SPDX-License-Identifier: Apache-2.0

MODDIR=${0%/*}

until [ "$(getprop sys.boot_completed)" = 1 ]; do
	sleep 2
done
sleep 10
sh "$MODDIR/sorahub.sh" boot
