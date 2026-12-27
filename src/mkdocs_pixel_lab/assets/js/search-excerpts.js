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

  const mergeRanges = (ranges) => {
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

  const remapTitleRanges = (source, target, ranges) => {
    if (source === target || !ranges.length) return ranges;

    // Map each unit of the normalized title to the corresponding span in the displayed title.
    const leadingSpace = target.length - target.trimStart().length;
    const spans = [];
    for (const match of target.trim().matchAll(/\s+|\S/gu)) {
      const part = match[0];
      const start = leadingSpace + match.index;
      const span = [start, start + part.length];
      const units = /^\s/.test(part) ? 1 : part.toLowerCase().length;
      for (let unit = 0; unit < units; unit++) spans.push(span);
    }

    const normalizedOffset = (offset) => source.slice(0, offset).trimStart().replace(/\s+/g, " ").toLowerCase().length;
    const mapped = [];
    for (const [from, to] of ranges) {
      const first = spans[normalizedOffset(from)];
      const last = spans[Math.min(normalizedOffset(to), spans.length) - 1];
      if (first && last && first[0] < last[1]) mapped.push([first[0], last[1]]);
    }
    return mergeRanges(mapped);
  };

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

  return { excerpt, literalPattern, literalRanges, mergeRanges, remapTitleRanges };
})();
