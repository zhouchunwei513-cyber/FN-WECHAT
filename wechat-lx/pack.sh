#!/bin/bash
set -e
R=/vol3/@appshare/fn-deepseek-harness/DS1/wechat-lx
PK=/tmp/pk12
VER=$(awk -F= '/^version/{gsub(/ /,"",$2);print $2}' $R/manifest)
rm -rf $PK; mkdir -p $PK
cd $R/app
find . -name __pycache__ -type d -exec rm -rf {} + 2>/dev/null || true
tar czf $PK/app.tgz ui vm sidecar
SUM=$(md5sum $PK/app.tgz | awk '{print $1}')
cp $R/manifest $PK/manifest
printf '\n' >> $PK/manifest
printf 'checksum              = %s\n' "$SUM" >> $PK/manifest
tar czf $R/dist/wechat-$VER-x86.fpk -C $PK manifest app.tgz -C $R cmd config wizard ICON.PNG ICON_256.PNG
echo app_tgz_md5=$SUM
ls -l $R/dist/wechat-$VER-x86.fpk
md5sum $R/dist/wechat-$VER-x86.fpk
