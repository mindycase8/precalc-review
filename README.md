# Pre-Calculus Review

A static review site for Moorpark College calculus students. Calculus 1 readiness is the live track: five module pages plus a 20-question diagnostic on the course hub. Calculus 2 and Calculus 3 are placeholder cards so later modules can be added the same way.

The published address is [https://mindycase8.github.io/precalc-review/](https://mindycase8.github.io/precalc-review/).

The site is plain HTML, CSS, and JavaScript. There is no build step and no bundler. GitHub Pages serves the files in this repository from the root of the `main` branch. Math is typeset in the browser with [MathJax v3](https://docs.mathjax.org/en/v3.2/) from a CDN, with Assistive MathML, semantic enrichment, speech, and the keyboard explorer enabled.

Students do not log in. The diagnostic scores in the browser tab and is cleared on refresh or reset. The site does not use analytics, cookies, or a database.

## Turn on GitHub Pages

1. Open the repository on GitHub and go to **Settings → Pages**.
2. Under **Build and deployment**, set **Source** to **Deploy from a branch**.
3. Choose branch **`main`** and folder **`/ (root)`**, then save.

After the first deploy finishes, the hub is at `https://mindycase8.github.io/precalc-review/`. A module address looks like `https://mindycase8.github.io/precalc-review/calc1/algebra-factoring.html`.

## Edit a page on GitHub

1. Open the `.html` file in the repository.
2. Click the pencil icon (**Edit this file**).
3. Change the wording or the math, then commit directly to `main`. Pages rebuilds from that commit.

Use these delimiters so MathJax can find the math:

- Inline: `\(` ... `\)`
- Display: `\[` ... `\]`

Do not use single dollar signs. In a piecewise `cases` block, the alignment character has to be written as `&amp;` in the HTML source, because a raw `&` is an HTML character.

JavaScript behavior (math rendering, hint toggles, practice problem generators, the diagnostic, and the copy buttons) lives in `js/site.js` and `js/generators.js`. Day-to-day content edits stay in the HTML files. The Generate new button builds the next practice problem in the browser. It does not store the variant.

## Embed a page in Canvas Lite

Open [canvas-embeds.html](canvas-embeds.html) for a copy button on each iframe. The short version:

1. In Canvas, edit the page and switch the Rich Content Editor to HTML view with the `</>` button.
2. Paste a snippet whose iframe `src` ends in `?embed=1`. That query hides this site’s header and footer inside Canvas. Each snippet also includes an **Open … in a new tab** link above the iframe.
3. Return to the visual editor and save.
4. If the frame is too short or too tall, change the `height` value (in pixels) in the snippet.

Each module is a separate URL, so one Canvas page can hold the hub and another can hold a single topic. Scores from the diagnostic are not sent to Canvas.

## Preview on your computer

From the repository root:

```bash
python3 -m http.server 8080
```

Then open `http://localhost:8080/` and `http://localhost:8080/?embed=1`.

## Files

| File | What it is |
| --- | --- |
| `index.html` | Course hub and Calculus 1 diagnostic |
| `calc1/algebra-factoring.html` | Algebra, factoring, and exponents |
| `calc1/functions-graphs.html` | Functions, domain, and transformations |
| `calc1/exponentials-logs.html` | Exponentials and logarithms |
| `calc1/trigonometry.html` | Trigonometry and the unit circle |
| `calc1/lines-limits-prep.html` | Lines, rates of change, and limits prep |
| `canvas-embeds.html` | Canvas iframe snippets |
| `css/styles.css` | Shared layout, including embed mode |
| `js/mathjax-config.js` | MathJax v3 accessibility configuration |
| `js/site.js` | Math rendering, toggles, diagnostic, copy buttons, practice refresh, embed new-tab links |
| `js/generators.js` | Client-side practice problem generators |

A `.nojekyll` file is included so GitHub Pages serves the files as they are, without running Jekyll.
