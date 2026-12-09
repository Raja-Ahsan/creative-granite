<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Page not found — Creative Granite &amp; Design</title>
    <meta name="robots" content="noindex">
    <meta name="description" content="The page you requested could not be found. Explore Creative Granite &amp; Design countertops, materials, and services in Utah.">
    <style>
        :root { color-scheme: light; }
        * { box-sizing: border-box; }
        body {
            margin: 0;
            min-height: 100vh;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 2rem 1.25rem;
            background: #f4efe6;
            color: #1f1a14;
            font-family: Georgia, "Times New Roman", serif;
        }
        .wrap { max-width: 40rem; text-align: center; }
        .eyebrow {
            letter-spacing: 0.22em;
            text-transform: uppercase;
            font-size: 0.7rem;
            color: rgba(31, 26, 20, 0.55);
            font-family: system-ui, sans-serif;
        }
        h1 {
            margin: 1rem 0 0.75rem;
            font-size: clamp(2rem, 5vw, 3.25rem);
            line-height: 1;
            text-transform: uppercase;
            letter-spacing: -0.02em;
        }
        p {
            margin: 0 auto 1.75rem;
            max-width: 32rem;
            font-family: system-ui, sans-serif;
            font-weight: 300;
            line-height: 1.6;
            color: rgba(31, 26, 20, 0.72);
        }
        nav {
            display: flex;
            flex-wrap: wrap;
            gap: 0.75rem;
            justify-content: center;
        }
        a {
            display: inline-flex;
            align-items: center;
            gap: 0.5rem;
            padding: 0.85rem 1.25rem;
            border: 1px solid rgba(31, 26, 20, 0.2);
            border-radius: 999px;
            text-decoration: none;
            color: #1f1a14;
            font-family: system-ui, sans-serif;
            font-size: 0.7rem;
            letter-spacing: 0.18em;
            text-transform: uppercase;
        }
        a.primary {
            background: #1f1a14;
            color: #f4efe6;
            border-color: #1f1a14;
        }
    </style>
</head>
<body>
    <main class="wrap">
        <div class="eyebrow">404</div>
        <h1>Page not found</h1>
        <p>Sorry — that page does not exist or may have moved. Use the links below to continue exploring Creative Granite &amp; Design.</p>
        <nav aria-label="Helpful links">
            <a class="primary" href="{{ url('/') }}">Home</a>
            <a href="{{ url('/services') }}">Services</a>
            <a href="{{ url('/work') }}">Work</a>
            <a href="{{ url('/products') }}">Products</a>
            <a href="{{ url('/contact') }}">Contact</a>
        </nav>
    </main>
</body>
</html>
