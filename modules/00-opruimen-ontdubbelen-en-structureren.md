---
type: Course Module
title: "Introductie: De Grote Schoonmaak — Eerst Opruimen, Ontdubbelen en Structureren"
description: Waarom een betrouwbare kennisbank altijd begint met oude ballast schrappen, dubbele documenten samenvoegen en logisch ordenen—en hoe OKF helpt om dat opgeschoonde resultaat netjes te houden zonder je brondata aan te raken.
tags: [voorbereiding, opschonen, ontdubbelen, structureren, les-0, praktijk]
generated: { by: "antigravity/gemini-4", at: "2026-12-07T19:44:00Z" }
sources:
  - id: okf-spec-v03
    resource: https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md
    title: Open Knowledge Format (OKF) v0.3 Specificatie
    author: "team:okf-authors"
x-okfcourse-module: "00"
x-okfcourse-duration: "35m"
---

# Introductie: De Grote Schoonmaak — Eerst Opruimen, Ontdubbelen en Structureren

## Leerdoelen

- Je herkent oude ballast, dubbele versies en rommelige bestandsnamen.
- Je kunt een gedeelde map inventariseren, opschonen en logisch structureren.
- Je weet waarom je brondata blijft staan en hoe OKF het opgeruimde resultaat helpt vasthouden.

## Waarom we beginnen bij de introductie (vóórdat we naar OKF kijken!)

Wie in de praktijk een kennisbank voor mensen en AI opzet, ontdekt op de allereerste middag meteen één gouden waarheid:

> **Als je een rommelige berg oude en dubbele bestanden voorziet van nette etiketten, heb je nog steeds rommel—alleen nu met een net etiket erop.**

Voordat je ook maar één bestand in het **Open Knowledge Format (OKF)** zet, hoort er een onmisbare voorbereidende stap plaats te vinden: **de grote schoonmaak van je bestaande informatie**.

In deze **introductie** doorlopen we precies dat praktische proces in vier overzichtelijke stappen:
1. **Inventariseren** *(wat er rondzwerft)*
2. **Oude ballast wegdoen** *(wat echt achterhaald of dood is, neem je niet mee)*
3. **Ontdubbelen** *(van meerdere bijna-dezelfde versies naar één duidelijke waarheid)*
4. **Goed structureren** *(een rustige mappen- en naamgevingsstructuur bouwen)*

> **Visueel overzicht:** bekijk de [proceskaart van chaos naar netjes](../proces.html) — de vier schoonmaakstappen plus de OKF-laag, in één oogopslag.

---

## Stap 1: Inventariseren (Wat zweeft er eigenlijk rond?)

In bijna elk team groeit informatie door de jaren heen organisch uit tot een doolhof. Denk aan een gedeelde netwerkschijf, Google Drive of SharePoint-map vol bestanden zoals:

```text
Gedeelde-Map/
├── Klantenlijst_2022_OUD.xlsx
├── Uitleg_Omzet_v2.docx
├── Uitleg_Omzet_v2_DEFINITIEF.docx
├── Uitleg_Omzet_Sanne_nieuwste(1).docx
├── Kopie van Werkinstructie_Facturen.pdf
├── Aantekeningen_overleg_maart_2021.txt
└── Diverse_losse_notities/
```

Als je een nieuwe collega—of een AI-hulp zoals ChatGPT—op deze map loslaat, gaat het gegarandeerd mis. De AI weet niet dat `DEFINITIEF` ouder is dan `Sanne_nieuwste(1)`, en behandelt een achterhaald overlegverslag uit 2021 alsof het vandaag nog steeds beleid is.

Net als wanneer je een overvolle voorraadkast gaat opruimen, begin je daarom met **eerst te inventariseren wat je hebt**.

---

## Stap 2: Oude data en achterhaalde ballast wegdoen

Veel teams durven nooit iets weg te gooien, uit angst dat iemand het ooit nog nodig heeft. Het gevolg is dat 60% van een kennisbank bestaat uit informatie over systemen, producten of werkafspraken die al jaren niet meer bestaan.

Maak eventueel een grote backup voor je begint.

Bij de **start** van je nieuwe kennisbank maak je daarom een scherp onderscheid:

| Soort oude informatie | Wat doe je ermee in de introductie? | Waarom? |
| :--- | :--- | :--- |
| **Echt dood & achterhaald** *(bijv. handleiding van software die in 2022 is uitgezet, oude kladversies, verlopen tijdelijke acties)* | **Weglaten uit je nieuwe kennisbank!** *(Zet het hooguit buiten beeld in een los historisch archiefmapje, nooit tussen je actieve kennis.)* | Wat er niet in zit, kan ook nooit per ongeluk door een collega of AI als huidige waarheid worden aangezien. |
| **Recent vervangen begrip waar mensen nog wel op zoeken** *(bijv. een oude naam van een afdeling of rekenwijze die vorige maand veranderde)* | **Kort verwijsbriefje bewaren** *(later in OKF met een wegwijzer naar de nieuwe pagina).* | Alleen bewaren als mensen of oude linkjes nog op de oude term zoeken; anders gewoon schrappen! |

**Vuistregel:** Twijfel je of iets over een halfjaar nog relevant is, en gebruikt niemand het nu? Neem het **niet** mee je schone kennisbank in. Minder bestanden van hoge kwaliteit verslaan altijd honderden twijfelgevallen.

---

## Stap 3: Ontdubbelen — Van meerdere versies naar één bron van waarheid

Na het weggooien van oude rommel kom je het tweede grote probleem tegen: **dubbele en net-niet-gelijke informatie**.

Vaak staat hetzelfde onderwerp op drie of vier plekken beschreven:
* In een Word-document van twee jaar geleden staat dat de maandelijkse omzet *inclusief* opstartkosten is.
* In een e-mail van vorige herfst schrijft Sanne dat opstartkosten *niet meer* meetellen.
* Op een wiki-pagina staat de helft van beide verhalen.

### Hoe ontdubbel je goed?
1. **Groepeer op onderwerp, niet op bestand:** Leg alle losse stukjes die over *"Maandelijkse Omzet"* gaan naast elkaar.
2. **Los tegenstrijdigheden nú op met mensen:** Een AI kan niet voor jou beslissen of het Word-document of het mailtje van Sanne gelijk heeft. Vraag het één keer na bij de eigenaar (Sanne!), stel vast wat vandaag de enige juiste afspraak is, en schrijf die helder op.
3. **Hanteer de regel: één onderwerp = één plek (*Single Source of Truth*):**
   Schrijf dezelfde uitleg **nooit** op drie verschillende pagina's opnieuw op. Als drie werkprocessen allemaal gebruikmaken van dezelfde klantenlijst, maak je **één pagina** over die klantenlijst, en verwijs je vanuit de drie werkprocessen met een klikbare link naar die ene pagina.[^okf-spec-v03] Verandert de klantenlijst later? Dan hoef je het maar op één plek aan te passen!

---

## Stap 4: Goed structureren — Een rustige ladekast bouwen

Nu je alleen nog actuele én ontdubbelde onderwerpen over hebt, geef je ze een logische, voorspelbare structuur. Denk aan een goed ingedeelde ladekast: elke lade bevat één soort informatie, en elk mapje heeft een duidelijke naam.

```mermaid
flowchart LR
    Chaos["Chaos vóór de introductie:<br/>• Omzet_v2_DEF.docx<br/>• Kopie omzet(1).txt<br/>• Oud_systeem_2021.pdf<br/>• Klanten_nieuwste.xlsx"] --> Clean["Introductie: schoonmaak:<br/>1. Oude ballast weg<br/>2. Dubbele versies samengevoegd<br/>3. Eén bestand per onderwerp"]
    Clean --> Neat["Schone Structuur (Klaar voor Les 1!):<br/>kennisbank/<br/>├── begrippen/maandelijkse-omzet.md<br/>├── tabellen/klanten.md<br/>└── stappenplannen/nieuwe-klant.md"]
```

### Vier praktische afspraken voor een strakke structuur
1. **Verdeel in een paar herkenbare hoofdmappen:** Maak het niet te diep of ingewikkeld. Drie tot vijf duidelijke mappen op soort—zoals `begrippen/`, `tabellen/`, `stappenplannen/` en `rekenregels/`—zijn bijna altijd genoeg.
2. **Eén onderwerp per tekstbestand:** Stop niet twintig losse onderwerpen in één eindeloos verzameldocument van veertig pagina's. Kleine, afgebakende bestanden van één onderwerp zijn veel makkelijker bij te houden én veel preciezer te lezen voor een AI.[^okf-spec-v03]
3. **Schone, tijdloze bestandsnamen:**
   * Gebruik kleine letters en koppeltekens: `maandelijkse-omzet.md` in plaats van `Maandelijkse Omzet (Definitief v3)!!.md`.
   * Zet **geen versienummers of woorden als `nieuw` of `definitief`** in een bestandsnaam—want `klanten-nieuw.md` is over twee jaar vanzelf oud!
4. **Kies alvast gewone platte tekst (Markdown `.md`):** Door Word- en PDF-silobestanden om te zetten naar simpele leesbare tekst met kopjes en lijstjes, leg je de perfecte rode loper uit voor OKF.

---

## Laat AI helpen

Na de eerste inventarisatie kun je AI vragen om hetzelfde werk nog eens systematisch te doen. Dat is geen vervanging van je eigen controle, maar een snelle tweede ronde. Gebruik bijvoorbeeld deze vier opdrachten:

1. **Inventariseer:** *"Loop alle bestanden in deze map na en maak een overzicht van onderwerp, type, laatste wijziging en mogelijke duplicaten."*
2. **Ruim oude, ongebruikte data op:** *"Wijs bestanden aan die aantoonbaar verouderd of niet meer gebruikt zijn, en stel voor welke je niet meeneemt naar de nieuwe kennisbank."*
3. **Ontdubbel:** *"Wijs dubbele of bijna-dubbele documenten aan en stel per onderwerp één definitieve versie voor."*
4. **Maak filenamen beter:** *"Stel tijdloze bestandsnamen voor zonder 'nieuw', 'definitief' of versienummers."*

> **Tip:** vraag de AI om eerst een backup te maken of om niets te verwijderen zonder jouw akkoord.

---

## Waar OKF je bij deze schoonmaak mee helpt

Je zou denken: OKF is pas de laatste stap—het etiket dat je op een opgeruimde map plakt. Maar OKF helpt juist ook om het **resultaat van de schoonmaak vast te houden**.

- **Eén inhoudsopgave (`index.md`).** Een nieuwe collega of AI-hulp ziet meteen welke onderwerpen er zijn en opent alleen wat nodig is. Zo blijft je opgeschoonde map ook na honderd bestanden overzichtelijk.
- **Eén wijzigingsdagboek (`log.md`).** Je ziet in één oogopslag wat er nieuw is, wat veranderd is en wat verouderd is verklaard. Opruimen wordt daardoor geen eenmalige actie, maar iets wat je bijhoudt.
- **Eén onderwerp per bestand, met gewone links.** Een dossier verwijst naar de juiste persoon, een persoon naar het juiste mailarchief, en een metriek naar de tabel waar hij uit komt. Je schrijft niets dubbel op.
- **Bronnen hoef je niet te kopiëren.** Je kunt vanuit een kenniskaart verwijzen naar een mailarchief, een dossier of een origineel PDF-document. OKF legt vast waar de informatie vandaan komt en of iemand hem al heeft nagekeken.
- **Mail, dossiers en personen kun je met elkaar verbinden.** Een archief met tienduizenden e-mails hoeft niet in je kennisbank te worden gedupliceerd. Er komt één kaart die uitlegt waar het archief staat, hoe je erin zoekt en welke dossiers en personen erbij horen. De e-mails blijven waar ze zijn; OKF legt de verbinding en de herkomst vast.

> **Praktijkvoorbeeld:** Stel dat je al je zakelijke e-mail wilt ontsluiten. Dan maak je geen kopie van elke mail. Je maakt een kaart over het mailarchief, verwijst naar de zoekindex en koppelt de belangrijkste dossiers en personen. Een AI kan daarna gericht zoeken, terwijl jij precies kunt zien waar elk antwoord vandaan komt.

Belangrijk: OKF neemt de menselijke beslissing niet over. **Jij** bepaalt wat verouderd is en wat de juiste werkafspraak is. OKF zorgt ervoor dat die beslissing zichtbaar blijft, zodat een collega of AI hem later kan terugvinden en controleren.

**Belangrijk:** Na de initiële schoonmaak kan AI je helpen om de data goed te beheren.

### Je brondata blijven waar ze zijn

OKF is geen nieuwe opslagplaats voor je bestanden. Het is een **kennislaag bovenop je brondata**. Kort gezegd: **OKF blijft van je brondata af.**

- Je mailarchief, dossiers, spreadsheets en PDF's blijven precies waar ze staan.
- OKF verplaatst, hernoemt of verwijdert niets.
- Nieuwe bestanden toevoegen of oude verwijderen doe je gewoon in je eigen programma's, zoals je gewend bent.
- OKF legt alleen vast **welke kennis** er in die bronnen zit, waar ze te vinden is en hoe betrouwbaar ze is—en maakt die kennis goed bereikbaar voor AI.

Zie het als een catalogus in een bibliotheek: de boeken blijven in de kast staan, maar de catalogus vertelt je welk boek je nodig hebt en waar het staat. Verandert de inhoud van een boek, dan werk je de catalogus bij—je hoeft het boek niet te verplaatsen.

Daarom kun je gerust blijven werken zoals je gewend bent. Voeg je een nieuw dossier toe? Dan maak je een kenniskaart en zet je hem in de inhoudsopgave. Verwijder je een bron? Dan markeer je de kaart als verouderd of haal je hem weg. De brondata zelf blijft onaangeroerd.

---

## De brug naar Les 1: Schoon gemaakt—en hoe *houd* je het nu schoon?

Als je deze vier stappen van de **introductie** hebt gezet (precies zoals je in de praktijk als allereerste doet!), heb je al 50% van de winst binnen: de oude rommel is weg, dubbelingen zijn opgelost en alles staat netjes geordend per onderwerp.

Maar dan komt de volgende uitdaging: **hoe voorkom je dat deze schone map over een halfjaar wéér een onoverzichtelijke rommelmap wordt—zeker als collega's én AI-assistenten er dagelijks in gaan meeschrijven en meelezen?**

Precies dáár neemt [Les 1: Introductie tot het Open Knowledge Format (OKF)](01-why-okf-and-architecture.md) het stokje over: door op elk van jouw opgeschoonde bestanden een slim, vast **OKF-etiket** te plakken!

---

## Korte zelfcheck van de introductie

1. **Waarom heeft het geen zin om direct OKF-etiketten te plakken op een onopgeruimde schijf vol oude documenten?**
   *Omdat tegenstrijdige en achterhaalde informatie met een net etiket erop nog steeds verwarrende en foute antwoorden oplevert—voor zowel mensen als AI.*
2. **Je vindt drie documenten die allemaal op een iets andere manier uitleggen wat een 'Actieve Klant' is. Wat doe je in de introductie?**
   *Je stemt met de inhoudelijk eigenaar af wat vandaag de enige juiste definitie is, voegt het samen tot één bestand (`actieve-klant.md`), en gooit de dubbele versies weg.*
3. **Waarom is `omzet-definitief-v3.md` een onhandige bestandsnaam?**
   *Omdat versienummers en woorden als 'definitief' in bestandsnamen verouderen en opnieuw voor kopieën (`v4`, `v5`) zorgen; gebruik liever één stabiele onderwerpnaam zoals `maandelijkse-omzet.md`.*
4. **Je wilt AI vragen om oude, ongebruikte bestanden op te ruimen. Wat doe je eerst?**
   *Je maakt eerst een grote backup, zodat je altijd terug kunt. Daarna laat je AI inventariseren, oude data aanwijzen, ontdubbelen en betere filenamen voorstellen.*


## Wat je nu kunt

- Je hebt een rommelige map omgezet in een schone kennisbank.
- Je hebt oude data weggelaten, dubbelingen samengevoegd en mappen benoemd.
- Je weet dat OKF de schoonmaak vasthoudt zonder je brondata te verplaatsen.

[^okf-spec-v03]: Open Knowledge Format (OKF) v0.3 Specificatie
