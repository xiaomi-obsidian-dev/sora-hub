#!/bin/bash
# SPDX-FileCopyrightText: 2026 Taslimul Hasan Toufique
# SPDX-License-Identifier: Apache-2.0

set -euo pipefail

cd "$(dirname "$0")/.."
SDK=${ANDROID_HOME:-${ANDROID_SDK_ROOT:-}}
BT=${BUILD_TOOLS:-$(ls -d "$SDK"/build-tools/*/ 2>/dev/null | sort -V | tail -n 1)}
BT=${BT%/}
JAR=${ANDROID_JAR:-$SDK/platforms/android-34/android.jar}
D8_JAR=${D8_JAR:-$BT/lib/d8.jar}
SIGNER_JAR=${SIGNER_JAR:-$BT/lib/apksigner.jar}
CLANG=${CLANG:-${ANDROID_NDK_HOME:-}/toolchains/llvm/prebuilt/linux-x86_64/bin/clang}
for f in "$BT/aapt2" "$BT/zipalign" "$JAR" "$D8_JAR" "$SIGNER_JAR" "$CLANG"; do
	[ -e "$f" ] || { echo "missing $f: set ANDROID_HOME and ANDROID_NDK_HOME" >&2; exit 1; }
done

: "${SORAHUB_KEYSTORE:?set SORAHUB_KEYSTORE to the release keystore}"
: "${SORAHUB_KEYPASS:?set SORAHUB_KEYPASS to a file holding the keystore password}"

v=${SORAHUB_VERSION:-$(sed -n 's/^version=//p' module.prop)}
vc=${SORAHUB_VERSION_CODE:-$(sed -n 's/^versionCode=//p' module.prop)}
W=out/apk
rm -rf "$W"
mkdir -p "$W/assets" "$W/classes" "$W/gen" "$W/dex" "$W/dex/lib/arm64-v8a"

cp -r webroot "$W/assets/webroot"
cp sorahub.sh "$W/assets/sorahub.sh"

"$BT/aapt2" compile --dir app/res -o "$W/res.zip"
"$BT/aapt2" link -I "$JAR" --manifest app/AndroidManifest.xml -A "$W/assets" \
	--java "$W/gen" --min-sdk-version 30 --target-sdk-version 34 \
	--version-code "$vc" --version-name "$v" -o "$W/base.apk" "$W/res.zip"

javac -nowarn -Xlint:-options -source 8 -target 8 -bootclasspath "$JAR:$BT/core-lambda-stubs.jar" -d "$W/classes" \
	$(find app/src "$W/gen" -name '*.java')

java -cp "$D8_JAR" com.android.tools.r8.D8 --release --min-api 30 --lib "$JAR" --output "$W/dex" $(find "$W/classes" -name '*.class')
"$CLANG" --target=aarch64-linux-android30 -Os -ffreestanding -fno-builtin -fno-stack-protector -fno-pic \
	-nostdlib -static -s -Wl,-e,_start -Wl,--build-id=none -Wall -Werror \
	-o "$W/dex/lib/arm64-v8a/libsoractl.so" app/jni/soractl.c
KSUD=${KSUD:-}
if [ -z "$KSUD" ]; then
	K=external/KernelSU
	[ -f "$K/userspace/ksud/Cargo.toml" ] || { echo "missing $K: run git submodule update --init" >&2; exit 1; }
	(
		set +u
		. "$K/.github/scripts/setup-rust-build.sh" aarch64-linux-android 26
		KSU_PACKAGE_NAME=com.ripp3r.sorahub CARGO_TARGET_DIR="$PWD/out/ksud" \
			cargo build -q --release --target aarch64-linux-android --manifest-path "$K/userspace/ksud/Cargo.toml"
	)
	KSUD=out/ksud/aarch64-linux-android/release/ksud
fi
cp "$KSUD" "$W/dex/lib/arm64-v8a/libksud.so"
(cd "$W/dex" && zip -q ../base.apk classes.dex lib/arm64-v8a/libsoractl.so lib/arm64-v8a/libksud.so)

"$BT/zipalign" -f -p 4 "$W/base.apk" "$W/aligned.apk"
java -jar "$SIGNER_JAR" sign --v1-signing-enabled false --v2-signing-enabled true --v3-signing-enabled false --v4-signing-enabled false --ks "$SORAHUB_KEYSTORE" --ks-pass "file:$SORAHUB_KEYPASS" \
	--out "out/SoraHub-$v.apk" "$W/aligned.apk"
java -jar "$SIGNER_JAR" verify "out/SoraHub-$v.apk"
echo "out/SoraHub-$v.apk"
