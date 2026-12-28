# Week 4 Review Addendum

## Gayathri V

B.E. CSE (Cybersecurity), currently pursuing, 2025-2029.

## What was reviewed

Campus Feed supports account registration, login, shared text posts, likes, and comments. The assignment report was refreshed to include supplied student details, current verification results and the original project scope. This review records the checks made before GitHub upload.

## Fixes and improvements

Browser login and logout now work when localStorage is blocked. Bearer token formatting is checked strictly. Standard HTTP security headers, per-process authentication/API rate limits, bounded database startup waits, graceful shutdown, and database readiness checks were added. The original user interface and core routes were preserved.

## Verified results

The frontend production build passed. Node's test runner reported 12 tests passed and zero failures. Tests include the original eight API cases and real MongoDB registration, shared posts, concurrent duplicate-like prevention, comments, and data retained after an API restart and database reconnect. Invalid targets, malformed authorization and disconnected-database readiness were checked.

Chromium browser checks passed for two users sharing a post, liking and unliking, commenting, reloading, restoring login, rejecting a wrong password, and operating with blocked localStorage. Desktop, tablet and mobile layouts were checked at 1440, 768 and 375 pixels with no horizontal overflow or JavaScript page errors. The screenshots in docs/screenshots were refreshed from a real temporary MongoDB demo.

## Deployment and remaining details

Repository: https://github.com/gayathrivenugopal07/Week-4

Local MongoDB integration was verified; no personal Atlas cluster or public hosting account was configured. Public deployment remains pending. Demo data disappears when the temporary database stops. The application still needs HTTPS, appropriate deployment settings and operational controls for public use. Rate limits use process memory, tokens remain in browser storage when available, and sign-out does not revoke an issued token. Roll number, institution, evaluator and submission date were not supplied and have not been invented.
