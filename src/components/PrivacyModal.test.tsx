// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { PrivacyModal } from './PrivacyModal';

const URL_FORM = 'https://n8n.example/form/abc';

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe('PrivacyModal', () => {
  it('abre el formulario de n8n solo al pulsar «Continuar»', () => {
    const open = vi.spyOn(window, 'open').mockReturnValue(null);
    const onClose = vi.fn();
    render(<PrivacyModal puesto="Analista" formUrl={URL_FORM} onClose={onClose} />);

    expect(screen.getByRole('dialog').getAttribute('aria-modal')).toBe('true');
    expect(open).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: /continuar al formulario/i }));
    expect(open).toHaveBeenCalledTimes(1);
    expect(open).toHaveBeenCalledWith(URL_FORM, '_blank', 'noopener,noreferrer');
    expect(onClose).toHaveBeenCalled();
  });

  it('«Cancelar» y Esc cierran sin abrir el formulario', () => {
    const open = vi.spyOn(window, 'open').mockReturnValue(null);
    const onClose = vi.fn();
    render(<PrivacyModal puesto="Analista" formUrl={URL_FORM} onClose={onClose} />);

    fireEvent.click(screen.getByRole('button', { name: 'Cancelar' }));
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(2);
    expect(open).not.toHaveBeenCalled();
  });

  it('enlaza a la política y aclara dónde se da el consentimiento', () => {
    render(<PrivacyModal puesto="Analista" formUrl={URL_FORM} onClose={() => {}} />);
    expect(screen.getByRole('link', { name: /política de privacidad/i }).getAttribute('href')).toBe('#privacidad');
    expect(screen.getByText(/consentimiento legal se otorga en el formulario/i)).toBeTruthy();
  });
});
