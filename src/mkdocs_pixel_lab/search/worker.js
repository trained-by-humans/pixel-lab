// This replaces MkDocs' worker while keeping its search client and index format.
(() => {
  const inWorker = typeof importScripts === "function";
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
      if (tokenizer === lunr.tokenizer || trimsLeadingSpace) {
        this.tokenizer = (value, metadata) => {
          const tokens = tokenizer.call(this, value, metadata);
          if (typeof value === "string") restoreOriginalPositions(tokens, value, trimsLeadingSpace);
          return tokens;
        };
      }
      this.metadataWhitelist = ["position"];
      for (const entry of data.docs) this.add(entry);
    });

    globalThis.postMessage({ config: data.config });
    globalThis.postMessage({ allowSearch: true });
  };

  const search = (query) => index.search(query).map(({ ref, matchData }) => {
    const entry = documents.get(ref);
    const positions = { title: [], text: [] };
    for (const metadata of Object.values(matchData.metadata)) {
      for (const field of fields) {
        for (const position of metadata[field]?.position ?? []) {
          if (Array.isArray(position)) positions[field].push(position);
        }
      }
    }
    return { ...entry, summary: entry.text.slice(0, 200), positions, query };
  });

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
