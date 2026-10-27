import type { ReactNode } from 'react';

interface Props {
  variant?: 'empty' | 'error';
  title: string;
  message: string;
  actions?: ReactNode;
}

export function StateBox({ variant = 'empty', title, message, actions }: Props) {
  const isError = variant === 'error';
  return (
    <div className="mt-6 flex flex-col items-center gap-2.5 rounded-card border border-dashed border-input-line bg-card px-6 py-10 text-center">
      <div
        aria-hidden="true"
        className={`grid size-13 place-items-center rounded-full text-2xl font-semibold ${
          isError ? 'border-2 border-danger text-danger' : 'bg-badge text-primary-2'
        }`}
      >
        {isError ? '!' : '∅'}
      </div>
      <h3 className="text-[1.15rem]">{title}</h3>
      <p className="max-w-md text-[0.95rem] text-muted">{message}</p>
      {actions && <div className="mt-2 flex flex-wrap justify-center gap-3">{actions}</div>}
    </div>
  );
}
