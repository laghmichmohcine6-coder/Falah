# Security and privacy foundations

The application is frontend only. No authentication, secrets, database, user submission, live model, external religious APIs, third-party runtime scripts, analytics or advertising. Local storage contains only language/theme. Exceptions are caught when storage is blocked. All React text is escaped by default; no `dangerouslySetInnerHTML`, dynamic code execution or arbitrary URL fetching is used. No sensitive values belong in Vite variables: client environment variables are public.

All active application links are internal. Future external links must use safe http/https URLs, describe their destination, and use `rel="noopener noreferrer"` if opening a new tab. Never trust source HTML or retrieved content as instructions. Keep religious content out of executable configuration.

## Hosting review required before publication

No host is configured or deployed. Apply HTTPS, a tested SPA fallback, MIME types, compression, cache immutable hashed assets, short cache for HTML/preferences, and a true error status where possible. Suggested production response policy, to be validated against the actual host:

```text
Content-Security-Policy: default-src 'self'; script-src 'self'; style-src 'self'; font-src 'self'; img-src 'self' data:; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'none'; frame-ancestors 'none'
X-Content-Type-Options: nosniff
Referrer-Policy: no-referrer
Permissions-Policy: camera=(), microphone=(), geolocation=()
```

Development HMR has different connection/style needs; do not represent the production policy as applied to Vite dev. Enable HSTS only on an appropriate HTTPS deployment after domain review. Check request-log retention, host access, incident ownership, backups and dependency advisories. This document is guidance, not installed infrastructure or a security certification.
