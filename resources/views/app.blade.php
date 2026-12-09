<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="csrf-token" content="{{ csrf_token() }}">
    @php
        $defaultMetaTitle = 'Utah Countertops | Creative Granite & Design';
        $defaultMetaDescription = 'Premium granite, quartz, marble & quartzite countertops in Utah. Precision fabrication and thoughtful design for kitchens, baths, fireplaces and beyond.';
        $resolvedTitle = $metaTitle ?? $defaultMetaTitle;
        $resolvedDescription = $metaDescription ?? $defaultMetaDescription;
        $canonicalUrl = $canonicalUrl ?? url()->current();
    @endphp
    <title>{{ $resolvedTitle }}</title>
    <meta name="description" content="{{ $resolvedDescription }}">
    <meta name="author" content="Creative Granite & Design">
    <link rel="canonical" href="{{ $canonicalUrl }}">
    <meta name="google-site-verification" content="BvqtYPuCEWRIhWPWHyxMtZ-YyEurWXDA50VjT5ZT1ts" />

    <!-- Google Tag Manager (idle + delayed — stays out of LCP / TBT window) -->
    <script>
        window.dataLayer = window.dataLayer || [];
        function gtag(){dataLayer.push(arguments);}
        window.addEventListener('load', function () {
            var boot = function () {
                var s = document.createElement('script');
                s.async = true;
                s.src = 'https://www.googletagmanager.com/gtm.js?id=GTM-T2V98GLP';
                document.head.appendChild(s);
                gtag('js', new Date());
            };
            if ('requestIdleCallback' in window) {
                requestIdleCallback(function () { setTimeout(boot, 4000); }, { timeout: 8000 });
            } else {
                setTimeout(boot, 5000);
            }
        });
    </script>
    <!-- End Google Tag Manager -->

    <!-- Open Graph / Facebook -->
    <meta property="og:title" content="{{ $resolvedTitle }}">
    <meta property="og:description" content="{{ $resolvedDescription }}">
    <meta property="og:type" content="website">
    <meta property="og:url" content="{{ $canonicalUrl }}">
    <meta property="og:site_name" content="Creative Granite">

    <!-- Facebook Share Image -->
    <meta property="og:image" content="https://www.creativegranite.com/storage/site/9M3QVnLQTnfSQZX6oc7hLGj5G8PZvyjAAQdPa3S1.jpg">
    <meta property="og:image:secure_url" content="https://www.creativegranite.com/storage/site/9M3QVnLQTnfSQZX6oc7hLGj5G8PZvyjAAQdPa3S1.jpg">
    <meta property="og:image:type" content="image/jpeg">
    <meta property="og:image:width" content="1200">
    <meta property="og:image:height" content="630">
    <meta property="og:image:alt" content="Creative Granite &amp; Design countertops">

    <!-- Locale -->
    <meta property="og:locale" content="en_US">

    <!-- Twitter / X -->
    <meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:title" content="{{ $resolvedTitle }}">
    <meta name="twitter:description" content="{{ $resolvedDescription }}">
    <meta name="twitter:image" content="https://www.creativegranite.com/storage/site/9M3QVnLQTnfSQZX6oc7hLGj5G8PZvyjAAQdPa3S1.jpg">
    <meta name="twitter:image:alt" content="Creative Granite &amp; Design countertops">

    @php
        $faviconUrl = \App\Models\SiteSetting::faviconUrl();
        $faviconType = \App\Models\SiteSetting::faviconMimeType();
    @endphp
    <link rel="icon" href="{{ $faviconUrl }}" type="{{ $faviconType }}">
    <link rel="shortcut icon" href="{{ $faviconUrl }}" type="{{ $faviconType }}">
    <link rel="apple-touch-icon" href="{{ $faviconUrl }}">
    @php
        $heroSrc = $siteContent['heroSlides'][0]['src'] ?? null;
        // Payload already points at compact WebP; prefer that exact URL for preload = LCP match.
        $heroPreload = is_string($heroSrc) && $heroSrc !== ''
            ? app(\App\Services\ImageOptimizationService::class)->preferredPreloadUrl($heroSrc, 800)
            : null;
    @endphp
    @if (!empty($heroPreload))
        <link rel="preload" as="image" href="{{ $heroPreload }}" fetchpriority="high"@if(str_ends_with(strtolower((string) $heroPreload), '.webp')) type="image/webp"@endif>
    @endif
    {{-- Do not preload the logo: original can be ~1MB; header uses a compact WebP instead. --}}
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link rel="dns-prefetch" href="https://www.googletagmanager.com">
    <link rel="preload" as="style" href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500&display=swap" onload="this.onload=null;this.rel='stylesheet'">
    <noscript><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500&display=swap"></noscript>
    @if (filled(config('services.adobe_fonts.kit')))
        <link rel="preload" as="style" href="https://use.typekit.net/{{ config('services.adobe_fonts.kit') }}.css" onload="this.onload=null;this.rel='stylesheet'">
        <noscript><link rel="stylesheet" href="https://use.typekit.net/{{ config('services.adobe_fonts.kit') }}.css"></noscript>
    @endif
    @viteReactRefresh
    @vite(['resources/css/site.css', 'resources/js/site.tsx'])
    <script>
        window.__SITE_CONTENT__ = @json($siteContent ?? []);
        window.__SITE_PAGE__ = @json($page ?? 'home');
        window.__SITE_SERVICE__ = @json($service ?? null);
        window.__SITE_SERVICE_GUIDE__ = @json($serviceGuide ?? null);
    </script>

    @verbatim
    <script type="application/ld+json">
    {
      "@context": "https://schema.org",
      "@type": "Organization",
      "name": "Creative Granite & Design",
      "alternateName": "Creative Granite",
      "url": "https://www.creativegranite.com/",
      "logo": "https://www.creativegranite.com/storage/site/17sCIu13C8hxHt6VXmfyBFCrwgGKp76eTtRhQGdF.png",
      "contactPoint": {
        "@type": "ContactPoint",
        "telephone": "801.886.0204",
        "contactType": "customer service",
        "areaServed": "US",
        "availableLanguage": "en"
      },
      "sameAs": [
        "https://www.facebook.com/CreativeGraniteDesign/",
        "https://www.instagram.com/creativegraniteanddesign/",
        "https://www.linkedin.com/company/creative-granite-&-design"
      ]
    }
    </script>

    <script type="application/ld+json">
    {
      "@context": "https://schema.org/",
      "@type": "WebSite",
      "name": "Creative Granite & Design",
      "url": "https://www.creativegranite.com/",
      "potentialAction": {
        "@type": "SearchAction",
        "target": "https://www.creativegranite.com/{search_term_string}",
        "query-input": "required name=search_term_string"
      }
    }
    </script>

    <script type="application/ld+json">
    {
      "@context": "https://schema.org",
      "@type": "LocalBusiness",
      "name": "Creative Granite & Design",
      "image": "https://www.creativegranite.com/storage/site/iYVvFBg8Y6mvPpJZXYWeXBhYPlq3DZ5hf84SVycR.png",
      "@id": "https://www.creativegranite.com/",
      "url": "https://www.creativegranite.com/",
      "telephone": "801.886.0204",
      "address": {
        "@type": "PostalAddress",
        "streetAddress": "1998 N Redwood Rd",
        "addressLocality": "Salt Lake City",
        "addressRegion": "UT",
        "postalCode": "84116",
        "addressCountry": "US"
      },
      "geo": {
        "@type": "GeoCoordinates",
        "latitude": 40.8115002,
        "longitude": -111.9376702
      },
      "openingHoursSpecification": {
        "@type": "OpeningHoursSpecification",
        "dayOfWeek": [
          "Monday",
          "Tuesday",
          "Wednesday",
          "Thursday",
          "Friday"
        ],
        "opens": "08:00",
        "closes": "17:00"
      }
    }
    </script>
    @endverbatim
</head>
<body style="margin:0;background:#1a1814;">
    <!-- Google Tag Manager (noscript) -->
    <noscript>
        <iframe src="https://www.googletagmanager.com/ns.html?id=GTM-T2V98GLP" height="0" width="0" style="display:none;visibility:hidden"></iframe>
    </noscript>
    <!-- End Google Tag Manager (noscript) -->
    <div id="app" data-page="{{ $page ?? 'home' }}">
        {{-- Static LCP shell: paints before React hydrates. Replaced when the SPA mounts. --}}
        @if (($page ?? 'home') === 'home' && !empty($heroPreload))
            <div
                class="ssr-hero"
                style="position:relative;height:86svh;min-height:28rem;overflow:hidden;background:#1a1814;"
                aria-hidden="true"
            >
                <img
                    src="{{ $heroPreload }}"
                    alt=""
                    width="800"
                    height="533"
                    fetchpriority="high"
                    decoding="async"
                    style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:center 70%;transform:scale(1.05);"
                >
                <div style="position:absolute;inset:0;background:linear-gradient(to bottom,rgba(26,24,20,.8),rgba(26,24,20,.55),rgba(26,24,20,.75));"></div>
            </div>
        @endif
    </div>
</body>
</html>
