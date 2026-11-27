# 0001. Institutional identity and equal treatment

## Context

The portal publishes figures about elected officials. Readers must know who
publishes it, where the records come from, and that no member is favoured.

## Decision

- The project is called **Acompanhe seu Vereador**.
- It is published by **Observatório Social do Brasil – Pindamonhangaba**, part
  of the Observatório Social do Brasil network. The legal name, CNPJ, address,
  contact and network links live in one place, `src/lib/site.ts`, and every
  page, file and request header reads them from there.
- The Municipal Council of Pindamonhangaba is named as the source of every
  legislative record, and each record links to its official page.
- Every member gets the same profile, the same metrics and the same portrait
  treatment (see
  [../reference/interface-principles.md](../reference/interface-principles.md)).

## Consequences

- Changing the publisher's details is a one-file change.
- The portal has no per-member customisation, highlight or sponsored content.
- A fork for another city must change `src/lib/site.ts` before deploying.
