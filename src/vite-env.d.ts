/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_EMISOR_RUC?: string;
  readonly VITE_EMISOR_RAZON?: string;
  readonly VITE_EMISOR_DIRECCION?: string;
  readonly VITE_N8N_WEBHOOK_URL?: string;
  readonly VITE_N8N_FORM_URL?: string;
  readonly VITE_N8N_APPLY_URL?: string;
  readonly VITE_N8N_PAGO_URL?: string;
  readonly VITE_N8N_ESTADO_URL?: string;
  readonly VITE_N8N_REGISTRO_URL?: string;
  readonly VITE_N8N_ACCESO_URL?: string;
  readonly VITE_N8N_PANEL_URL?: string;
  readonly VITE_PAGO_MODO?: string;
  readonly VITE_BASE?: string;
  readonly VITE_N8N_ARCO_FORM_URL?: string;
  readonly VITE_POLICY_VERSION?: string;
  readonly VITE_CONTACT_EMAIL?: string;
  readonly VITE_RETENTION_MONTHS?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
