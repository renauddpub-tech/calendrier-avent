#!/usr/bin/env bash
# Construit _site/ : copie le site et ne déchiffre que les jours déjà arrivés (heure de Paris).
set -euo pipefail
: "${AVENT_KEY:?AVENT_KEY manquant}"
YEAR_MONTH="${AVENT_MONTH:-202612}"
TODAY=$(TZ=Europe/Paris date +%Y%m%d)
rm -rf _site && mkdir -p _site/days
cp -r site/. _site/
for f in content/*.enc; do
  [ -e "$f" ] || continue
  n=$(basename "$f" .enc)
  if [ "${FORCE_ALL:-0}" = "1" ] || [ "$TODAY" -ge "${YEAR_MONTH}${n}" ]; then
    # An interactive edition replaces its legacy archive, on the same release date.
    if [ -f "interactive/$n/fiche.json" ]; then
      mkdir -p "_site/days/$n"
      cp -r "interactive/$n/." "_site/days/$n/"
    else
      openssl enc -d -aes-256-cbc -pbkdf2 -iter 200000 -pass env:AVENT_KEY -in "$f" | tar -C _site/days -xf -
    fi
    echo "Jour $n publié"
  else
    echo "Jour $n verrouillé"
  fi
done
python3 - <<'PY'
import json, os, datetime
days = []
for n in sorted(os.listdir("_site/days")):
    p = os.path.join("_site/days", n, "fiche.json")
    if os.path.exists(p):
        d = json.load(open(p, encoding="utf-8"))
        cover = next((b["src"] for b in d["blocks"] if b["t"] == "fig"), None)
        entry = {"num": d["num"], "title": d["title"], "discipline": d["discipline"], "cover": cover}
        if d.get("format") == "interactive":
            entry["format"] = "interactive"
        days.append(entry)
json.dump({"generated": datetime.datetime.now(datetime.timezone.utc).isoformat(), "days": days},
          open("_site/days/index.json", "w", encoding="utf-8"), ensure_ascii=False)
print(len(days), "jour(s) dans l'index")
PY
touch _site/.nojekyll
