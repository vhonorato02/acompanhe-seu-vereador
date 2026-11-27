# 0004. Offline fallback

The production service worker caches the offline page, icons and eligible static assets. It excludes legislative exports, API responses and live page content from its application cache. Offline navigation displays a connection notice. Keep a regression test for navigation after loss of connectivity and verify that an old dataset cannot be served as fresh.
