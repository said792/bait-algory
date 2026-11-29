#!/bin/bash
# build_apk.sh — بناء تطبيق أندرويد كامل يدوياً بدون Gradle
# التطبيق: الامين لصناعة النجف — com.alameen.najaf — v1.2
set -e

SDK=/home/z/my-project/android-sdk
APP=/home/z/my-project/android/app
BUILD=/home/z/my-project/android/build
OUT_APK=/home/z/my-project/download/AlAmeen-Najaf-v1.2.apk

BT=$SDK/build-tools/34.0.0
PLATFORM=$SDK/platforms/android-34/android.jar

rm -rf $BUILD && mkdir -p $BUILD/obj $BUILD/out

echo "── 1) نسخ النسخة الثابتة إلى assets ──"
rm -rf $APP/assets/www
mkdir -p $APP/assets/www
cp -r /home/z/my-project/app/out/* $APP/assets/www/
# حذف ملفات .txt غير الضرورية (ناتج export)
find $APP/assets/www -name "*.txt" -delete

echo "── 2) aapt2: تجميع الموارد ──"
$BT/aapt2 compile --dir $APP/res -o $BUILD/res.zip

echo "── 3) aapt2: ربط الموارد + الـ manifest ──"
$BT/aapt2 link -o $BUILD/base.apk \
  -I $PLATFORM \
  --manifest $APP/AndroidManifest.xml \
  -R $BUILD/res.zip \
  --auto-add-overlay \
  -A $APP/assets \
  --java $BUILD/gen

echo "── 4) ECJ: ترجمة الكود ──"
java -jar $SDK/ecj.jar -source 8 -target 8 -nowarn \
  -classpath $PLATFORM \
  -d $BUILD/obj \
  $APP/java/com/alameen/najaf/MainActivity.java \
  $BUILD/gen/com/alameen/najaf/R.java

echo "── 5) d8: تحويل إلى dex ──"
$BT/d8 --release --lib $PLATFORM --min-api 24 \
  --output $BUILD/out \
  $(find $BUILD/obj -name "*.class")

echo "── 6) تجميع APK النهائي ──"
cd $BUILD/out
zip -q $BUILD/base.apk classes.dex
cd $BUILD

echo "── 7) zipalign ──"
$BT/zipalign -f 4 $BUILD/base.apk $BUILD/aligned.apk

echo "── 8) التوقيع بمفتاح التوقيع الرسمي ──"
KS=/home/z/my-project/download/alameen-signing.keystore
if [ ! -f $KS ]; then
  keytool -genkeypair -v \
    -keystore $KS \
    -alias alameen \
    -keyalg RSA -keysize 2048 -validity 10950 \
    -storepass alameen2024 -keypass alameen2024 \
    -dname "CN=Al Ameen Najaf, OU=AlAmeen, O=AlAmeen, L=Dakahlia, C=EG" \
    >/dev/null 2>&1
fi

$BT/apksigner sign \
  --ks $KS \
  --ks-key-alias alameen \
  --ks-pass pass:alameen2024 \
  --key-pass pass:alameen2024 \
  --out $OUT_APK \
  $BUILD/aligned.apk

echo "── 9) التحقق ──"
$BT/apksigner verify --print-certs $OUT_APK | head -5
ls -lh $OUT_APK
echo "✅ APK جاهز: $OUT_APK"
