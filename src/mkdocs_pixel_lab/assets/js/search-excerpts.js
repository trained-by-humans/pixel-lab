globalThis.pixelLabSearchExcerpts = (() => {
  const length = 200;
  const context = 48;

  const literalPattern = (query) => {
    const terms = [...new Set(query.split(/\s+/))].sort((a, b) => b.length - a.length);
    const escaped = terms.map((term) => term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
    return new RegExp(escaped.join("|"), "giu");
  };

  const literalRanges = (text, pattern, offset = 0) => Array.from(text.matchAll(pattern), (match) => {
    const from = match.index + offset;
    return [from, from + match[0].length];
  });

  const splitsSurrogatePair = (text, offset) => {
    const high = text.charCodeAt(offset - 1);
    const low = text.charCodeAt(offset);
    return high >= 0xd800 && high <= 0xdbff && low >= 0xdc00 && low <= 0xdfff;
  };

  const excerpt = (text, firstMatch) => {
    let start = Math.max(0, firstMatch - context);
    if (start && !/\s/.test(text[start - 1])) {
      const boundary = text.slice(start, firstMatch).search(/\s/);
      if (boundary !== -1) start += boundary;
    }
    if (splitsSurrogatePair(text, start)) start--;

    let end = Math.min(start + length, text.length);
    if (end < text.length && !/\s/.test(text[end])) {
      const tailStart = end - context;
      const boundary = text.slice(tailStart, end).search(/\s+\S*$/);
      if (boundary !== -1 && tailStart + boundary > firstMatch) end = tailStart + boundary;
    }
    if (splitsSurrogatePair(text, end)) end--;

    const passage = text.slice(start, end);
    const trimmedStart = passage.trimStart();
    return {
      text: trimmedStart.trimEnd(),
      offset: start + passage.length - trimmedStart.length,
      prefix: start ? "…" : "",
      suffix: end < text.length ? "…" : "",
    };
  };

  return { excerpt, literalPattern, literalRanges };
})();
