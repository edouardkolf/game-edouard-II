#!/bin/bash
# Fabrique l'application Android avec les outils d'Ubuntu, sans Android Studio :
#   apt-get install aapt apksigner zipalign dalvik-exchange android-sdk-platform-23 default-jdk-headless
# Usage : CLE=/chemin/cle.jks MOT=motdepasse android/fabrique.sh sortie.apk
# La clé doit rester la même d'une version à l'autre : sinon le téléphone refuse la mise à jour et les parties sont perdues.
# À chaque version donnée, augmenter versionCode dans AndroidManifest.xml.
set -euo pipefail
ici=$(cd "$(dirname "$0")" && pwd); sortie=$(realpath -m "$1"); t=$(mktemp -d); trap 'rm -rf "$t"' EXIT
sdk=/usr/lib/android-sdk/platforms/android-23/android.jar
mkdir -p "$t"/{assets,gen,classes}
cp -r "$ici/../jeu" "$t/assets/jeu"
aapt package -f -m -J "$t/gen" -M "$ici/AndroidManifest.xml" -S "$ici/res" -A "$t/assets" -I "$sdk" -F "$t/brut.apk"
javac -nowarn -Xlint:-options -encoding UTF-8 -source 8 -target 8 -bootclasspath "$sdk" -d "$t/classes" $(find "$ici/src" "$t/gen" -name '*.java')
dalvik-exchange --dex --min-sdk-version=24 --output="$t/classes.dex" "$t/classes"
(cd "$t" && aapt add brut.apk classes.dex > /dev/null)
zipalign -f -p 4 "$t/brut.apk" "$t/droit.apk"
apksigner sign --ks "$CLE" --ks-pass "pass:$MOT" --out "$sortie" "$t/droit.apk"
rm -f "$sortie.idsig"
apksigner verify "$sortie" && ls -la "$sortie"
