# Archief: Hands-On Labs

Deze map bevat de vijf oude hands-on labs en de bijbehorende lablessen uit de Course Studio. Ze zijn uit de actieve cursus gehaald omdat de quizzen in de lessen voldoende zijn.

## Inhoud

- `lab-01` t/m `lab-05`: de oorspronkelijke labbestanden.
- `index.md`: de oude labindex.
- `lessons-manifest-labs.json`: de lablessen (id 8–12) uit de oude `lessons-manifest.json`.
- `tools/setup_lab05_bundle.py`: de generator voor de kapotte Lab 5-bundel.

## Terugzetten

1. Verplaats de labbestanden terug naar `labs/`.
2. Voeg de lablessen uit `lessons-manifest-labs.json` weer toe aan de `lessons`-array van `references/lessons/lessons-manifest.json`.
3. Zet de lablinks in de modules en README terug (zie de git-historie).
4. Herstel de Labs-sectie in `references/lessons/course-overview.html`.

Deze map begint met een punt, zodat OKF-tools hem overslaan en de labs niet als concepten in de kennisgraaf verschijnen.
