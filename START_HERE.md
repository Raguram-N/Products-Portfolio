# My Wall of Innovations — Editable source code

This folder is the editable version of the approved portfolio (version 4).

## Open it on your computer

1. Extract the ZIP file (right-click → Extract All on Windows).
2. Open the extracted `Wall_of_Innovations_Source` folder in VS Code.
3. Double-click `index.html` to preview it in Edge or Chrome.
4. Edit a file, save with Ctrl+S, then refresh the browser.

No installation, Node.js, framework, database, backend or API key is required.
Keep the folder structure intact.

## Which file should you edit?

| File | Purpose |
| --- | --- |
| `index.html` | Text, buttons, links, contact details, project cards, growth metrics |
| `styles.css` | Colours, font sizes, spacing, shadows, frames, desktop/mobile layouts |
| `script.js` | Search, filtering, project details popup and automatic project counts |
| `assets/` | The portrait, flow diagram, Green Ink screenshot, logo and all project images |

## Quick changes in index.html

Use Ctrl+F to search for the existing text or a section name.

### Change the hero headline or introduction

Search for `id="hero-title"` or `class="intro"`. Edit the words between the tags.

### Update the Green Ink user numbers

Find the **FEATURED PRODUCT** comment. For example:

```html
<div class="proof-item">
  <strong>1,000+</strong>
  <span>Monthly new users</span>
</div>
```

Edit the number and label. The details popup automatically uses the same numbers.

### Change the profile photo

Replace `assets/profile-portrait.webp` with a new square WebP using the exact
same name, or add a different file to the assets folder and edit the source:

```html
<img src="assets/my-new-portrait.jpg" alt="Professional portrait of Raguram Narayanaswamy">
```

For best results, use a high-resolution square image. If using a non-square file,
set the width/height attributes to the new image's aspect ratio.

The innovation diagram is `assets/innovation-flow.webp`.

### Change contact details

Search for your existing email or phone number. Update every occurrence in the
header, About section and footer, including the link destination.

Example:

```html
<a href="tel:+918870180822">+91 8870180822</a>
```

Keep the country code and no spaces in the phone link.

### Edit a project card

Search the project name or its clearly labelled PROJECT comment.

- `<h3> ... </h3>`: project name.
- `<p> ... </p>` in `card-body`: description.
- Image `src`: choose a positive, solution-focused file from assets.
- Image `alt`: use a short description of that visual.
- `class="case-link"`: GitHub README / case study URL.
- `class="prototype-link"`: interactive demo URL, if applicable.
- `data-type`: use Prototype, Case study, or Learning.
- `data-category`: project category (e.g. EdTech, Commerce).
- If changing a project's title/category/type, also update the visible tags,
  fallback text and the accessibility labels where applicable.

The Just Click image uses a special `solution-preview` wrapper and
`data-solution-crop="after"` so only its lower success panel appears. If you
replace it with a standalone outcome image, remove the wrapper and attribute
or preserve them only for another before/after picture.

To add a project, copy a whole `<article class="project" ...> ... </article>`
block, assign a unique ID (for example `project-25`), update its text and links,
and provide an image. The collection totals and search automatically update.

## Quick changes in styles.css

At the top, look for `:root` and edit the theme colours:

```css
:root {
  --paper: #f7f6f0;       /* Page background */
  --ink: #171f1b;         /* Main text */
  --green: #165c43;       /* Accent */
  --green-deep: #113c2c;  /* Primary buttons */
}
```

These variables affect the elements using them; the featured card has its own
gradient and the sticky header has a separate background.

For small visual adjustments, you can put new rules at the bottom of
`styles.css` (outside any comment). This avoids editing several existing
responsive rules.

Examples:

```css
/* Change portrait size and corners */
.profile-portrait {
  max-width: 390px;
  border-radius: 24px;
}

/* Change CTA button radius */
.button {
  border-radius: 12px;
}
```

The styles file also includes commented examples near the bottom. Use one
change at a time and check both desktop and mobile width.

## After editing

- Save and refresh the local browser.
- Try the project filter, search and details popup.
- Check links, mobile width, and images.
- To publish later, upload **index.html, styles.css, script.js and the entire
  assets folder** to your portfolio hosting location. Do not upload just
  index.html because it references the other files.

This is a standalone portfolio source package; it has no connection to Green
Ink's backend or live production deployment. External prototype/website links
need internet access.
