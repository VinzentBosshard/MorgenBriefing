# Morgenbriefing

Tägliches, verschlüsseltes News-Briefing. Die Webseite läuft über GitHub Pages.

## Aufbau

- `index.html`: die ganze Webseite (Design, Inhaltsverzeichnis, Quiz, Archiv). Sie fragt einmal nach dem Passwort und entschlüsselt die Ausgaben im Browser.
- `data/JJJJ-MM-TT.json`: eine Ausgabe, verschlüsselt (AES-256-GCM, Schlüssel per PBKDF2-SHA256).
- `data/index.json`: Liste der Daten aller Ausgaben (unverschlüsselt, nur die Daten).
- `tools/publish.mjs`: verschlüsselt eine neue Ausgabe und trägt sie ins Archiv ein.

## Neue Ausgabe veröffentlichen

```
MB_PASSWORD=... node tools/publish.mjs /pfad/zur/ausgabe.json
git add data && git commit -m "Ausgabe JJJJ-MM-TT" && git push
```

Die Ausgabe ist eine JSON-Datei mit den Feldern `date`, `front`, `today`, `bern_events`, `headline`, `overview`, `overview_teaser`, `top_articles`, `updates`, `economics`, `quiz`. In `front.summary` und `overview` werden Schlagwörter mit `**...**` fett markiert.

- `tools/read.mjs`: entschlüsselt frühere Ausgaben (für Wiederholungsfragen und um Doppelungen zu vermeiden).
