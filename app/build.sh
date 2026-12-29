#!/bin/bash
# SPDX-FileCopyrightText: 2026 Taslimul Hasan Toufique
# SPDX-License-Identifier: Apache-2.0

set -euo pipefail

cd "$(dirname "$0")/.."
P=${PREBUILTS:-$HOME/os/prebuilts}
BT=${BUILD_TOOLS:-$P/sdk/tools/linux/bin}
JAR=${ANDROID_JAR:-$P/sdk/current/public/android.jar}
D8_JAR=${D8_JAR:-$P/r8/r8.jar}
SIGNER_JAR=${SIGNER_JAR:-$P/sdk/tools/linux/lib/apksigner.jar}
CLANG=${CLANG:-$P/clang/host/linux-x86/clang-r547379/bin/clang}
export PATH=$P/jdk/jdk21/linux-x86/bin:$PATH

: "${SORAHUB_KEYSTORE:?set SORAHUB_KEYSTORE to the release keystore}"
: "${SORAHUB_KEYPASS:?set SORAHUB_KEYPASS to a file holding the keystore password}"

v=$(sed -n 's/^version=//p' module.prop)
vc=$(sed -n 's/^versionCode=//p' module.prop)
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
(cd "$W/dex" && zip -q ../base.apk classes.dex lib/arm64-v8a/libsoractl.so)

"$BT/zipalign" -f -p 4 "$W/base.apk" "$W/aligned.apk"
java -jar "$SIGNER_JAR" sign --v1-signing-enabled false --v2-signing-enabled true --v3-signing-enabled false --v4-signing-enabled false --ks "$SORAHUB_KEYSTORE" --ks-pass "file:$SORAHUB_KEYPASS" \
	--out "out/SoraHub-$v.apk" "$W/aligned.apk"
java -jar "$SIGNER_JAR" verify "out/SoraHub-$v.apk"
echo "out/SoraHub-$v.apk"
