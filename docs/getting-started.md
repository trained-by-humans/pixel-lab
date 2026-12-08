# Get started

Use Pixel Lab with [MkDocs](https://www.mkdocs.org/) to build your documentation
site. MkDocs is the currently supported generator; Pixel Lab provides the theme's
layouts, components, and interactions.

You need Python 3.10 or newer. Installing the `mkdocs-pixel-lab` package also
installs MkDocs, Pymdown Extensions, and Pygments.

## Install

Use a virtual environment for your documentation project:

```bash
python -m venv .venv
```

=== "macOS / Linux"

    ```bash
    source .venv/bin/activate
    ```

=== "Windows PowerShell"

    ```powershell
    .venv\Scripts\Activate.ps1
    ```

Then install Pixel Lab's MkDocs integration:

```bash
python -m pip install mkdocs-pixel-lab
```

## Enable the theme

For a new site, run `mkdocs new .` in an empty project directory. For an
existing site, keep your current files and navigation.

Merge this into your site's `mkdocs.yml`:

```yaml
site_name: My documentation
theme:
  name: pixel-lab
```

## Enable rich Markdown

Enable the extensions your pages use:

```yaml
markdown_extensions:
  - admonition
  - mkdocs_pixel_lab.github_alerts
  - pymdownx.details
  - pymdownx.superfences
  - pymdownx.highlight
  - pymdownx.tabbed:
      alternate_style: true
  - md_in_html
```

Each [component guide](components/index.md) lists its required extensions and
Markdown syntax.

## Preview and build

```bash
mkdocs serve
```

Open <http://127.0.0.1:8000/>. MkDocs rebuilds the preview as you edit.

Before publishing, validate your site:

```bash
mkdocs build --strict
```

## Deploy to GitHub Pages

Add `site_url` to `mkdocs.yml` and replace the example URL with your
published address.

```yaml hl_lines="2"
site_name: My documentation
site_url: https://trained-by-humans.github.io/pixel-lab/  # https://<account>.github.io/<repo>/
theme:
  name: pixel-lab
```

Run this command from your repository to build and push the site to the
`gh-pages` branch.

```bash
mkdocs gh-deploy --strict
```

In **Settings → Pages**, choose **Deploy from a branch** and select
`gh-pages` and `/ (root)`. Run the same command to publish updates.

For automatic deployment, choose **GitHub Actions** as the Pages source and
use [Pixel Lab's workflow](https://github.com/trained-by-humans/pixel-lab/blob/main/.github/workflows/deploy-docs.yml)
as a reference.

For other hosts, see [MkDocs deployment documentation](https://www.mkdocs.org/user-guide/deploying-your-docs/#other-providers).

## Next steps

- [Set up your theme](setup/index.md): appearance and site-wide behavior.
- [Explore components](components/index.md): live examples and Markdown.
- [Check compatibility](reference/compatibility.md): requirements and limitations.
- [Troubleshoot a problem](reference/troubleshooting.md): configuration and rendering fixes.

## Preview this documentation from a checkout

To preview or contribute to this website, follow the
[contributor guide](https://github.com/trained-by-humans/pixel-lab/blob/main/.github/CONTRIBUTING.md#documentation-website).
