# Sora Hub

Kernel manager for the Sora kernel on the Redmi Note 14 Pro 4G (obsidian).

Sora Hub comes in two forms that share the same interface (`webroot/`) and
backend script (`sorahub.sh`):

- **Standalone app** (`app/`): an Android app that the Sora kernel trusts as
  its KernelSU manager. It gets root from the kernel directly and can grant or
  revoke superuser for other apps.
- **KernelSU module** (`build.sh`): a module with a WebUI, for use with any
  KernelSU manager.

## Features

- Live dashboard: battery power, CPU and GPU clocks and load, memory, zRAM,
  temperature and thermal caps
- CPU governor, speed limits and profiles
- I/O scheduler and read-ahead, zRAM size and algorithm, swappiness
- TCP congestion control
- Charging limit, charge current cap, pause charging, battery care and
  overnight charging
- Reapplying saved settings at boot
- KernelSU detection and a superuser list for granting root to apps
  (standalone app)
- Module manager: install module zips with a live log, enable, disable and
  remove modules (installing needs the standalone app)
- Themes, custom backgrounds and solid, frosted or liquid glass card styles
- Update notice in the app when a new build is published
- Sora kernel updates: download a new build, check it against the release,
  then flash it with Sora Hub (after backing up boot and system_dlkm) or save
  it to Downloads; any AnyKernel3 zip can also be flashed from the Modules tab

## Build

Module zip:

    ./build.sh

Standalone app. It needs a JDK (17 or newer), the Android SDK with
`platforms;android-34` and a recent `build-tools`, the Android NDK, and Rust
with the `aarch64-linux-android` target (`rustup target add
aarch64-linux-android`) for building ksud from the KernelSU submodule:

    git submodule update --init

    export ANDROID_HOME=/path/to/android-sdk
    export ANDROID_NDK_HOME=/path/to/android-ndk
    SORAHUB_KEYSTORE=/path/sorahub.jks SORAHUB_KEYPASS=/path/sorahub.pass ./app/build.sh

Each tool path can also be set on its own (`BUILD_TOOLS`, `ANDROID_JAR`,
`D8_JAR`, `SIGNER_JAR`, `CLANG`), and `KSUD` can point at a ksud binary built
elsewhere, see `app/build.sh`.

The app must be signed with APK Signature Scheme v2 only, using the release
key the kernel trusts. KernelSU rejects other signing blocks and certificates
larger than 1024 bytes, so the key is EC P-256.

Both outputs are written to `out/`.

## CI

`.github/workflows/build.yml` checks the scripts and builds the module on every
push and pull request. With the repository secrets `SORAHUB_KEYSTORE_B64`
(the keystore, base64-encoded) and `SORAHUB_KEYPASS` (its password) set, it
also builds and signs the app. Every push to the default branch publishes the
build as a `build-N` release, and the app shows an update notice when one is
newer than itself. Pushing a `v*` tag publishes both as a release.

## Credits

Sora Hub is written from scratch. These projects are what it builds on or
talks to, and what was taken from each:

- [KernelSU](https://github.com/tiann/KernelSU) by weishu (tiann) and
  contributors
  - The kernel side of Sora (KernelSU v3.3.2, GPL-2.0) is what the app talks
    to. `app/jni/soractl.c` is our own code: its structures and command
    numbers were written to match KernelSU's userspace interface headers
    (`uapi/supercall.h`, `uapi/app_profile.h`, GPL-2.0 WITH
    Linux-syscall-note) and were checked against them.
    No KernelSU code is copied into the Sora Hub sources.
  - The way the kernel recognises its manager (package name plus the v2
    signing certificate) is KernelSU's. The Sora kernel adds Sora Hub as a
    second trusted manager in its own tree.
  - ksud, KernelSU's userspace daemon (GPL-3.0), is bundled in the app as
    `libksud.so`. It is built unmodified from the official source, which is
    included as the `external/KernelSU` submodule pinned at the v3.3.2 tag, so
    its full history and authorship are kept. The only build setting we change
    is `KSU_PACKAGE_NAME=com.ripp3r.sorahub`. The app installs it to
    `/data/adb/ksud` the same way the KernelSU manager does (`ksud install`),
    which gives `su` to the apps granted in the Root tab.
  - The module format and the WebUI JavaScript API (`ksu.exec`, `ksu.toast`,
    `ksu.moduleInfo`) are KernelSU's. The standalone app provides the same API
    so one `webroot/` runs in both forms.
- [SUSFS](https://gitlab.com/simonpunk/susfs4ksu) by simonpunk, built into the
  Sora kernel for root hiding. Sora Hub does not use it directly.
- [POX Kernel Manager](https://github.com/POX-project/pox-kernel-manager):
  the idea of a kernel manager app for a custom kernel. No code was taken.
- AOSP build tools (aapt2, d8, zipalign, apksigner, clang) build the app. None
  of them are bundled.

## License

Sora Hub is Apache-2.0, see `LICENSE`. The bundled ksud and the
`external/KernelSU` submodule keep KernelSU's own licenses (GPL-3.0 for ksud).
