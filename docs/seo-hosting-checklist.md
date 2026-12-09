# SEO & performance — hosting checklist (Creative Granite)

Code in this repo covers sitemap, robots, canonical, meta, 404, WebP/srcset, font deferral, and cache headers. The items below must be set on the **live host / CDN** — they cannot be fully fixed in Laravel alone.

Canonical / OG already use **`https://www.creativegranite.com`**. Keep www as the primary host.

## 1. Apex → www 301

Redirect all non-www traffic to www over HTTPS.

**Apache (vhost or `.htaccess` at the web root):**

```apache
RewriteEngine On
RewriteCond %{HTTP_HOST} !^www\. [NC]
RewriteRule ^ https://www.%{HTTP_HOST}%{REQUEST_URI} [L,R=301]

RewriteCond %{HTTPS} !=on
RewriteRule ^ https://%{HTTP_HOST}%{REQUEST_URI} [L,R=301]
```

**Cloudflare:** SSL/TLS → Full (strict); Rules → Redirect Rule: `http.host ne "www.creativegranite.com"` → `https://www.creativegranite.com${uri}` (301).

## 2. HTTP/2

Enable HTTP/2 (or HTTP/3) on the TLS vhost / load balancer / Cloudflare. Most managed hosts and Cloudflare enable this by default once HTTPS is active.

## 3. HSTS

After HTTPS + www redirects are confirmed working:

```
Strict-Transport-Security: max-age=31536000; includeSubDomains; preload
```

Cloudflare: SSL/TLS → Edge Certificates → HTTP Strict Transport Security (HSTS) → enable.

## 4. CDN

Put Cloudflare (or similar) in front of origin:

- Proxy DNS (orange cloud) for `www` and apex
- Caching level: Standard; cache static assets aggressively
- Optional: Polish / Image Resizing for further edge compression (WebP already generated in-app)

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

Confirm:

- `https://www.creativegranite.com/sitemap.xml`
- `https://www.creativegranite.com/robots.txt` includes the Sitemap line
- Unknown path returns HTTP **404** (not the homepage)
- Network tab shows WebP (or smaller variants) for hero/gallery images
