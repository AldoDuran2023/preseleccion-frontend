interface Props {
  title: string;
  items: string[];
  marker: '✓' | '★';
}

export function RequirementList({ title, items, marker }: Props) {
  if (items.length === 0) return null;
  return (
    <section>
      <h4 className="mb-2 text-sm font-semibold text-title">
        {title} <span className="font-normal text-muted">({items.length})</span>
      </h4>
      <ul className="grid list-none gap-2 p-0 text-[0.95rem]">
        {items.map((item, i) => (
          <li key={i} className="flex gap-2.5">
            <span className="flex-none font-semibold text-primary-2" aria-hidden="true">
              {marker}
            </span>
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
