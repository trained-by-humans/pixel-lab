<p align="center">
  <img src="https://raw.githubusercontent.com/trained-by-humans/pixel-lab/main/assets/pixel-lab-logo-arcade.png" alt="Pixel Lab Arcade logo" width="640">
</p>

<p align="center">
  <a href="https://pypi.org/project/mkdocs-pixel-lab/"><img src="https://img.shields.io/pypi/v/mkdocs-pixel-lab?style=flat-square" alt="Latest PyPI release"></a>
  <a href="https://pypi.org/project/mkdocs-pixel-lab/"><img src="https://img.shields.io/badge/Python-3.10%2B-2377C8?style=flat-square" alt="Python 3.10 or newer"></a>
  <a href="https://github.com/trained-by-humans/pixel-lab/blob/main/LICENSE"><img src="https://img.shields.io/badge/License-Apache%202.0-287C35?style=flat-square" alt="Apache 2.0 license"></a>
  <a href="https://www.mkdocs.org/"><img src="https://img.shields.io/badge/MkDocs-%3E%3D1.6%2C%20%3C2-7E46B6?style=flat-square" alt="MkDocs &gt;=1.6, &lt;2"></a>
</p>

<p align="center">
  A retro-inspired theme for documentation sites, with pixel borders, bold colors, and arcade-style shadows.<br>
  Responsive navigation, search, and rich Markdown components.<br>
  Currently available for <a href="https://www.mkdocs.org/">MkDocs</a>.
</p>

## Demo

Visit [Pixel Lab on GitHub Pages](https://trained-by-humans.github.io/pixel-lab/)
to see the theme in action. The documentation site uses Pixel Lab itself and
includes examples of its components.

<table>
  <thead>
    <tr><th scope="col">Desktop</th><th scope="col">Mobile</th></tr>
  </thead>
  <tbody>
    <tr>
      <td><img src="https://raw.githubusercontent.com/trained-by-humans/pixel-lab/main/assets/pixel-lab-home-desktop.png" alt="Pixel Lab homepage on desktop" width="512" height="360"></td>
      <td><img src="https://raw.githubusercontent.com/trained-by-humans/pixel-lab/main/assets/pixel-lab-home-mobile.png" alt="Pixel Lab homepage on mobile" width="156" height="360"></td>
    </tr>
  </tbody>
</table>

## What’s new

- **[Markdown extensions](https://trained-by-humans.github.io/pixel-lab/components/text/#optional-extensions)**
- **[Card grids](https://trained-by-humans.github.io/pixel-lab/components/cards/)** — Build responsive landing pages and section indexes with Markdown cards, images, code, and customizable spacing.
- **[Collapsible layout modes](https://trained-by-humans.github.io/pixel-lab/components/details/#layout-modes)** — Display code and tables flush with the container, or use padded layouts for prose and mixed content.

## Features

- A retro-inspired appearance with pixel-art assets, crisp borders, and playful shadows.
- Responsive section navigation, toolbar search, and repository, source, and edit links.
- Markdown components including card grids, alerts, tabs, collapsible content, and syntax-highlighted code with copy buttons.
- Bundled fonts, keyboard focus styles, and a skip-to-content link.
- Optional metadata, Git-based sitemap dates, and `robots.txt` plugins.
- Opt-in Google Analytics 4 with consent controls.

## Quick start

For an existing MkDocs project, install Pixel Lab's MkDocs integration:

```bash
python -m pip install mkdocs-pixel-lab
```

Select it in your existing `mkdocs.yml`:

```yaml
theme:
  name: pixel-lab
```

Preview your site:

```bash
mkdocs serve
```

Requires Python 3.10 or newer. Installing `mkdocs-pixel-lab` also installs MkDocs,
Pymdown Extensions, and Pygments.

Starting a new project? Follow [Get started](https://trained-by-humans.github.io/pixel-lab/getting-started/) for
environment setup, a new site, and enabling Markdown extensions.

## Footer navigation

Add `show_page_navigation: true` under `theme` in `mkdocs.yml` to show
Previous and Next links in navigation order. To hide them on one page,
put `show_page_navigation: false` in that page's YAML front matter.
See [Footer navigation](https://trained-by-humans.github.io/pixel-lab/setup/navigation/#footer-navigation)
for examples.

## Documentation

- [Theme setup](https://trained-by-humans.github.io/pixel-lab/setup/): colors, fonts, icons, branding, navigation, search, repository links, and analytics.
- [Components](https://trained-by-humans.github.io/pixel-lab/components/): Markdown syntax, live examples, required extensions, and appearance settings.
- [Reference](https://trained-by-humans.github.io/pixel-lab/reference/configuration/): configuration defaults, [bundled plugins](https://trained-by-humans.github.io/pixel-lab/reference/plugins/), [compatibility](https://trained-by-humans.github.io/pixel-lab/reference/compatibility/), and [troubleshooting](https://trained-by-humans.github.io/pixel-lab/reference/troubleshooting/).
- [Deploy your site](https://trained-by-humans.github.io/pixel-lab/getting-started/#deploy-to-github-pages) with GitHub Pages.
- [Upgrading](https://trained-by-humans.github.io/pixel-lab/reference/upgrading/): migration notes and checks for existing sites.
