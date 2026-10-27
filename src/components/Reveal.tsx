import type { ReactNode } from 'react';
import { useInView } from '../hooks/useInView';

interface Props {
  children: ReactNode;
  delay?: number;
  className?: string;
  as?: 'div' | 'li' | 'aside';
}

/** Aparece suavemente (fade + subida) al entrar al viewport. Sin movimiento con reduced-motion. */
export function Reveal({ children, delay = 0, className = '', as: Tag = 'div' }: Props) {
  const { ref, inView } = useInView<HTMLDivElement>();
  return (
    <Tag
      ref={ref as never}
      style={{ transitionDelay: `${delay}ms` }}
      className={`transition duration-700 ease-out motion-reduce:translate-y-0 motion-reduce:opacity-100 motion-reduce:transition-none ${
        inView ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0'
      } ${className}`}
    >
      {children}
    </Tag>
  );
}
