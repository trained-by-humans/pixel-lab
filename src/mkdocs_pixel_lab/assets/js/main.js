document.addEventListener("DOMContentLoaded", () => {
  const searchInput = document.querySelector("#mkdocs-search-query");
  const searchResults = document.querySelector("#mkdocs-search-results");
  const { doSearch, initSearch, displayResults } = window;
  if (!searchInput || !searchResults || typeof doSearch !== "function" || typeof initSearch !== "function"
      || typeof displayResults !== "function") return;

  const searchExcerpts = window.pixelLabSearchExcerpts;
  // MkDocs 1.6 binds keyup when the index is ready, which can happen before or after this runs.
  let searchReady = typeof window.min_search_length === "number";
  let searchEdited = false;
  let warnedAboutWorkerFormat = false;
  let searchTimer;
  const scheduleSearch = () => {
    window.clearTimeout(searchTimer);
    if (searchReady && searchInput.value.trim()) {
      searchTimer = window.setTimeout(doSearch, 120);
    }
  };
  searchInput.removeEventListener("keyup", doSearch);
  searchInput.addEventListener("input", () => {
    searchEdited = true;
    searchResults.replaceChildren();
    scheduleSearch();
  });
  searchResults.addEventListener("mousedown", (event) => {
    const control = event.target.closest?.("a[href], .search-results__more, .search-page__more > summary");
    if (event.button === 0 && control) {
      // Safari can blur the query without focusing the clicked result or control.
      event.preventDefault();
      control.focus({ preventScroll: true });
    }
  });
  window.initSearch = () => {
    searchReady = true;
    if (searchEdited) {
      scheduleSearch();
    } else {
      initSearch(); // Preserve the built-in ?q= behavior.
      searchInput.removeEventListener("keyup", doSearch);
    }
  };
  const appendMatches = (element, text, ranges) => {
    let offset = 0;
    for (const [from, to] of ranges) {
      const mark = document.createElement("mark");
      mark.textContent = text.slice(from, to);
      element.append(text.slice(offset, from), mark);
      offset = to;
    }
    element.append(text.slice(offset));
  };
  const literalResult = (result, pattern) => {
    const text = [result.text, result.summary].find((value) => typeof value === "string" && value) || "";
    const { excerpt, literalRanges } = searchExcerpts;
    const preview = excerpt(text, text.search(pattern));
    return {
      summary: preview.prefix + preview.text + preview.suffix,
      highlights: {
        title: literalRanges(result.title ?? "", pattern),
        summary: literalRanges(preview.text, pattern, preview.prefix.length),
      },
    };
  };
  const groupResults = (results) => {
    const pages = new Map();
    for (const result of results) {
      const href = window.joinUrl(window.base_url, result.location);
      const [pageHref] = href.split("#", 1);
      if (!pages.has(pageHref)) pages.set(pageHref, { href: pageHref, sections: [] });
      const page = pages.get(pageHref);
      const entry = { result, href };
      if (href === pageHref) {
        page.match = page.match ?? entry;
      } else {
        page.title = page.title ?? result.pageTitle;
        page.sections.push(entry);
      }
    }
    return [...pages.values()];
  };
  const renderBatches = (container, items, renderItem, pageTitle) => {
    const batchSize = 10;
    let index = 0;
    const nextBatch = () => {
      const fragment = document.createDocumentFragment();
      const end = Math.min(index + batchSize, items.length);
      for (; index < end; index++) fragment.append(renderItem(items[index]));
      return fragment;
    };
    container.append(nextBatch());
    if (index === items.length) return;

    const more = document.createElement("button");
    more.type = "button";
    more.className = "search-results__more";
    more.textContent = pageTitle ? "Show more results on this page" : "Show more search results";
    if (pageTitle) more.setAttribute("aria-label", `${more.textContent} (${pageTitle})`);
    more.addEventListener("click", () => {
      const fragment = nextBatch();
      const firstLink = fragment.querySelector("a");
      more.before(fragment);
      firstLink?.focus();
      if (index === items.length) more.remove();
    });
    container.append(more);
  };
  const renderLink = (href, label, heading, ranges = [], excerpt = "", excerptRanges = []) => {
    const link = document.createElement("a");
    link.href = href;
    if (heading) {
      link.setAttribute("aria-label", label);
      const title = document.createElement(heading);
      appendMatches(title, label, ranges);
      link.append(title);
    }
    if (excerpt) {
      if (!heading) link.setAttribute("aria-label", `${excerpt} (${label})`);
      const description = document.createElement("p");
      appendMatches(description, excerpt, excerptRanges);
      link.append(description);
    } else if (!heading) {
      link.textContent = label;
      link.className = "search-page__jump";
    }
    return link;
  };
  const renderMoreSections = (sections, renderSection, pageTitle) => {
    const details = document.createElement("details");
    details.className = "search-page__more";
    const summary = document.createElement("summary");
    const resultLabel = sections.length === 1 ? "result" : "results";
    summary.textContent = `Show ${sections.length} more ${resultLabel} on this page`;
    summary.setAttribute("aria-label", `${summary.textContent} (${pageTitle})`);
    details.append(summary);
    details.addEventListener("toggle", function expandSections() {
      if (!details.open) return;
      details.removeEventListener("toggle", expandSections);
      const remaining = document.createElement("div");
      details.append(remaining);
      renderBatches(remaining, sections, renderSection, pageTitle);
    });
    return details;
  };
  const normalizeTitle = (title) => title.trim().replace(/\s+/g, " ").toLowerCase();
  let navigationTitles;
  const fallbackPageTitle = (href) => {
    if (!navigationTitles) {
      navigationTitles = new Map([...document.querySelectorAll(".mobile-nav__content a")]
        .map((link) => [link.href, link.textContent.trim()]));
    }
    const url = new URL(href, document.baseURI);
    return navigationTitles.get(url.href) || url.pathname;
  };
  window.displayResults = (results) => {
    // A worker response can arrive after the query has been cleared.
    const query = searchInput.value.trim();
    if (!query) return;
    if (!results.length) {
      displayResults(results); // MkDocs supplies the configured empty message.
      return;
    }

    let pattern;
    const getLiteralPattern = () => {
      if (!pattern) pattern = searchExcerpts.literalPattern(query);
      return pattern;
    };
    const resultPreview = (result) => {
      if (!result) return {};
      let { summary, highlights } = result;
      if (typeof result.query !== "string" || typeof summary !== "string"
          || !Array.isArray(highlights?.title) || !Array.isArray(highlights?.summary)) {
        if (!warnedAboutWorkerFormat) {
          const fallback = searchExcerpts ? "Using literal query matching." : "Showing the supplied excerpts.";
          console.warn("Pixel Lab search worker returned results without highlight data. " + fallback);
          warnedAboutWorkerFormat = true;
        }
        if (searchExcerpts) {
          ({ summary, highlights } = literalResult(result, getLiteralPattern()));
        } else {
          summary = typeof summary === "string" ? summary : "";
          highlights = undefined;
        }
      } else if (result.query !== query) {
        highlights = undefined;
      }
      return { summary, highlights };
    };
    const renderSection = ({ result, href }, { summary, highlights } = resultPreview(result)) => {
      return renderLink(href, result.title, "h4", highlights?.title, summary, highlights?.summary);
    };
    const renderPage = (page) => {
      const article = document.createElement("article");
      article.className = "search-page";
      const pageTitle = page.match?.result.title || page.title || fallbackPageTitle(page.href);
      const firstSection = page.sections[0];
      const sameTitleSection = firstSection && normalizeTitle(firstSection.result.title) === normalizeTitle(pageTitle)
        ? firstSection
        : undefined;
      const matches = sameTitleSection ? page.sections.slice(1) : page.sections;
      const titleMatch = page.match?.result ?? sameTitleSection?.result;
      const titlePreview = resultPreview(titleMatch);
      const sectionPreview = firstSection?.result === titleMatch ? titlePreview : resultPreview(firstSection?.result);
      const pageHasBodyMatch = page.match && titlePreview.highlights?.summary.length;
      const sectionHasBodyMatch = sectionPreview.highlights?.summary.length;
      const showSectionExcerpt = sameTitleSection && sectionPreview.summary && (!pageHasBodyMatch || sectionHasBodyMatch);
      const showPageExcerpt = pageHasBodyMatch
        ? !sectionHasBodyMatch || firstSection.result.repeatsPageExcerpt !== true
        : !showSectionExcerpt && !matches.length;
      let titleRanges = titlePreview.highlights?.title;
      if (titleRanges?.length && pageTitle !== titleMatch.title) {
        titleRanges = searchExcerpts?.remapTitleRanges(titleMatch.title, pageTitle, titleRanges);
      }
      article.append(renderLink(page.href, pageTitle, "h3", titleRanges,
        showPageExcerpt ? titlePreview.summary : "", titlePreview.highlights?.summary));

      if (sameTitleSection || matches.length) {
        const sections = document.createElement("div");
        sections.className = "search-page__sections";
        if (sameTitleSection) {
          // The shared heading links to the page, and the excerpt or jump link keeps the fragment reachable.
          sections.append(renderLink(sameTitleSection.href, `Jump to ${pageTitle} section`, null, undefined,
            showSectionExcerpt ? sectionPreview.summary : "", sectionPreview.highlights?.summary));
        } else {
          sections.append(renderSection(firstSection, sectionPreview));
        }
        const more = sameTitleSection ? matches : matches.slice(1);
        if (more.length) sections.append(renderMoreSections(more, renderSection, pageTitle));
        article.append(sections);
      }
      return article;
    };
    searchResults.replaceChildren();
    renderBatches(searchResults, groupResults(results), renderPage);
  };
  if (searchReady && searchInput.value) scheduleSearch();
});

document.addEventListener("DOMContentLoaded", () => {
  const pageActions = document.querySelectorAll(".main > .page-source, .main > .page-edit");
  const pageTitle = document.querySelector(".main h1");
  if (pageTitle) {
    // Preserve the authored title and its ID, including any inline markup.
    pageTitle.append(...pageActions);
  }

  const searchShell = document.querySelector(".search-shell");
  const searchToggle = document.querySelector("#search-toggle");
  const searchInput = document.querySelector("#mkdocs-search-query");
  const siteShell = document.querySelector(".site-switcher");
  const siteToggle = document.querySelector("#site-toggle");
  const sitePanel = document.querySelector("#site-panel");
  const navToggle = document.querySelector("#nav-toggle");
  const mobileNav = document.querySelector("#mobile-nav");
  const navClose = document.querySelector("#nav-close");
  const drawerScrim = document.querySelector("#drawer-scrim");
  const skipLink = document.querySelector(".skip-link");
  const resetSiteIcons = [];

  if (skipLink) {
    document.addEventListener("keydown", (event) => {
      const activeElement = document.activeElement;
      const enteringDocument = activeElement === document.body || activeElement === document.documentElement;
      if (event.key === "Tab" && !event.shiftKey && enteringDocument) {
        event.preventDefault();
        skipLink.focus();
      }
    });
  }

  const setSearchPreview = (open) => {
    if (!searchShell || !searchToggle) return;
    if (open && (siteShell?.classList.contains("is-open") || mobileNav?.classList.contains("is-open"))) return;
    searchShell.classList.toggle("is-preview", open);
    searchToggle.setAttribute("aria-expanded", String(open || searchShell.classList.contains("is-open")));
    if (open) setSiteOpen(false);
  };

  const setSearchOpen = (open) => {
    if (!searchShell || !searchToggle) return;
    searchShell.classList.toggle("is-open", open);
    setSearchPreview(false);
    if (open) setSiteOpen(false);
  };

  const setSitePreview = (open) => {
    if (!siteShell || !siteToggle || !sitePanel) return;
    if (open && (searchShell?.classList.contains("is-open") || mobileNav?.classList.contains("is-open"))) return;
    siteShell.classList.toggle("is-preview", open);
    const expanded = open || siteShell.classList.contains("is-open");
    sitePanel.hidden = !expanded;
    siteToggle.setAttribute("aria-expanded", String(expanded));
    if (!expanded) resetSiteIcons.forEach((reset) => reset());
    if (open) setSearchOpen(false);
  };

  const setSiteOpen = (open) => {
    if (!siteShell || !siteToggle || !sitePanel) return;
    siteShell.classList.toggle("is-open", open);
    setSitePreview(false);
    if (open) setSearchOpen(false);
  };

  const setNavOpen = (open) => {
    if (!navToggle || !mobileNav || !drawerScrim) return;
    mobileNav.classList.toggle("is-open", open);
    drawerScrim.classList.toggle("is-open", open);
    document.body.classList.toggle("drawer-open", open);
    mobileNav.setAttribute("aria-hidden", String(!open));
    navToggle.setAttribute("aria-expanded", String(open));
    if (open) {
      setSiteOpen(false);
      setSearchOpen(false);
    }
  };

  if (searchShell && searchToggle && searchInput) {
    let searchHovered = false;
    searchToggle.addEventListener("click", (event) => {
      const open = !searchShell.classList.contains("is-open");
      setSearchOpen(open);
      if (open) {
        window.requestAnimationFrame(() => {
          if (searchShell.classList.contains("is-open")) searchInput.focus();
        });
      } else {
        searchToggle.focus();
        // A second mouse click deactivates typing but keeps the hover preview.
        // Keyboard activation and touch still dismiss explicitly.
        if (event.detail > 0 && searchHovered) setSearchPreview(true);
      }
    });

    document.addEventListener("click", (event) => {
      // The last batch can remove its button before the click reaches the document.
      if (!event.composedPath().includes(searchShell)) setSearchOpen(false);
    });

    searchShell.addEventListener("pointerenter", (event) => {
      // Touch uses explicit activation; hovering never steals keyboard focus.
      searchHovered = event.pointerType !== "touch";
      if (searchHovered && !searchShell.classList.contains("is-open")) {
        setSearchPreview(true);
      }
    });
    searchShell.addEventListener("pointerleave", () => {
      searchHovered = false;
      setSearchPreview(false);
    });
    searchShell.addEventListener("focusin", (event) => {
      if (event.target !== searchToggle && !searchShell.classList.contains("is-open")) setSearchOpen(true);
    });
    searchShell.addEventListener("focusout", (event) => {
      if (!searchShell.contains(event.relatedTarget)) setSearchOpen(false);
    });
  }

  if (siteShell && siteToggle && sitePanel) {
    let siteHovered = false;
    const links = Array.from(sitePanel.querySelectorAll("a"));
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const hoverAssets = new Map();
    links.forEach((link) => {
      const icon = link.querySelector("img[data-hover-src]");
      if (!icon) return;
      const staticSrc = icon.getAttribute("src");
      let hoverUrl;
      try {
        hoverUrl = new URL(icon.dataset.hoverSrc, document.baseURI);
      } catch (error) {
        return; // A malformed optional URL must not disable other theme controls.
      }
      let imageUrl = null;
      let revision = 0;
      const reset = () => {
        revision += 1;
        if (icon.getAttribute("src") !== staticSrc) icon.setAttribute("src", staticSrc);
        if (imageUrl) URL.revokeObjectURL(imageUrl);
        imageUrl = null;
      };
      const play = async () => {
        reset();
        if (reducedMotion.matches) return;
        const currentRevision = revision;
        try {
          if (!hoverAssets.has(hoverUrl.href)) {
            hoverAssets.set(hoverUrl.href, fetch(hoverUrl.href).then((response) => {
              if (!response.ok) throw new Error("Hover icon unavailable");
              return response.blob();
            }));
          }
          const asset = await hoverAssets.get(hoverUrl.href);
          if (currentRevision !== revision || reducedMotion.matches || sitePanel.hidden) return;
          // A fresh image instance restarts SVG/GIF timelines; reuse the fetched bytes.
          imageUrl = URL.createObjectURL(asset);
          icon.src = imageUrl + hoverUrl.hash;
        } catch (error) {
          hoverAssets.delete(hoverUrl.href);
          // Keep the static icon if fetching the optional hover image fails.
        }
      };
      resetSiteIcons.push(reset);
      link.addEventListener("pointerenter", (event) => {
        if (event.pointerType !== "touch") play();
      });
      link.addEventListener("pointerleave", () => {
        if (!link.matches(":focus-visible")) reset();
      });
      link.addEventListener("focus", () => {
        if (link.matches(":focus-visible")) play();
      });
      link.addEventListener("blur", () => {
        if (!link.matches(":hover")) reset();
      });
      icon.addEventListener("error", () => {
        if (imageUrl) reset();
      });
    });
    reducedMotion.addEventListener("change", () => {
      if (reducedMotion.matches) resetSiteIcons.forEach((reset) => reset());
    });
    siteToggle.addEventListener("click", (event) => {
      const open = !siteShell.classList.contains("is-open");
      setSiteOpen(open);
      if (!open) {
        siteToggle.focus();
        if (event.detail > 0 && siteHovered) setSitePreview(true);
      }
    });
    siteShell.addEventListener("pointerenter", (event) => {
      siteHovered = event.pointerType !== "touch";
      if (siteHovered && !siteShell.classList.contains("is-open")) setSitePreview(true);
    });
    siteShell.addEventListener("pointerleave", () => {
      siteHovered = false;
      setSitePreview(false);
    });
    sitePanel.addEventListener("focusin", () => setSiteOpen(true));
    siteToggle.addEventListener("keydown", (event) => {
      if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
      event.preventDefault();
      setSiteOpen(true);
      (event.key === "ArrowDown" ? links[0] : links.at(-1))?.focus();
    });
    sitePanel.addEventListener("keydown", (event) => {
      if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) return;
      event.preventDefault();
      const index = links.indexOf(document.activeElement);
      const next = event.key === "Home" ? 0
        : event.key === "End" ? links.length - 1
        : (index + (event.key === "ArrowDown" ? 1 : -1) + links.length) % links.length;
      links[next]?.focus();
    });
    sitePanel.addEventListener("click", (event) => {
      if (event.target.closest("a")) setSiteOpen(false);
    });
    siteShell.addEventListener("focusout", (event) => {
      if (!siteShell.contains(event.relatedTarget)) setSiteOpen(false);
    });
    document.addEventListener("click", (event) => {
      if (!siteShell.contains(event.target)) setSiteOpen(false);
    });
  }

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    if (sitePanel && !sitePanel.hidden) {
      const hadSiteFocus = siteShell?.contains(document.activeElement);
      setSiteOpen(false);
      if (hadSiteFocus) siteToggle.focus();
    } else if (mobileNav?.classList.contains("is-open")) {
      setNavOpen(false);
      navToggle?.focus();
    } else if (searchShell?.contains(document.activeElement) || searchToggle?.getAttribute("aria-expanded") === "true") {
      const hadSearchFocus = searchShell?.contains(document.activeElement);
      setSearchOpen(false);
      if (hadSearchFocus) searchToggle?.focus();
    }
  });

  if (navToggle && mobileNav && drawerScrim) {
    navToggle.addEventListener("click", () => {
      const open = !mobileNav.classList.contains("is-open");
      setNavOpen(open);
      if (open) navClose?.focus();
    });
    navClose?.addEventListener("click", () => {
      setNavOpen(false);
      navToggle.focus();
    });
    drawerScrim.addEventListener("click", () => {
      setNavOpen(false);
      navToggle.focus();
    });
  }

  const copyText = async (value) => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(value);
        return;
      }
    } catch (error) {
      // Fall back for browsers that block the Clipboard API outside a secure context.
    }

    const textarea = document.createElement("textarea");
    textarea.value = value;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();
    const copied = document.execCommand("copy");
    textarea.remove();
    if (!copied) throw new Error("Clipboard copy failed");
  };

  document.querySelectorAll(".main pre > code").forEach((code) => {
    const block = code.closest(".highlight");
    if (!block || block.querySelector(".code-copy")) return;

    const button = document.createElement("button");
    button.className = "code-copy";
    button.type = "button";
    button.textContent = "COPY";
    button.setAttribute("aria-label", "Copy code to clipboard");
    block.appendChild(button);

    button.addEventListener("click", async () => {
      try {
        // Use source text: block-level highlighted lines add layout-only breaks to innerText.
        await copyText(code.textContent);
        button.textContent = "COPIED";
        button.classList.add("is-copied");
      } catch (error) {
        button.textContent = "FAILED";
      }

      window.setTimeout(() => {
        button.textContent = "COPY";
        button.classList.remove("is-copied");
      }, 1600);
    });
  });

  document.querySelectorAll(".main div.arithmatex").forEach((equation) => {
    const defaults = [
      ["tabindex", "0"],
      ["role", "region"],
      ["aria-label", "Scrollable equation"],
    ];
    const addedAttributes = new Set();
    const update = () => {
      const overflowing = equation.scrollWidth > equation.clientWidth;
      defaults.forEach(([name, value]) => {
        if (overflowing) {
          if (equation.hasAttribute(name) || (name === "aria-label" && equation.hasAttribute("aria-labelledby"))) return;
          equation.setAttribute(name, value);
          addedAttributes.add(name);
        } else if (addedAttributes.delete(name) && equation.getAttribute(name) === value) {
          equation.removeAttribute(name);
        }
      });
    };
    equation.addEventListener("keydown", (event) => {
      if (event.target !== equation || event.defaultPrevented || event.altKey ||
          event.ctrlKey || event.metaKey || event.shiftKey) return;
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      if (equation.scrollWidth <= equation.clientWidth) return;
      event.preventDefault();
      equation.scrollLeft += event.key === "ArrowRight" ? 40 : -40;
    });
    new ResizeObserver(update).observe(equation);
    // Math renderers can replace the contents without resizing the container.
    new MutationObserver(update).observe(equation, {
      childList: true, subtree: true, characterData: true,
      attributes: true, attributeFilter: ["style", "class"],
    });
    document.fonts.ready.then(update);
  });

  const trackedHeadings = Array.from(
    document.querySelectorAll(".main h2[id], .main h3[id], .main h4[id], .main h5[id], .main h6[id]"),
  );
  let trackingFrame;
  let resumedHash;

  const updateHeadingFragment = () => {
    trackingFrame = undefined;
    if (location.hash && location.hash !== resumedHash &&
        document.querySelector(".footnote li:target, sup:target > .footnote-ref")) return;
    const headerHeight = document.querySelector(".header")?.getBoundingClientRect().height ?? 0;
    const tabsHeight = document.querySelector(".tabs")?.getBoundingClientRect().height ?? 0;
    const offset = headerHeight + tabsHeight + 24;
    let activeHeading;

    trackedHeadings.forEach((heading) => {
      if (heading.getBoundingClientRect().top <= offset) activeHeading = heading;
    });

    const hash = activeHeading ? `#${activeHeading.id}` : "";
    if (window.location.hash === hash) return;

    const url = `${window.location.pathname}${window.location.search}${hash}`;
    window.history.replaceState(null, "", url);
  };

  if (trackedHeadings.length) {
    const scheduleHeadingTracking = () => {
      if (trackingFrame !== undefined) return;
      trackingFrame = window.requestAnimationFrame(updateHeadingFragment);
    };

    window.addEventListener("popstate", () => { resumedHash = undefined; });
    // Keep native anchor and history jumps intact until the reader scrolls again.
    const resumeTracking = () => { resumedHash = location.hash; };
    window.addEventListener("wheel", resumeTracking, { passive: true });
    window.addEventListener("touchmove", resumeTracking, { passive: true });
    window.addEventListener("pointerdown", resumeTracking);
    window.addEventListener("keydown", (event) => {
      if (["ArrowDown", "ArrowUp", "PageDown", "PageUp", "Home", "End", " "].includes(event.key)) {
        resumeTracking();
      }
    });
    window.addEventListener("scroll", scheduleHeadingTracking, { passive: true });
    window.addEventListener("resize", scheduleHeadingTracking);
    scheduleHeadingTracking();
  }

  document.querySelectorAll(".main table").forEach((table) => {
    const shell = document.createElement("div");
    shell.className = "table-shell";
    table.parentNode.insertBefore(shell, table);
    const scroll = document.createElement("div");
    scroll.className = "table-scroll";
    shell.appendChild(scroll);
    scroll.appendChild(table);
  });

  // Classify direct content after tables receive their scrolling wrappers.
  const contentLayout = (panel, override = null, flushClass = "tabs-flush") => {
    const children = Array.from(panel.children).filter((child) => !child.matches("summary"));
    const content = children[0];
    const hasText = Array.from(panel.childNodes).some(
      (node) => node.nodeType === Node.TEXT_NODE && node.textContent.trim(),
    );
    const singleBlock = children.length === 1 && !hasText && content && (
      content.matches("pre, .table-shell") ||
      (content.matches(".highlight") && content.querySelector("pre"))
    );
    const flush = override ? override.classList.contains(flushClass) : singleBlock;
    return flush ? "flush" : "padded";
  };

  document.querySelectorAll(".tabbed-content > .tabbed-block").forEach((panel) => {
    panel.dataset.tabLayout = contentLayout(
      panel, panel.closest(".tabs-padded, .tabs-flush"), "tabs-flush",
    );
  });

  document.querySelectorAll(".main details").forEach((details) => {
    // Explicit classes are handled by CSS, with or without JavaScript.
    if (details.closest(".details-padded, .details-flush")) return;
    details.dataset.detailsLayout = contentLayout(details);
  });

  document.querySelectorAll(".tabs-demo").forEach((group) => {
    const buttons = group.querySelectorAll("[data-tab]");
    const panels = group.querySelectorAll("[data-panel]");

    buttons.forEach((button) => {
      button.addEventListener("click", () => {
        buttons.forEach((item) => item.classList.toggle("active", item === button));
        panels.forEach((panel) => {
          panel.hidden = panel.dataset.panel !== button.dataset.tab;
        });
      });
    });
  });
});
