# Search

Pixel Lab's toolbar search finds pages and sections using the MkDocs search
index. Search runs in the browser and requires JavaScript.

## Enable search

MkDocs includes its `search` plugin by default. Include it explicitly if your
configuration defines a `plugins` list.

```yaml
plugins:
  - search
```

| Parameter | Default | Effect |
| --- | --- | --- |
| `plugins` → `search` | Enabled by MkDocs unless you replace the plugin list | Builds the index used by the search panel |

See [MkDocs search configuration](https://www.mkdocs.org/user-guide/configuration/#search)
for index options.
If it returns no results, see [Troubleshooting](../reference/troubleshooting.md#search-has-no-results).

## Use the search panel

Results are grouped by page and link directly to matching sections. Titles and
excerpts highlight matching words, including word forms found through stemming.

## Prebuilt search indexes

With prebuilt indexes that omit match positions, Pixel Lab highlights only
literal query terms in titles and excerpts. A search for `runs` can still
return `Running` as an unhighlighted match.

Excerpts start at the beginning of the text when the body has no literal match.
If both the page and a section match, the section excerpt can take precedence
when the page body matches only through stemming.

## Further customization

To change the highlighted button and focused input backgrounds:

```yaml
theme:
  name: pixel-lab
  highlight_color: "#f5c842"
  input_focus_background_color: "#ffffff"
```

| Parameter | Default | Effect |
| --- | --- | --- |
| `icon.search` | `null` (built-in magnifying glass) | Replaces the toolbar search artwork, not the search behavior |
| `highlight_color` | Golden yellow · `#f5c842` | Highlighted search-button background |
| `input_focus_background_color` | White · `#ffffff` | Focused search-input background |
| `surface_color` | Ivory · `#fffdf2` | Toolbar button and search-panel background |
| `surface_alt_color` | Pale khaki · `#e8e4cf` | Unfocused search-input background |
| `accent_color` | Leaf green · `#4caf50` | Focused search-input outline |
| `accent_dark_color` | Dark green · `#287c35` | Search result links |
| `muted_text_color` | Gray-green · `#5f665d` | Search result excerpts |
| `border_color` | Near-black · `#101410` | Button, panel, and input outlines |
| `shadow_color` | Near-black · `#101410` | Panel shadow and highlighted button's pop-out shadow |

See [Icons](icons.md#toolbar-icons) and
[Common attributes](../reference/configuration.md#common-attributes).
