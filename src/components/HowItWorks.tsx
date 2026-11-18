import { Icon } from './Icons';
import { PrivacyNotice } from './PrivacyNotice';
import { Reveal } from './Reveal';

const STEPS = [
  { icon: 'search', title: 'Elige un aviso', text: 'Lee los requisitos y confirma que tu perfil encaja con el puesto.' },
  { icon: 'file', title: 'Prepara tus datos', text: 'Ten a mano tu CV en PDF, tu DNI y un correo al que tengas acceso.' },
  { icon: 'send', title: 'Postula y espera', text: 'Completa el formulario una sola vez por convocatoria. Te escribiremos por correo.' },
];

export function HowItWorks() {
  return (
    <section id="como-funciona" aria-labelledby="how-title" className="pt-6 pb-20">
      <div className="page-wrap">
        <Reveal className="mb-8 max-w-xl">
          <h2 id="how-title" className="text-[clamp(1.5rem,3vw,2rem)] text-onbg">
            Postular es simple
          </h2>
          <p className="mt-2 text-onbg-muted">Tres pasos, de la elección del puesto a la evaluación de tu perfil.</p>
        </Reveal>

        <ol className="m-0 mb-14 grid list-none grid-cols-1 gap-4 p-0 sm:grid-cols-3">
          {STEPS.map((s, i) => (
            <Reveal as="li" key={s.title} delay={i * 100} className="rounded-card border border-line bg-card p-6 shadow-card">
              <span aria-hidden="true" className="mb-4 grid size-12 place-items-center rounded-input bg-badge text-primary-2">
                <Icon name={s.icon} size={24} />
              </span>
              <h3 className="mb-1.5 text-[1.05rem]">
                <span className="mono mr-2 text-sm text-muted">{i + 1}</span>
                {s.title}
              </h3>
              <p className="text-[0.95rem] text-muted">{s.text}</p>
            </Reveal>
          ))}
        </ol>

        <Reveal>
          <PrivacyNotice />
        </Reveal>
      </div>
    </section>
  );
}
