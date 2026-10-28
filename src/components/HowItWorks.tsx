import type { ReactNode } from 'react';
import { useInView } from '../hooks/useInView';
import { PrivacyNotice } from './PrivacyNotice';
import { Reveal } from './Reveal';

const svg = (children: ReactNode) => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {children}
  </svg>
);

const ICONS = {
  search: svg(<><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></>),
  file: svg(<><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" /><path d="M14 3v5h5M9 13h6M9 17h6" /></>),
  edit: svg(<><path d="M12 20h9" /><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z" /></>),
  clock: svg(<><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>),
  mail: svg(<><rect x="2" y="4" width="20" height="16" rx="2" /><path d="m22 7-10 6L2 7" /></>),
  shield: svg(<><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z" /><path d="m9 12 2 2 4-4" /></>),
  info: svg(<><circle cx="12" cy="12" r="9" /><path d="M12 8v5M12 16h.01" /></>),
};

const STEPS = [
  { icon: ICONS.search, title: 'Elige tu convocatoria', text: 'Revisa los requisitos obligatorios y deseables y confirma que tu perfil encaja con el puesto.' },
  { icon: ICONS.file, title: 'Prepara tus datos', text: 'Ten a mano tu CV actualizado en PDF, tu DNI y un correo electrónico al que tengas acceso.' },
  { icon: ICONS.edit, title: 'Completa el formulario', text: 'Pulsa «Postular» y llena el formulario con información veraz. Se abrirá en una pestaña nueva.' },
  { icon: ICONS.clock, title: 'Espera la evaluación', text: 'Evaluaremos tu perfil y nos pondremos en contacto por correo con los siguientes pasos.' },
];

const TIPS = [
  { icon: ICONS.file, title: 'CV en PDF', text: 'Adjunta tu currículum únicamente en formato PDF.' },
  { icon: ICONS.mail, title: 'DNI y correo correctos', text: 'Verifica que estén bien escritos: te contactaremos por ese correo.' },
  { icon: ICONS.shield, title: 'Una sola postulación', text: 'Solo puedes enviar una postulación por convocatoria.' },
];

export function HowItWorks() {
  const { ref, inView } = useInView<HTMLOListElement>(0.25);

  return (
    <section id="como-funciona" aria-labelledby="how-title" className="pt-10 pb-20">
      <div className="page-wrap">
        <Reveal className="mb-10 max-w-2xl">
          <p className="mb-2 text-sm font-semibold tracking-wide text-accent uppercase">Cómo funciona</p>
          <h2 id="how-title" className="text-[clamp(1.5rem,3vw,2.1rem)] text-onbg">
            ¿Qué debes tener en cuenta antes de postular?
          </h2>
          <p className="mt-2 text-onbg-muted">Cuatro pasos sencillos, de la elección del puesto a la evaluación de tu perfil.</p>
        </Reveal>

        <ol ref={ref} className="mb-12 grid list-none grid-cols-1 gap-x-4 gap-y-6 p-0 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((s, i) => (
            <li
              key={s.title}
              style={{ transitionDelay: `${i * 140}ms` }}
              className={`relative transition duration-700 ease-out motion-reduce:translate-y-0 motion-reduce:opacity-100 motion-reduce:transition-none ${
                inView ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0'
              }`}
            >
              {/* conector que se dibuja entre pasos (solo escritorio) */}
              {i < STEPS.length - 1 && (
                <span aria-hidden="true" className="absolute top-[19px] right-[-8px] left-14 hidden h-0.5 overflow-hidden rounded bg-glass-line lg:block">
                  <span
                    style={{ transitionDelay: `${i * 140 + 500}ms` }}
                    className={`block h-full origin-left bg-linear-to-r from-accent to-accent/20 transition-transform duration-700 ease-out motion-reduce:scale-x-100 motion-reduce:transition-none ${
                      inView ? 'scale-x-100' : 'scale-x-0'
                    }`}
                  />
                </span>
              )}

              <span aria-hidden="true" className="relative mb-4 grid size-10 place-items-center rounded-full bg-step text-base font-semibold text-step-ink shadow-[0_6px_16px_rgba(20,40,95,0.35)] ring-4 ring-glass-line">
                {i + 1}
              </span>

              <div className="group h-[calc(100%-3.5rem)] rounded-card border border-line bg-card p-5 shadow-card transition duration-200 hover:-translate-y-1 motion-reduce:hover:transform-none">
                <span className="mb-3 grid size-11 place-items-center rounded-input bg-badge text-primary-2 transition-transform duration-200 group-hover:scale-110 motion-reduce:group-hover:transform-none">
                  {s.icon}
                </span>
                <h3 className="mb-1.5 text-[1.05rem]">{s.title}</h3>
                <p className="text-[0.92rem] text-muted">{s.text}</p>
              </div>
            </li>
          ))}
        </ol>

        <Reveal as="aside" delay={100}>
          <div aria-label="Recomendaciones importantes" role="note" className="overflow-hidden rounded-card border border-line bg-card shadow-card">
            <div className="flex items-center gap-3 border-b border-line bg-notice px-6 py-4">
              <span className="grid size-10 flex-none place-items-center rounded-full bg-notice-line text-white">{ICONS.info}</span>
              <div>
                <h3 className="text-[1.05rem]">Recomendaciones importantes</h3>
                <p className="text-sm text-muted">Revísalas antes de enviar tu postulación.</p>
              </div>
            </div>

            <ul className="grid list-none gap-4 p-6 md:grid-cols-3">
              {TIPS.map((t, i) => (
                <Reveal as="li" key={t.title} delay={200 + i * 120} className="flex gap-3 rounded-input border border-line bg-notice/60 p-4 transition-shadow duration-200 hover:shadow-card">
                  <span className="grid size-10 flex-none place-items-center rounded-input bg-card text-primary-2 shadow-sm">{t.icon}</span>
                  <div>
                    <strong className="block text-[0.95rem] text-title">{t.title}</strong>
                    <span className="text-sm text-muted">{t.text}</span>
                  </div>
                </Reveal>
              ))}
            </ul>
          </div>
        </Reveal>

        <Reveal className="mt-8">
          <PrivacyNotice />
        </Reveal>
      </div>
    </section>
  );
}
