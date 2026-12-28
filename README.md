# Miscift Typing

[Open Miscift Typing](https://type.miscift.com/) · [All tools](https://type.miscift.com/tools) · [Guides](https://type.miscift.com/guides) · [Benchmarks](https://type.miscift.com/benchmarks) · [Public source](https://github.com/micianaron/type-miscift-public) · [Release downloads](https://github.com/micianaron/type-miscift-public/releases)

![Miscift Typing](site/assets/banner.jpg)

Practice typing with timed tests, custom passages, number drills, home row exercises and local score history.

Start with a 30-second round. Repeat the same passage for a longer session and compare accuracy as well as words per minute.

## 8 tools

- [Typing speed test](https://type.miscift.com/typing-speed-test)
- [15 second typing test](https://type.miscift.com/15-second-typing-test)
- [30 second typing test](https://type.miscift.com/30-second-typing-test)
- [Three minute typing test](https://type.miscift.com/three-minute-typing-test)
- [Custom typing passage](https://type.miscift.com/custom-typing-passage)
- [Number typing practice](https://type.miscift.com/number-typing-practice)
- [Home row practice](https://type.miscift.com/home-row-practice)
- [Typing history](https://type.miscift.com/typing-history)

The keyboard label records the layout used for a test. Change your actual keyboard layout in the operating system.

## Run locally

From the repository root, run `python3 -m http.server 8424 --bind 127.0.0.1 --directory site` and open http://127.0.0.1:8424/. No build step or API key is required.

The public source uses noindex for previews. The release ZIP is a snapshot of v1.0.0. The main branch includes later fixes.

## Verify a change

Keep the local server running. The [browser tests](tests/run.mjs) expect Chromium at `/usr/bin/chromium`. With Node.js 22 or later, run the following in a second terminal.

```sh
npm install --no-save --package-lock=false playwright-core@1.66.1
node tests/run.mjs
node tests/cases.mjs
```

Compare the [recorded examples](benchmarks/examples.json) with the [test notes](benchmarks/README.md). Check the menu on narrow screens, switch languages and repeat the affected task in both themes.

## Code and feedback

- [Tool logic](site/app.js), [navigation](site/navigation.js), [languages](site/language.js) and [styles](site/css/product.css)
- [Team](https://type.miscift.com/about), [privacy](https://type.miscift.com/privacy) and [media library](https://type.miscift.com/media-library)
- [Report a bug](https://github.com/micianaron/type-miscift-public/issues) with the tool URL, browser, steps, expected outcome and actual result. Use fictional data.
- [Review Miscift Typing on Trustpilot](https://www.trustpilot.com/review/type.miscift.com) · [More Miscift projects](https://miscift.com/)

Application code uses the [GNU GPL version 3](LICENSE). See the [project notices](NOTICE.md) and [third-party credits](site/credits.txt) for separate asset and library terms.
