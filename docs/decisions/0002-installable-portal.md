# 0002. Installable portal without accounts

## Context

Many residents use the portal on a phone. An app-store application would
need store accounts and separate releases. Accounts on the portal would mean
storing personal data about readers.

## Decision

- The portal is a web application with a manifest (`src/app/manifest.ts`):
  standalone display, home-screen icons including a maskable icon, and
  shortcuts.
- There is no registration, no login and no push notification.

## Consequences

- Installation is optional; every feature works in a plain browser tab.
- The portal keeps no account data about its readers.
- Following a member means returning to the profile; there are no alerts.
