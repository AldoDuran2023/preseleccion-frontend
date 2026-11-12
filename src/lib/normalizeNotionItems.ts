import type { Convocatoria } from '../types/convocatoria';

type Obj = Record<string, unknown>;

const DEFAULT_ESTADO = 'Activa';
const DEFAULT_DESCRIPCION = 'Convocatoria abierta para evaluación de perfil.';
const UUID = /^[0-9a-f]{8}-?[0-9a-f]{4}-?[0-9a-f]{4}-?[0-9a-f]{4}-?[0-9a-f]{12}$/i;

const FIELDS = {
  puesto: ['puesto', 'name', 'title'],
  empresa: ['empresa'],
  id: ['idconvocatoria', 'id'],
  estado: ['estado', 'status'],
  descripcion: ['descripcion', 'description'],
  obligatorios: ['requisitosobligatorios', 'obligatorios', 'requisitos'],
  deseables: ['requisitosdeseables', 'deseables'],
};

const isObj = (v: unknown): v is Obj => typeof v === 'object' && v !== null && !Array.isArray(v);

/** "Descripción" / "property_descripcion" -> "descripcion" */
function normKey(key: string): string {
  return key
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '')
    .replace(/^property(?=.)/, '');
}

/** Convierte cualquier valor de Notion (simplificado o crudo) a texto. */
function toText(value: unknown): string {
  if (value == null) return '';
  if (typeof value === 'string') return value;
  if (typeof value === 'number' || typeof value === 'boolean') return String(value);

  if (Array.isArray(value)) {
    const parts = value.map(toText).filter(Boolean);
    const isRichText = value.some((v) => isObj(v) && 'plain_text' in v);
    return parts.join(isRichText ? '' : '\n');
  }

  if (isObj(value)) {
    if (typeof value.plain_text === 'string') return value.plain_text;
    switch (value.type) {
      case 'title':
        return toText(value.title);
      case 'rich_text':
        return toText(value.rich_text);
      case 'select':
        return toText(value.select);
      case 'status':
        return toText(value.status);
      case 'multi_select':
        return toText(value.multi_select);
      case 'number':
        return toText(value.number);
      case 'formula':
        return toText(value.formula);
      case 'unique_id': {
        const uid = value.unique_id;
        if (isObj(uid) && uid.number != null) {
          return uid.prefix ? `${uid.prefix}-${uid.number}` : String(uid.number);
        }
        return '';
      }
    }
    if (typeof value.name === 'string') return value.name;
    if (typeof value.string === 'string') return value.string;
    if (isObj(value.text) && typeof value.text.content === 'string') return value.text.content;
    if (value.prefix != null && value.number != null) return `${value.prefix}-${value.number}`;
  }
  return '';
}

function buildLookup(source: unknown): Map<string, unknown> {
  const map = new Map<string, unknown>();
  if (!isObj(source)) return map;
  for (const [key, val] of Object.entries(source)) {
    const nk = normKey(key);
    if (nk && !map.has(nk)) map.set(nk, val);
  }
  return map;
}

function pick(lookups: Map<string, unknown>[], candidates: string[], accept = (t: string) => !!t): string {
  for (const lookup of lookups) {
    for (const candidate of candidates) {
      const text = toText(lookup.get(candidate)).trim();
      if (accept(text)) return text;
    }
  }
  return '';
}

export function splitRequisitos(text: string): string[] {
  return text
    .split(/\r?\n|•|·/)
    .map((line) => line.trim().replace(/^[-*]+\s*/, '').trim())
    .filter(Boolean);
}

function unwrapList(raw: unknown): unknown[] {
  if (Array.isArray(raw)) return raw;
  if (isObj(raw)) {
    for (const key of ['data', 'items', 'results']) {
      if (Array.isArray(raw[key])) return raw[key] as unknown[];
    }
    return [raw];
  }
  return [];
}

export function normalizeNotionItems(raw: unknown): Convocatoria[] {
  const result: Convocatoria[] = [];

  for (const entry of unwrapList(raw)) {
    const item = isObj(entry) && isObj(entry.json) ? entry.json : entry;
    if (!isObj(item)) continue;

    const lookups = [buildLookup(item), buildLookup(item.properties)];
    const puesto = pick(lookups, FIELDS.puesto);
    if (!puesto) continue;

    const position = result.length + 1;
    const idConvocatoria =
      pick(lookups, FIELDS.id, (t) => !!t && !UUID.test(t)) || `CONV-${String(position).padStart(2, '0')}`;

    result.push({
      key: `${idConvocatoria}-${position}`,
      idConvocatoria,
      puesto,
      empresa: pick(lookups, FIELDS.empresa, (t) => !!t && !UUID.test(t)) || undefined,
      estado: pick(lookups, FIELDS.estado) || DEFAULT_ESTADO,
      descripcion: pick(lookups, FIELDS.descripcion) || DEFAULT_DESCRIPCION,
      obligatorios: splitRequisitos(pick(lookups, FIELDS.obligatorios)),
      deseables: splitRequisitos(pick(lookups, FIELDS.deseables)),
    });
  }

  return result;
}
