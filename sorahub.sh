#!/system/bin/sh
# SPDX-FileCopyrightText: 2026 Taslimul Hasan Toufique
# SPDX-License-Identifier: Apache-2.0

R=${SORAHUB_ROOT:-}
CPU=$R/sys/devices/system/cpu
BAT=$R/sys/class/power_supply/battery
USB=$R/sys/class/power_supply/usb
GED=$R/sys/kernel/ged/hal

rd() {
	[ -r "$1" ] && head -n 1 "$1" 2>/dev/null
}

kv() {
	printf '%s=%s\n' "$1" "$2"
}

stats() {
	kv cap "$(rd $BAT/capacity)"
	kv status "$(rd $BAT/status)"
	kv uv "$(rd $BAT/voltage_now)"
	kv ua "$(rd $BAT/current_now)"
	kv btemp "$(rd $BAT/temp)"
	kv full "$(rd $BAT/charge_full)"
	kv tlevel "$(rd $BAT/charge_control_limit)"
	kv tmax "$(rd $BAT/charge_control_limit_max)"
	kv usb "$(rd $USB/online)"
	for c in $CPU/cpu[0-9]*; do
		[ -d "$c/cpufreq" ] && kv "f${c##*cpu}" "$(rd $c/cpufreq/scaling_cur_freq)"
	done
	for p in $CPU/cpufreq/policy*; do
		kv "${p##*/}" "$(rd $p/related_cpus)|$(rd $p/cpuinfo_max_freq)"
	done
	kv gpu "$(rd $GED/current_freqency)"
	kv gload "$(rd $GED/gpu_utilization)"
	awk '/^(MemTotal|MemAvailable|SwapTotal|SwapFree):/ { sub(":", "", $1); print $1 "=" $2 }' $R/proc/meminfo 2>/dev/null
	t=0
	for z in $R/sys/class/thermal/thermal_zone*; do
		case "$(rd $z/type)" in
		*cpu*|soc_max)
			v=$(rd $z/temp)
			[ -n "$v" ] && [ "$v" -gt "$t" ] 2>/dev/null && t=$v
			;;
		esac
	done
	kv ctemp "$t"
}

case "$1" in
stats) stats ;;
*) echo "usage: ${0##*/} stats" >&2; exit 2 ;;
esac
