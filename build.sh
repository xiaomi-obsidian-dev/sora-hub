#!/bin/sh
# SPDX-FileCopyrightText: 2026 Taslimul Hasan Toufique
# SPDX-License-Identifier: Apache-2.0
set -eu
cd "$(dirname "$0")"
v=$(sed -n 's/^version=//p' module.prop)
mkdir -p out
rm -f "out/SoraHub-$v.zip"
zip -qr9 "out/SoraHub-$v.zip" module.prop LICENSE $(ls -d service.sh sorahub.sh webroot 2>/dev/null)
echo "out/SoraHub-$v.zip"
