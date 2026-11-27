# 0004. Offline fallback without cached data

This record supersedes the part of [0002](0002-installable-portal.md) that
left out a service worker.

## Context

An installed portal that shows a browser error when the connection drops looks
broken. A service worker that caches pages or data, however, could show an
old figure as if it were current.

## Decision

- The service worker (`public/sw.js`, registered only in production) caches
  the offline page, icons, the emblem and built static assets.
- Navigations always go to the network with `cache: "no-store"`. When the
  network fails, the offline page is shown.
- Data files, API responses and page content are never cached by the
  service worker.

## Consequences

- Offline, the reader sees a clear notice, never stale data.
- `e2e/pwa.spec.ts` checks this. Changing what the worker caches requires
  changing that test and this record.
- Changing `VERSION` in `public/sw.js` discards old caches on activation.
