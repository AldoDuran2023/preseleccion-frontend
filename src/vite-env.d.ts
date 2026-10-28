/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_N8N_WEBHOOK_URL?: string;
  readonly VITE_N8N_FORM_URL?: string;
  readonly VITE_N8N_APPLY_URL?: string;
  readonly VITE_BASE?: string;
  readonly VITE_N8N_ARCO_FORM_URL?: string;
  readonly VITE_POLICY_VERSION?: string;
  readonly VITE_CONTACT_EMAIL?: string;
  readonly VITE_RETENTION_MONTHS?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
