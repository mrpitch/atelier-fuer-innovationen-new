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

## The remaining 7 Viertel (issue #175)

`stadt/maerkte-kooperation`, `stadt/kontexte`, `stadt/inszenierung`,
`stadt/zukunft`, `stadt/wertschoepfung`, `stadt/potenziale`, `stadt/fuehrung`.

- **Body**: sourced from each Viertel's own startpage in the old repo per the
  approved mapping table (`/mar/marstart.html` →
  `src/content/docs/xeniapolis/maerkte/idee-kontakt-begegnungen.mdx`,
  `/kon/konstart.html` → `.../kontexte/index.mdx`, `/ins/insstart.html` →
  `.../inszenierung/index.mdx`, `/zuk/zukstart.html` → `.../zukunft/index.mdx`,
  `/wer/werstart.html` → `.../wertschoepfung/index.mdx`,
  `/pot/potstart.html` → `.../potenziale/index.mdx`, `/fue/fuestart.html` →
  `.../fuehrung/index.mdx`), verbatim, each minus its own "Weitere
  Stadtviertel" link list (the same repeated nav-chrome boilerplate dropped
  for `stadt/annaeherung` above).
- **`leitsatz` / `steckbrief.prozessansatz`**: both sourced from the same
  "Prozeßansatz" line in
  `src/content/docs/xeniapolis/annaeherung/die-stadtviertel-der-wissensstadt.mdx`
  (the `/ann/viertel2.html`–`/ann/viertel8.html` rows, each flagged in the
  mapping table as "Quelle der Steckbrief-Felder des Viertels"), per the
  glossary's own Leitsatz example — which is in fact `stadt/kontexte`'s own
  Prozeßansatz sentence ("Erweiterte, kontextuelle Orientierungen haben
  konsensstiftende Wirkung."), confirming the same pairing rule the pilot
  used for `stadt/annaeherung`.
- **`steckbrief.bauform`**: sourced from each Viertel's own "Konzeptionelle
  Hinweise" text on that same page.
- **`steckbrief.prozessdokument`**: sourced from each Viertel's own
  "Prozeßdokument" text there (stopping before "Gestaltungsschwerpunkt für
  die Konzeption von Wissensstädten", whose own Konzept/Angebote/Perspektive
  text belongs to the startpage body instead, same split as the pilot).
  `stadt/zukunft` stops one paragraph earlier still: the source's
  "Prozeßdokument" text ends "Beiträge zur Gestaltung des Themenparks EXPO
  2000", the only number found in any of the 7 pages' frontmatter blocks —
  against "Nummern und URLs stehen nie in der Frontmatter". That sentence is
  dropped from the frontmatter field; it stays in the startpage body
  verbatim, [sic] typo included, as the bolded line under this page's own
  "Gestaltungsschwerpunkt für die Konzeption von Wissensstädten" heading
  (the source's "Perspektive:" line for this Viertel, a near-duplicate of
  the "Prozeßdokument:" one with "des Themenparks" run together as
  "desThemenparks").
- **Missing fields (all 7)**: `steckbrief.imStadtzentrum` — the mapping
  table's own note for every `/ann/viertelN.html` row names only
  "Prozeßansatz, Konzeptionelle Hinweise, Prozeßdokument" as source, the same
  omission already recorded for `stadt/annaeherung` above. Stays at its
  scaffolded `Platzhalter-Angabe zum Platz im Stadtzentrum.` value.
- **Not set to `draft: true`**: each of the 7 has exactly one Kapitel
  (`src/content/leitthema/*/index.mdx`) whose `viertelId` is a required,
  published reference to it, plus a Rundgang Station under
  `rundgaenge/besuch-im-zentrum/` referencing it via `ortId`;
  `stadt/inszenierung` additionally has the Aufsatz
  `bibliothek/aufsaetze/raeume-und-bedeutung`. Marking any of them Draft for
  the one missing `imStadtzentrum` field would fail the build the same way
  the annaeherung cascade would (above). **Spec conflict**: built without
  `draft: true` here too, missing field named above instead, for the same
  reason and awaiting the same confirmation.
- **Not carried over**: two sections that read as the old repo's own
  migration notes about itself, not transcribed 1996 Xenia prose (no
  `[sic]`, correct modern spelling, and each names the old repo's own
  internal file or folder) — `stadt/zukunft`'s former "Nicht migrierte
  Unterseiten" heading (about `zuk/zukstart.html`'s two dead links, already
  covered by that project's own `baustelle.html` handling) and the second
  paragraph of `stadt/inszenierung`'s "Präsentationen und Medienspiegel"
  section (about `ins/insstart.html`'s Medienspiegel/Präsentationen links
  having gone to `xeniapolis/archiv/` in that other project, a path that
  doesn't exist in this one). The heading and its first, genuinely
  Xenia-voiced paragraph stay on `stadt/inszenierung`.
- **Bilder (issue #174's own judgement call about Wayback evidence
  continues to apply here)**: six of the seven startpages
  (`marstart.html`, `insstart.html`, `zukstart.html`, `werstart.html`,
  `potstart.html`, `fuestart.html`, confirmed against the live
  `xeniapolis.de` source and `xeniapolis-source-map.json`'s own `assets`
  list) carry exactly one image each, the same small "Zum Viertel der X"
  nav icon pattern as `annbild.gif`/`platz.gif` above (`marbild.gif`,
  `insbild.gif`, `zukbild.gif`, `werbild.gif`, `potbild.gif`,
  `fuebild.gif`) — not an Inhaltsbild, already covered by this project's
  Illustration registry the same way. No image was copied next to any of
  these six pages' MDX.

  `konstart.html` is the exception: besides its own nav icon
  (`konbild.gif`), it carries a second, content-sized (399×297) image,
  `/gifs/b_64er/ewtotal.gif`, placed under the page's own "Präsentation zum
  Thema" heading — a real Inhaltsbild the old repo's own transcription of
  this page dropped entirely (its `kontexte/index.mdx` has no "Präsentation"
  section at all). Copied next to `stadt/kontexte`'s MDX as
  `eine-welt-fuer-morgen.gif` and embedded right after the intro paragraph.
  The source page gives it no `ALT` attribute, so its alt text stays the
  scaffolded `Platzhalter-Alt-Text für die Präsentation zum Thema „Eine Welt
für morgen“` — the one Alt-Text-Lücke this issue's report criterion
  expects.
