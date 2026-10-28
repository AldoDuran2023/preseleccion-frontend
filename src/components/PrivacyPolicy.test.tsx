// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

afterEach(() => {
  cleanup();
  vi.unstubAllEnvs();
  vi.resetModules();
});

describe('PrivacyPolicy', () => {
  it('muestra la versión y los meses de conservación desde las variables de entorno', async () => {
    vi.stubEnv('VITE_POLICY_VERSION', 'v9.9-test');
    vi.stubEnv('VITE_RETENTION_MONTHS', '12');
    vi.resetModules();
    const { PrivacyPolicy } = await import('./PrivacyPolicy');
    render(<PrivacyPolicy />);

    expect(screen.getAllByText(/v9\.9-test/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/12 meses/).length).toBeGreaterThan(0);
    expect(screen.getByText(/datos de prueba de personas ficticias/)).toBeTruthy();
  });
});
