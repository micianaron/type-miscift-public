# Miscift Typing

![Miscift Typing](site/assets/banner.jpg)

Test your typing speed, check accuracy and practise the words you missed.

## Run locally

Open site/index.html directly or serve the static tree with `python3 -m http.server 8424 --bind 127.0.0.1 --directory site` and visit http://127.0.0.1:8424/. Fonts, scripts, icons, illustrations and screenshots are bundled. No build step, API credentials or accounts are required. The preview and source copy intentionally block search indexing.

## Project structure

- [Homepage](site/index.html), [searchable tools](site/tools.html) and [guides](site/guides.html).
- [Tool logic](site/app.js), [language switcher](site/language.js), [navigation](site/navigation.js) and [styles](site/css/).
- [Storage and privacy](site/privacy.html), [licenses](site/license.html) and [component notices](site/credits.txt).
- [Verification and limitations](benchmarks/README.md). Run the local server above, install playwright-core 1.66.1 with Node 22 or later and run `node tests/run.mjs` using Chromium at /usr/bin/chromium. For the [recorded examples](benchmarks/examples.json), run `node tests/cases.mjs` from this directory. Tests use synthetic data and write checks.json and, for QR, a sample PNG.

## Contributors

See the [Miscift team and roles](site/about.html).

## Source

Application code uses the [GNU GPL version 3](LICENSE). See [notices](NOTICE.md). Font, library and icon terms are included separately. Use made-up examples in public reports. Do not claim that a modified copy is an official Miscift service.
