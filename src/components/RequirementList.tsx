import { Icon } from './Icons';

interface Props {
  title: string;
  items: string[];
  marker: '✓' | '★';
}

export function RequirementList({ title, items, marker }: Props) {
  if (items.length === 0) return null;
  return (
    <section>
      <h4 className="mb-2.5 text-sm font-semibold text-title">
        {title} <span className="font-normal text-muted">({items.length})</span>
      </h4>
      <ul className="grid list-none gap-2.5 p-0 text-[0.95rem]">
        {items.map((item, i) => (
          <li key={i} className="flex gap-3">
            <span className="mt-0.5 grid size-5 flex-none place-items-center rounded-full bg-badge text-primary-2" aria-hidden="true">
              <Icon name={marker === '✓' ? 'check' : 'star'} size={13} />
            </span>
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
