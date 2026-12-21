# Text formatting

Headings, basic text, links, quotations, and lists use standard Markdown.
No extra extension is required.

## Headings

```markdown
# Page title

## A section

### A subsection
```

Use one H1 (`#`) for the page title, H2 (`##`) for sections, and H3 (`###`)
for subsections. Keep heading levels in order rather than choosing a level
for its visual size.

For site-wide anchor-link visibility and appearance, see
[Heading permalinks](../setup/heading-permalinks.md).

## Emphasis and inline code

Use **bold** for emphasis, *italics* for a term, and `inline_code` for short
identifiers. Link to a [related page](tabs.md) with descriptive text.

```markdown
Use **bold** for emphasis, *italics* for a term, and `inline_code` for short
identifiers. Link to a [related page](tabs.md) with descriptive text.
```

## Lists

- Configure the theme once.
- Write content in Markdown.
    - Keep related guidance together.
    - Show the result next to its source.

```markdown
- Configure the theme once.
- Write content in Markdown.
    - Keep related guidance together.
    - Show the result next to its source.
```

1. Install Pixel Lab.
2. Select the theme.
3. Preview the site.

```markdown
1. Install Pixel Lab.
2. Select the theme.
3. Preview the site.
```

## Optional extensions

Add the entries you need to `markdown_extensions` in `mkdocs.yml`.
MkDocs installs Python-Markdown, which provides `footnotes` and `def_list`.
Pixel Lab installs Pymdown Extensions, which provides `pymdownx.tasklist`.
All three work without JavaScript.

```yaml
markdown_extensions:
  - footnotes
  - def_list
  - pymdownx.tasklist
```

### Footnotes

A reference jumps to its note.[^sample] Use the return arrow to jump back.

[^sample]: The note appears at the end of the page.

```markdown
A reference jumps to its note.[^sample]

[^sample]: The note appears at the end of the page.
```

### Definition lists

These terms describe a theme's colors.

Palette
:   The colors available to a drawing.

Accent color
:   A color used to draw attention to important elements.

```markdown
These terms describe a theme's colors.

Palette
:   The colors available to a drawing.

Accent color
:   A color used to draw attention to important elements.
```

### Task lists

Track the steps in a palette review.

- [x] Choose a palette
- [ ] Test the contrast
- [ ] Preview at a narrow width

```markdown
Track the steps in a palette review.

- [x] Choose a palette
- [ ] Test the contrast
- [ ] Preview at a narrow width
```

Checkboxes show the state recorded in Markdown. They are disabled by default
and skipped when tabbing. To generate a label and indicator around each input,
replace the plain task list entry with this form. Both forms keep the checkbox.

```yaml hl_lines="3"
markdown_extensions:
  - pymdownx.tasklist:
      custom_checkbox: true
```

## Math

For inline and display math, enable `pymdownx.arithmatex` from Pymdown
Extensions in `mkdocs.yml`.

```yaml hl_lines="2 3"
markdown_extensions:
  - pymdownx.arithmatex:
      generic: true
```

Generic mode preserves TeX inside `.arithmatex` elements. Without a renderer
or with JavaScript disabled, readers see the TeX source.

```markdown
The area of a square with side $s$ is $s^2$.

$$
A = s \times s
$$
```

### Self-host KaTeX

KaTeX is optional. Pixel Lab does not bundle or fetch it. For example, run
`npm install --save-exact katex@0.16.47` in your project. This contacts your
configured npm registry during setup. Copy the following files from
`node_modules/katex/dist/` into `docs/vendor/katex/`:

- `katex.min.css` and `katex.min.js`
- `contrib/auto-render.min.js` as `auto-render.min.js`
- The entire `fonts/` directory alongside the stylesheet

Keep the KaTeX license with the distribution. Create `docs/math.js` to render
only the wrappers emitted by Arithmatex:

```javascript
document.querySelectorAll(".arithmatex").forEach((node) => {
  renderMathInElement(node);
});
```

Add `vendor/katex/katex.min.css` to `extra_css` in `mkdocs.yml` as described
in [Load custom CSS](customization.md#load-custom-css). Add the scripts to the
top-level `extra_javascript` list in the order shown.

```yaml
extra_javascript:
  - vendor/katex/katex.min.js
  - vendor/katex/auto-render.min.js
  - math.js
```

MkDocs serves the scripts, stylesheet, and fonts from your site. This recipe
makes no third-party browser requests. Using CDN URLs instead sends requests
to that provider, including font requests relative to its stylesheet.

## Quotations

> Documentation is part of the product.

```markdown
> Documentation is part of the product.
```

For predefined semantic callouts, use [Alerts](alerts.md). For a custom
title, use [Admonitions](admonitions.md).

## Customization

Use the properties and selectors below to customize this component, following the
[Customization](customization.md) guide.

### Component properties

These CSS variables take their default values from the corresponding theme settings.

| Property | Description | Theme setting | Default |
| --- | --- | --- | --- |
| `--ink` | Body text, hovered links, and task checkbox outlines and marks | `text_color` | Dark green-gray · `#182018` |
| `--muted` | Quotation text | `muted_text_color` | Gray-green · `#5f665d` |
| `--accent` | Quotation's left rail | `accent_color` | Leaf green · `#4caf50` |
| `--accent-dark` | Link text | `accent_dark_color` | Dark green · `#287c35` |
| `--surface` | Task checkbox background | `surface_color` | Ivory · `#fffdf2` |
| `--surface2` | Plain inline code background | `surface_alt_color` | Pale khaki · `#e8e4cf` |
| `--inline-code-border` | Inline code border | `inline_code_border_color` | Dark green at 45% · `rgba(40, 124, 53, 0.45)` |
| `--border` | H2 heading divider | `border_color` | Near-black · `#101410` |

Body text inherits its font and color from the page. Set `font-family` or
`color` on a content wrapper to change those defaults locally; headings, links,
quotations, and code also have their own style rules.
Highlighted inline code uses the [code palette](code-blocks.md#component-properties).

See [Colors](../setup/colors.md) for palette configuration and
[Fonts](../setup/fonts.md) for typography defaults and overrides.

### Component styles

Use these selectors to style text within the page content.

| Selector | CSS properties | Description |
| --- | --- | --- |
| `.main` | `color`, `font-family`, `line-height` | Text defaults within the content column |
| `.main h1, .main h2, .main h3` | `font-family`, `font-size`, `font-weight`, `text-transform`, `margin` | Page and section heading typography and spacing |
| `.main h2` | `border-bottom`, `padding-bottom` | The divider beneath second-level headings |
| `.main p, .main li` | `max-width`, `line-height`, `margin` | Paragraph and list-item reading width, line spacing, and margins |
| `.main a, .main a:hover` | `color`, `text-decoration` | Content link appearance and hover state |
| `.main dt, .main dd` | `font-weight`, `margin` | Definition terms and their descriptions |
| `.main .footnote, .main .footnote-ref, .main .footnote-backref` | `font-size`, `color` | Footnote text, references, and return links |
| `.main .task-list-item input[type="checkbox"]:disabled` | `background`, `border`, `color` | Disabled checkbox fill, outline, and checkmark color outside forced-colors mode |
| `.main blockquote` | `border-left`, `color`, `padding-left`, `margin` | Quotation rail, text, inset, and surrounding space |
| `.main :not(pre) > code` | `background`, `border`, `font-family`, `font-size`, `padding` | Inline code fill, frame, typography, and inset |
| `.main code.highlight` | `background`, `color`, `overflow-wrap` | Highlighted inline code colors and long-identifier wrapping |
| `.main div.arithmatex` | `margin`, `overflow-x` | Display equation spacing and horizontal scrolling |
