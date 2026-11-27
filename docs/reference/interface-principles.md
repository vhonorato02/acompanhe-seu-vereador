# Interface principles

These rules govern every page of the portal. A change that breaks one of them
needs a decision record in [../decisions/](../decisions/README.md) first.

## Journeys

The portal is built around three questions a resident brings:

1. **Find a local request.** "Who asked for the street on my block to be
   repaired?" Search, the neighbourhood pages and the lists answer it.
2. **Follow a member.** "What has my council member filed this year?" The
   member profile answers it.
3. **Verify a claim.** "Is it true that this member filed 300 requests?" Every
   number links to the list it counts, and every record links to the
   council's official page.

Search, profiles and neighbourhoods are different entries into the same
records. Opening the list behind a count keeps the period and filters that
produced the count, so the list has the same number of items as the figure.

The editorial test for any page: a reader who opens a request for a street
repair must be able to say who asked, what was asked and where to check the
official record. Whether the repair was done requires separate evidence, and
the page must not suggest otherwise.

## Equal treatment of members

- Every member has the same profile layout, the same metrics and a portrait
  with the same treatment. Official portraits are shown in their original
  colours.
- Comparisons between members use the same scale, the same period and the
  same document types.
- Default order is alphabetical. No page ranks members by volume without
  saying what is counted.
- Party and board role are the current ones and are labelled as such.

## Wording

- Distinguish a **request** (indicação, requerimento), a **bill** (projeto) and
  an **enacted measure** (lei, resolução, decreto). A request records that
  someone asked; it is not a result.
- Volume is not quality. Pages that show counts say so.
- Derived information (topic, neighbourhood, recipient) is labelled as
  derived from the text of the summary, with a link to the rules on
  `/metodologia`.
- Interface text is Brazilian Portuguese, plain and without jargon. Local
  examples use places and situations from Pindamonhangaba.

## Charts and numbers

- Each chart states its unit, period and denominator.
- Each chart has a textual or tabular alternative carrying the same values,
  reachable by keyboard.
- Each bar or point that represents a count links to the list behind it.
- Source attribution sits next to the record or figure, not only in the
  footer.

## Links and sharing

- Search and filter state lives in the URL, so a shared link reproduces the
  same list.
- Invalid URL parameters are dropped, never an error page.
- Every page has its own title, description, canonical URL and share image
  identifying the project and the municipality.

## Accessibility

The target is WCAG 2.2 level AA. The end-to-end suite (`e2e/quality.spec.ts`)
runs axe on the main routes in light and dark themes and checks the skip
link, heading order, 200% zoom and the theme menu. Before a release that
touches the interface, also check by hand:

- keyboard order and visible focus on desktop and on a 360 px screen;
- the app menu: opening, closing with `Esc`, and the theme choices
  (Claro, Escuro, Automático);
- loading, empty, error and offline states with a screen reader;
- long member names and long summaries;
- both colour schemes and the print stylesheet.

## Privacy by design

- No account, no registration, no push notification.
- Summaries that expose private residents are withheld (see
  [../data-format.md](../data-format.md#withheld-summaries)).
