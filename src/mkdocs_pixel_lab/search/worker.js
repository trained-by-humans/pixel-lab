// This replaces MkDocs' worker while keeping its search client and index format.
(() => {
  const inWorker = typeof importScripts === "function";
  if (inWorker) importScripts("../assets/js/search-excerpts.js");
  const documents = new Map();
  const fields = ["title", "text"];
  let index;

  const assetUrl = (name) => inWorker ? name : window.joinUrl(window.base_url, "search/" + name);
  const loadScript = async (name) => {
    if (inWorker) {
      importScripts(assetUrl(name));
      return;
    }
    await new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = assetUrl(name);
      script.onload = resolve;
      script.onerror = reject;
      document.head.append(script);
    });
  };

  const restoreOriginalPositions = (tokens, text, trimsLeadingSpace) => {
    const source = trimsLeadingSpace ? text.trimStart() : text;
    const skipped = text.length - source.length;
    if (skipped === 0 && source.toLowerCase().length === source.length) return;

    // Each lowercased UTF-16 code unit points back to the start of its original character.
    const offsets = [];
    let offset = skipped;
    for (const character of source) {
      const units = character.toLowerCase().length;
      for (let unit = 0; unit < units; unit++) offsets.push(offset);
      offset += character.length;
    }
    for (const token of tokens) {
      if (!token.metadata.position) continue;
      const [start, length] = token.metadata.position;
      const from = offsets[start];
      const last = offsets[start + length - 1];
      if (from === undefined || last === undefined) continue;
      const end = last + (text.codePointAt(last) > 0xffff ? 2 : 1);
      token.metadata.position = [from, end - from];
    }
  };

  const trimTokens = (tokens, trimmer) => {
    for (const token of tokens) {
      const original = token.toString();
      trimmer(token);
      const trimmed = token.toString();
      const position = token.metadata.position;
      if (position && trimmed.length !== original.length) {
        token.metadata.position = trimmed ? [position[0] + original.indexOf(trimmed), trimmed.length] : undefined;
      }
    }
  };

  const init = async () => {
    const response = await fetch(assetUrl("search_index.json"));
    if (!response.ok) throw new Error("Could not load the MkDocs search index.");
    const data = await response.json();
    const languages = data.config.lang?.length ? data.config.lang : ["en"];
    const otherLanguages = languages.filter((language) => language !== "en");
    await loadScript("lunr.js");
    if (languages.length > 1 || otherLanguages.length) {
      await loadScript("lunr.stemmer.support.js");
      if (languages.length > 1) await loadScript("lunr.multi.js");
      if (languages.includes("ja") || languages.includes("jp")) await loadScript("tinyseg.js");
      for (const language of otherLanguages) await loadScript("lunr." + language + ".js");
    }
    if (data.config.separator) lunr.tokenizer.separator = new RegExp(data.config.separator);

    for (const entry of data.docs) documents.set(entry.location, entry);
    index = data.index ? lunr.Index.load(data.index) : lunr(function () {
      if (languages.length > 1) {
        this.use(lunr.multiLanguage(...languages));
      } else if (otherLanguages.length && lunr[languages[0]]) {
        this.use(lunr[languages[0]]);
      }
      this.ref("location");
      for (const field of fields) this.field(field);
      const tokenizer = this.tokenizer;
      // The Japanese and Chinese tokenizers also trim preceding whitespace before measuring.
      const trimsLeadingSpace = tokenizer === lunr.ja?.tokenizer || tokenizer === lunr.zh?.tokenizer;
      const needsOriginalPositions = tokenizer === lunr.tokenizer || trimsLeadingSpace;
      const [firstStep] = this.pipeline.toJSON();
      const trimmer = /^(?:trimmer(?:-|$)|lunr-multi-trimmer-)/.test(firstStep)
        ? lunr.Pipeline.registeredFunctions[firstStep]
        : undefined;
      // Run the configured trimmer before translating its token bounds to the original text.
      if (trimmer) this.pipeline.remove(trimmer);
      if (trimmer || needsOriginalPositions) {
        this.tokenizer = (value, metadata) => {
          const tokens = tokenizer.call(this, value, metadata);
          if (trimmer) trimTokens(tokens, trimmer);
          if (needsOriginalPositions && typeof value === "string") {
            restoreOriginalPositions(tokens, value, trimsLeadingSpace);
          }
          return tokens;
        };
      }
      this.metadataWhitelist = ["position"];
      for (const entry of data.docs) this.add(entry);
    });

    globalThis.postMessage({ config: data.config });
    globalThis.postMessage({ allowSearch: true });
  };

  function* matchPositions(terms, field) {
    for (const term of terms) {
      for (const position of term[field]?.position ?? []) {
        if (Array.isArray(position)) yield position;
      }
    }
  }

  const highlightRanges = (text, pattern, positions, offset = 0) => {
    const ranges = globalThis.pixelLabSearchExcerpts.literalRanges(text, pattern);
    for (const [position, length] of positions) {
      const from = Math.max(0, position - offset);
      const to = Math.min(text.length, position + length - offset);
      if (from < to) ranges.push([from, to]);
    }
    ranges.sort(([a], [b]) => a - b);
    const merged = [];
    for (const range of ranges) {
      const previous = merged[merged.length - 1];
      if (previous && range[0] < previous[1]) {
        previous[1] = Math.max(previous[1], range[1]);
      } else {
        merged.push(range);
      }
    }
    return merged;
  };

  const search = (query) => {
    const trimmedQuery = query.trim();
    if (!trimmedQuery) return [];
    const { excerpt, literalPattern } = globalThis.pixelLabSearchExcerpts;
    const pattern = literalPattern(trimmedQuery);
    const matches = index.search(query);
    const titledPages = new Set(matches.map(({ ref }) => ref).filter((ref) => !ref.includes("#")));
    return matches.map(({ ref, matchData }) => {
      const { title, text, location } = documents.get(ref);
      const matchedTerms = Object.values(matchData.metadata);
      let firstMatch = text.length;
      for (const [position] of matchPositions(matchedTerms, "text")) {
        firstMatch = Math.min(firstMatch, position);
        if (firstMatch === 0) break;
      }
      if (firstMatch === text.length) firstMatch = text.search(pattern);

      const preview = excerpt(text, firstMatch);
      const excerptRanges = highlightRanges(preview.text, pattern, matchPositions(matchedTerms, "text"), preview.offset);
      const result = {
        location,
        title,
        summary: preview.prefix + preview.text + preview.suffix,
        highlights: {
          title: highlightRanges(title, pattern, matchPositions(matchedTerms, "title")),
          summary: excerptRanges.map(([from, to]) => [from + preview.prefix.length, to + preview.prefix.length]),
        },
        query: trimmedQuery,
      };
      const [page] = location.split("#", 1);
      // Supply the parent title once when there is no page-level match.
      if (!titledPages.has(page)) {
        const pageTitle = documents.get(page)?.title;
        if (pageTitle) result.pageTitle = pageTitle;
        titledPages.add(page);
      }
      return result;
    });
  };

  const reportError = (error) => console.error(error);
  if (inWorker) {
    globalThis.onmessage = ({ data }) => {
      if (data.init) {
        init().catch(reportError);
      } else if (data.query) {
        globalThis.postMessage({ results: search(data.query) });
      }
    };
  } else {
    window.init = () => init().catch(reportError);
    window.search = search;
  }
})();
