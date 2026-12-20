// Tiny BibTeX reader for src/data/papers.bib (paste entries from Google Scholar).
// Extra fields used by the site: preview={file.png}, pdf={url}, html={url},
// code={url}, blog={url}, selected={true}.
import raw from '../data/papers.bib?raw';

export type Paper = {
  key: string;
  type: string;
  title: string;
  authors: string[]; // "First Last"
  venue: string;
  year: number;
  fields: Record<string, string>;
};

function readValue(s: string, i: number): [string, number] {
  if (s[i] === '{') {
    let depth = 0, j = i;
    for (; j < s.length; j++) {
      if (s[j] === '{') depth++;
      else if (s[j] === '}' && --depth === 0) break;
    }
    return [s.slice(i + 1, j), j + 1];
  }
  if (s[i] === '"') {
    const j = s.indexOf('"', i + 1);
    return [s.slice(i + 1, j), j + 1];
  }
  const m = /^[^,}\s]+/.exec(s.slice(i))!;
  return [m[0], i + m[0].length];
}

const clean = (v: string) =>
  v.replace(/[{}]/g, '').replace(/--/g, '–').replace(/\\&/g, '&').replace(/\s+/g, ' ').trim();

function parse(src: string): Paper[] {
  const out: Paper[] = [];
  const re = /@(\w+)\s*\{\s*([^,\s]+)\s*,/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(src))) {
    const type = m[1].toLowerCase();
    if (type === 'string' || type === 'comment') continue;
    let i = re.lastIndex;
    const fields: Record<string, string> = {};
    while (i < src.length) {
      while (/[\s,]/.test(src[i])) i++;
      if (src[i] === '}') break;
      const f = /^(\w+)\s*=\s*/.exec(src.slice(i));
      if (!f) break;
      i += f[0].length;
      const [v, next] = readValue(src, i);
      fields[f[1].toLowerCase()] = v;
      i = next;
    }
    re.lastIndex = i;
    const authors = (fields.author ?? '')
      .split(/\s+and\s+/)
      .map((a) => clean(a))
      .filter((a) => a && a !== 'others')
      .map((a) => (a.includes(',') ? a.split(',').reverse().map((x) => x.trim()).join(' ') : a));
    if ((fields.author ?? '').match(/\band\s+others\b/)) authors.push('…');
    out.push({
      key: m[2],
      type,
      title: clean(fields.title ?? ''),
      authors,
      venue: clean(fields.journal ?? fields.booktitle ?? ''),
      year: Number(fields.year),
      fields,
    });
  }
  return out;
}

export const papers = parse(raw).sort((a, b) => b.year - a.year);
export const isMe = (name: string) => /^(Joseph|J\.?)( T\.?)? Costello$/.test(name);
