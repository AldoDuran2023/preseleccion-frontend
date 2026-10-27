import { fold } from '../lib/filterConvocatorias';

/** Resalta (sin distinguir tildes ni mayúsculas) las coincidencias de la búsqueda. */
export function Highlight({ text, query }: { text: string; query: string }) {
  const q = fold(query.trim());
  const folded = fold(text);
  if (!q || folded.length !== text.length) return <>{text}</>;

  const parts: React.ReactNode[] = [];
  let from = 0;
  let at = folded.indexOf(q);
  while (at !== -1) {
    if (at > from) parts.push(text.slice(from, at));
    parts.push(
      <mark key={at} className="rounded bg-[#ffe08a] px-0.5 text-[#14285f]">
        {text.slice(at, at + q.length)}
      </mark>,
    );
    from = at + q.length;
    at = folded.indexOf(q, from);
  }
  parts.push(text.slice(from));
  return <>{parts}</>;
}
