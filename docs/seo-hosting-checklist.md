# SEO & performance — hosting checklist (Creative Granite)

Code in this repo covers sitemap, robots, canonical, meta, 404, WebP + safe responsive srcset (via `/image-variants.json`), font deferral, email obfuscation, apex→www redirects in `.htaccess`, cache headers, and HSTS on HTTPS.

**Do not change titles/keywords/meta wording for audit “keyword” fails unless the business asks.** Those are content decisions, not speed fixes.

Canonical / OG use **`https://www.creativegranite.com`**. Keep www as the primary host.

## 1. Apex → www 301

Repo `public/.htaccess` already 301s `creativegranite.com` → `www.creativegranite.com` and forces HTTPS for that host.

Confirm on the live vhost / Cloudflare that the same rule is active (some hosts ignore `.htaccess`).

**Cloudflare:** SSL/TLS → Full (strict); Redirect Rule: apex → `https://www.creativegranite.com${uri}` (301).

## 2. HTTP/2

Enable HTTP/2 (or HTTP/3) on the TLS vhost / load balancer / Cloudflare. Most managed hosts and Cloudflare enable this by default once HTTPS is active.

## 3. HSTS

`.htaccess` sends `Strict-Transport-Security` when HTTPS is on. Also enable in Cloudflare after redirects are verified:

```
Strict-Transport-Security: max-age=31536000; includeSubDomains; preload
```

## 4. CDN

Put Cloudflare (or similar) in front of origin:

- Proxy DNS (orange cloud) for `www` and apex
- Caching level: Standard; cache static assets aggressively
- Optional: Polish / Image Resizing (app already emits WebP + width variants)

## 5. Deploy reminders (app)

After each production deploy:

```bash
php artisan storage:link
php artisan images:optimize
npm ci && npm run build
php artisan config:cache
php artisan route:cache
php artisan view:cache
```

`images:optimize` will:

- Re-encode originals (strips EXIF/metadata)
- Cap very large long edges (disable with `--no-cap`)
- Write WebP siblings + `-800w` / `-1200w` / … variants **only when the source is larger**
- Refresh `/public/image-variants.json` so the frontend never invents missing srcset URLs

Confirm:

- `https://www.creativegranite.com/sitemap.xml`
- `robots.txt` includes the Sitemap line
- Unknown path returns HTTP **404** (not the homepage)
- Network tab shows WebP (or smaller variants) for hero/gallery images
- `https://creativegranite.com/` 301 → `https://www.creativegranite.com/`
