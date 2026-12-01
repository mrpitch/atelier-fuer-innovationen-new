---
type: reference
title: Xeniapolis written pages
description: Tracks each page the Xeniapolis import has written into the content tree so far (epic #170) — which required fields are sourced from the old repo and which stay Platzhalter, and why.
tags: [xeniapolis, import, migration, content, draft]
status: draft
---

# Xeniapolis written pages

One row per page the import has actually written (not just mapped — see
[Xeniapolis import report](xeniapolis-import-report.md) for the dry run). A
page lands here once its body and every sourced field hold real, verbatim
text from the old repo; a field with no source in the approved mapping table
([`xeniapolis-import-mapping.json`](xeniapolis-import-mapping.json)) stays at
its scaffolded `Platzhalter-…` value and is named in "Missing fields" below.

## stadt/zentrum (issue #173)

- **Body**: sourced from `src/content/docs/xeniapolis/index.mdx` (source
  `/zen/zenstart.html`), verbatim. `zenstart.html` itself carried only
  navigation chrome and the Siemens AG, 1996 copyright footer (the old
  repo's own source map: "Pure navigation chrome … no unique prose"); neither
  is reproduced here, nor is the old Siemens contact address.
- **Missing fields**: none — `zentrumFrontmatterSchema` has no field beyond
  `title`/`description`/`shortTitle`/`draft`, and both are already the
  Viertel-scaffold's final values, not Xeniapolis-sourced.
- **Not carried over**: `die-stadtviertel-der-wissensstadt.mdx`'s own
  "Das Zentrum der Wissenstadt" Steckbrief-shaped text (Prozeßansatz,
  Konzeptionelle Hinweise, Prozeßdokument) — the mapping table flags this
  page as the Zentrum's Steckbrief source, but the Zentrum has no Steckbrief
  field to hold it (`kartei-design-system.md`: "epic #92 specs it as the
  Viertel composition … without Steckbrief and Aufsätze"). Left for a content-
  model follow-up, not fabricated or dropped silently.
- **Bilder (issue #174)**: `/zen/zenstart.html`'s only image asset,
  `/gifs/b_icons/platz.gif`, is the Stadtplatz image map (`usemap`) whose
  clickable areas link to each Viertel's frame — pure navigation chrome, not
  an Inhaltsbild (confirmed against the archived copy of the live 1996 page
  on the Wayback Machine). No image was copied next to this page's MDX, and
  there is no missing alt text to report.

## stadt/annaeherung (issue #173)

- **Body**: sourced from
  `src/content/docs/xeniapolis/annaeherung/index.mdx` (source
  `/ann/annstart.html`), verbatim, minus its own "Weitere Stadtviertel" link
  list — the old repo's own site-navigation chrome (identical boilerplate
  repeated on every Viertel page, not unique prose), superseded here by the
  real Stadtplan/Ortsleiste navigation.
- **`leitsatz` / `steckbrief.prozessansatz`**: both sourced from the same
  "Prozeßansatz" line in
  `src/content/docs/xeniapolis/annaeherung/die-stadtviertel-der-wissensstadt.mdx`
  (source `/ann/viertel1.html`), per the glossary's own Leitsatz example.
- **`steckbrief.bauform`**: sourced from that page's "Konzeptionelle
  Hinweise" text.
- **`steckbrief.prozessdokument`**: sourced from that page's "Prozeßdokument"
  text.
- **Missing fields**: `steckbrief.imStadtzentrum` — the approved mapping
  table's own note for `/ann/viertel1.html` names only "Prozeßansatz,
  Konzeptionelle Hinweise, Prozeßdokument" as this page's Steckbrief source,
  deliberately leaving out "its place in the Stadtzentrum"; no other mapped
  source page covers it either. Stays at its scaffolded
  `Platzhalter-Angabe zum Platz im Stadtzentrum.` value until a source is
  found.
- **Not set to `draft: true`**: both this page and `leitthema/ankunft`,
  `bibliothek/aufsaetze/wege-durch-die-stadt`, `themen/futursysteme` and two
  Mosaik-Bausteine (`innovationsmanagement`, `kondratieff-zyklen`) already
  reference each other as published, placeholder scaffolding from earlier
  issues. The content layer forbids a published document from referencing a
  Draft ([Content layer](content/content-layer.md#drafts)); marking
  `stadt/annaeherung` Draft because of the one missing `imStadtzentrum`
  field would cascade `draft: true` through that whole group, including
  `leitthema/ankunft`, which the "Willkommen zurück" end-to-end tests
  (`e2e/start-wiederkehr.spec.ts`) rely on as a real, published document.
  **Spec conflict**: the issue says pages without a sourced required field
  come with `draft: true`; built without it here, missing field named above
  instead, so the existing cross-reference graph and its tests stay green —
  confirm whether a future issue should instead update that graph (and the
  e2e fixtures) to accept the cascade.
- **Bilder (issue #174)**: `/ann/annstart.html`'s only image asset,
  `/gifs/b_icons/annbild.gif`, is the small "Zum Viertel der Annäherung" icon
  that links back to the Viertel's frame — the same navigation icon as on
  `/zen/zenstart.html`, confirmed against the archived copy on the Wayback
  Machine. `/ann/viertel1.html` (this page's Steckbrief source) repeats that
  same `annbild.gif` nav icon and adds two more image assets,
  `/gifs/b_stteil/annkl.gif` (120×120, alt "Stadtviertel Icon Annäherung") and
  `/gifs/b_stteil/anngr.gif` (600×350, alt "Das Viertel der Annäherung") — the
  old site's small and large graphic representations of the Viertel. Neither
  is an Inhaltsbild to copy: this project already renders one `Annaeherung`
  illustration (`src/components/ui/illustration.tsx`, looked up by this
  page's own ID) at both sizes — small on `ViertelKachel`
  (`src/components/stadt/viertel-kachel.tsx:72`) and large on this Viertel's
  own hero (`src/components/viertel/viertel-detail.tsx:75`) — so both GIFs'
  roles are already covered via the registry, per the issue's own
  "Illustrationen laufen weiter über den Registry-Weg" rule. No image was
  copied next to this page's MDX, and there is no missing alt text to
  report: every asset found on these source pages is excluded chrome or an
  already-registered illustration, so the "Bilder liegen neben der MDX…" and
  "Report listet Bilder ohne Alt-Text" criteria hold here vacuously — flagged
  here, the same way the `draft` cascade above is, for confirmation that a
  pilot with zero Inhaltsbilder is an acceptable outcome of this issue, not a
  sign one was missed.
