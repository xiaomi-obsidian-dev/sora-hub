#!/system/bin/sh
# SPDX-FileCopyrightText: 2026 Taslimul Hasan Toufique
# SPDX-License-Identifier: Apache-2.0

R=${SORAHUB_ROOT:-}
CPU=$R/sys/devices/system/cpu
BAT=$R/sys/class/power_supply/battery
USB=$R/sys/class/power_supply/usb
GED=$R/sys/kernel/ged/hal
BLK=$R/sys/block
RA_OK="128 256 512 1024 2048"
Z=$BLK/zram0
ZDEV=${ZDEV:-/dev/block/zram0}
VM=$R/proc/sys/vm
NET=$R/proc/sys/net/ipv4
DATA=$R/data/adb/sora-hub
CONF=$DATA/settings.conf

if [ -n "$KSH_VERSION" ]; then
	say() { print -r -- "$1"; }
else
	say() { printf '%s\n' "$1"; }
fi

rv() {
	l=
	[ -r "$1" ] && { IFS= read -r l < "$1"; } 2>/dev/null
	[ -n "$l" ]
}

rd() {
	rv "$1" && say "$l"
}

kv() {
	say "$1=$2"
}

kvf() {
	rv "$2"
	say "$1=$l"
}

mem() {
	while read -r k v _; do
		case "$k" in
		MemTotal:|MemAvailable:|SwapTotal:|SwapFree:) say "${k%:}=$v" ;;
		esac
	done < $R/proc/meminfo 2>/dev/null
}

stats() {
	kvf cap $BAT/capacity
	kvf status $BAT/status
	kvf uv $BAT/voltage_now
	kvf ua $BAT/current_now
	kvf btemp $BAT/temp
	kvf full $BAT/charge_full
	kvf tlevel $BAT/charge_control_limit
	kvf tmax $BAT/charge_control_limit_max
	kvf usb $USB/online
	for c in $CPU/cpu[0-9]*; do
		[ -d "$c/cpufreq" ] && kvf "f${c##*cpu}" $c/cpufreq/scaling_cur_freq
	done
	for p in $CPU/cpufreq/policy*; do
		kv "${p##*/}" "$(rd $p/related_cpus)|$(rd $p/cpuinfo_max_freq)"
	done
	kvf gpu $GED/current_freqency
	kvf gload $GED/gpu_utilization
	mem
	t=0
	for z in $R/sys/class/thermal/thermal_zone*; do
		rv $z/type
		case "$l" in
		*cpu*|soc_max)
			rv $z/temp && [ "$l" -gt "$t" ] 2>/dev/null && t=$l
			;;
		esac
	done
	kv ctemp "$t"
}

inlist() {
	for x in $2; do
		[ "$x" = "$1" ] && return 0
	done
	return 1
}

wr() {
	[ -w "$1" ] || return 1
	printf '%s' "$2" > "$1" 2>/dev/null
}

get() {
	for p in $CPU/cpufreq/policy*; do
		n=${p##*policy}
		kvf "gov.$n" $p/scaling_governor
		kvf "govs.$n" $p/scaling_available_governors
		kvf "min.$n" $p/scaling_min_freq
		kvf "max.$n" $p/scaling_max_freq
		kvf "freqs.$n" $p/scaling_available_frequencies
	done
	for q in $BLK/sd*/queue $BLK/mmcblk[0-9]/queue; do
		[ -r "$q/scheduler" ] || continue
		d=${q%/queue}
		d=${d##*/}
		kvf "io.$d" $q/scheduler
		kvf "ra.$d" $q/read_ahead_kb
	done
	if [ -r "$Z/comp_algorithm" ]; then
		kvf zalg $Z/comp_algorithm
		kvf zsize $Z/disksize
	fi
	kvf swap $VM/swappiness
	kvf tcp $NET/tcp_congestion_control
	kvf tcps $NET/tcp_available_congestion_control
	[ -e "$DATA/keep" ] && kv keep 1 || kv keep 0
	if [ -w "$BAT/smart_chg" ]; then
		v=
		while read -r k x; do
			[ "$k" = chgstop ] && v=$x
		done < "$CONF" 2>/dev/null
		kv chgstop "${v:-100}"
	fi
	[ -r "$BAT/night_charging" ] && kvf night $BAT/night_charging
	[ -r "$BAT/input_suspend" ] && kvf pause $BAT/input_suspend
	if [ -r "$BAT/smart_batt" ]; then
		rv $BAT/smart_batt && [ "$l" -gt 0 ] 2>/dev/null && kv care 1 || kv care 0
	fi
	[ -r "$BAT/fcc_limit" ] && kvf fcc $BAT/fcc_limit
	while read -r k v _; do
		[ "$k" = MemTotal: ] && { kv memkb "$v"; break; }
	done < $R/proc/meminfo 2>/dev/null
}

zram_set() {
	alg=${1%.*}
	gb=${1##*.}
	case "$gb" in ''|*[!0-9]*) return 1 ;; esac
	mem=$(awk '/^MemTotal:/ { print $2 }' $R/proc/meminfo 2>/dev/null)
	[ "$gb" -ge 1 ] && [ $((gb * 1048576)) -le "$((mem + 1048576))" ] || return 1
	inlist "$alg" "$(tr -d '[]' < $Z/comp_algorithm)" || return 1
	if grep -q "^$ZDEV " $R/proc/swaps 2>/dev/null; then
		swapoff "$ZDEV" || return 1
	fi
	wr $Z/reset 1
	wr $Z/comp_algorithm "$alg" || return 1
	wr $Z/disksize "$((gb * 1073741824))" || return 1
	mkswap "$ZDEV" >/dev/null 2>&1 || return 1
	swapon "$ZDEV" 2>/dev/null || return 1
}

io_all() {
	n=0
	for q in $BLK/sd*/queue $BLK/mmcblk[0-9]/queue; do
		[ -r "$q/scheduler" ] || continue
		case "$1" in
		io)
			inlist "$2" "$(tr -d '[]' < $q/scheduler)" || return 1
			wr $q/scheduler "$2" || return 1
			;;
		ra)
			wr $q/read_ahead_kb "$2" || return 1
			;;
		esac
		n=$((n + 1))
	done
	[ $n -gt 0 ]
}

set1() {
	k=$1
	v=$2
	case "$k" in
	gov.*|min.*|max.*)
		n=${k#*.}
		case "$n" in ''|*[!0-9]*) return 1 ;; esac
		p=$CPU/cpufreq/policy$n
		[ -d "$p" ] || return 1
		case "$k" in
		gov.*)
			inlist "$v" "$(rd $p/scaling_available_governors)" || return 1
			wr $p/scaling_governor "$v"
			;;
		min.*)
			inlist "$v" "$(rd $p/scaling_available_frequencies)" || return 1
			wr $p/scaling_min_freq "$v"
			;;
		max.*)
			inlist "$v" "$(rd $p/scaling_available_frequencies)" || return 1
			wr $p/scaling_max_freq "$v"
			;;
		esac
		;;
	io)
		io_all io "$v"
		;;
	ra)
		inlist "$v" "$RA_OK" || return 1
		io_all ra "$v"
		;;
	zram)
		[ -r "$Z/comp_algorithm" ] || return 1
		zram_set "$v"
		;;
	tcp)
		inlist "$v" "$(rd $NET/tcp_available_congestion_control)" || return 1
		wr $NET/tcp_congestion_control "$v"
		;;
	chgstop)
		case "$v" in ''|*[!0-9]*) return 1 ;; esac
		[ "$v" -ge 50 ] && [ "$v" -le 100 ] || return 1
		if [ "$v" -eq 100 ]; then
			wr $BAT/smart_chg $(((v << 16) | 0x10))
		else
			wr $BAT/smart_chg $(((v << 16) | 0x11))
		fi
		;;
	night|pause|care)
		case "$v" in 0|1) ;; *) return 1 ;; esac
		case "$k" in
		night) wr $BAT/night_charging "$v" ;;
		pause) wr $BAT/input_suspend "$v" ;;
		care) wr $BAT/smart_batt $((v * 100)) ;;
		esac
		;;
	fcc)
		case "$v" in ''|*[!0-9]*) return 1 ;; esac
		[ "$v" -eq 0 ] || { [ "$v" -ge 500 ] && [ "$v" -le 10000 ]; } || return 1
		wr $BAT/fcc_limit "$v"
		;;
	swap)
		case "$v" in ''|*[!0-9]*) return 1 ;; esac
		[ "$v" -le 200 ] || return 1
		wr $VM/swappiness "$v"
		;;
	*)
		return 1
		;;
	esac
}

remember() {
	mkdir -p "$DATA" || return
	{ grep -v "^$1 " "$CONF" 2>/dev/null; printf '%s %s\n' "$1" "$2"; } > "$CONF.tmp" && mv "$CONF.tmp" "$CONF"
}

keep() {
	mkdir -p "$DATA" || return 1
	case "$1" in
	1) : > "$DATA/keep" ;;
	0) rm -f "$DATA/keep" ;;
	*) return 1 ;;
	esac
}

boot() {
	[ -r "$CONF" ] || return 0
	if [ -e "$DATA/keep" ]; then
		set -- $(cat "$CONF")
	else
		set -- $(grep -E "^(chgstop|night|care|fcc) " "$CONF")
	fi
	SAVE=0 set_all "$@" > "$DATA/boot.log" 2>&1
}

set_all() {
	rc=0
	while [ $# -ge 2 ]; do
		if [ "$1" = keep ]; then
			keep "$2" && kv keep ok || { kv keep fail; rc=1; }
		elif set1 "$1" "$2"; then
			[ "${SAVE:-1}" = 1 ] && [ "$1" != pause ] && remember "$1" "$2"
			kv "$1" ok
		else
			kv "$1" fail
			rc=1
		fi
		shift 2
	done
	return $rc
}

kflash() {
	z=$1
	[ -f "$z" ] || { say "! Kernel zip not found"; return 1; }
	[ "$(getprop ro.product.device)" = obsidian ] || { say "! This phone is not a Redmi Note 14 Pro 4G (obsidian)"; return 1; }
	t=$R/data/local/tmp/sorahub-kernel
	rm -rf "$t"
	mkdir -p "$t" && unzip -o -q "$z" META-INF/com/google/android/update-binary -d "$t" 2>/dev/null
	[ -f "$t/META-INF/com/google/android/update-binary" ] || { rm -rf "$t"; say "! Not a flashable kernel zip"; return 1; }
	s=$(getprop ro.boot.slot_suffix)
	b=$R/sdcard/Download/SoraHub/backup/$(date +%Y%m%d-%H%M%S)
	mkdir -p "$b" || { say "! Cannot create $b"; return 1; }
	: > "$b/SHA256SUMS"
	say "- Backing up the current kernel to $b"
	for p in $R/dev/block/by-name/boot$s $R/dev/block/mapper/system_dlkm$s; do
		n=${p##*/}
		[ -e "$p" ] || { rm -rf "$t"; say "! $p not found"; return 1; }
		dd if="$p" of="$b/$n.img" bs=1048576 2>/dev/null || { rm -rf "$t"; say "! Backing up $n failed"; return 1; }
		h=$(sha256sum < "$p")
		[ "$(sha256sum < "$b/$n.img")" = "$h" ] || { rm -rf "$t"; say "! Backup of $n does not match the partition"; return 1; }
		say "${h%% *}  $n.img" >> "$b/SHA256SUMS"
		say "  $n: ${h%% *}"
	done
	say "- Running the kernel installer"
	{ sh "$t/META-INF/com/google/android/update-binary" 3 1 "$z" 2>&1; say "rc=$?" > "$t/rc"; } | while IFS= read -r l; do
		case "$l" in
		ui_print) ;;
		"ui_print "*) say "${l#ui_print }" ;;
		*) say "$l" ;;
		esac
	done
	rc=$(cat "$t/rc" 2>/dev/null)
	rm -rf "$t"
	[ "$rc" = rc=0 ]
}

case "$1" in
stats) stats ;;
get) get ;;
set) shift; set_all "$@" ;;
boot) boot ;;
kflash) kflash "$2" ;;
*) echo "usage: ${0##*/} stats|get|set key value...|boot|kflash zip" >&2; exit 2 ;;
esac
