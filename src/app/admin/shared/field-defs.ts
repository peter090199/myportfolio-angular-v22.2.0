import { FormArray, FormControl, FormGroup, Validators } from '@angular/forms';

export type FieldType =
  | 'text' | 'textarea' | 'number' | 'toggle' | 'select' | 'multiselect' | 'date' | 'url' | 'email'
  | 'tags' | 'image' | 'gallery' | 'list' | 'icon' | 'color';

export interface FieldOption { value: unknown; label: string; }

export interface FieldDef {
  key: string;
  label: string;
  type: FieldType;
  required?: boolean;
  hint?: string;
  span?: 1 | 2;
  rows?: number;
  min?: number;
  max?: number;
  maxLength?: number;
  placeholder?: string;
  options?: FieldOption[];
  /** Load select options from an admin endpoint (paginated list). */
  optionsFrom?: { endpoint: string; value: string; label: string };
  /** Sub-fields for `list` (array of small objects). */
  itemFields?: FieldDef[];
  mediaCategory?: string;
  default?: unknown;
}

/** Build a reactive form from field definitions and an initial value. */
export function buildForm(fields: FieldDef[], value: Record<string, any> = {}): FormGroup {
  const group: Record<string, any> = {};
  for (const f of fields) {
    const v = value[f.key] ?? f.default ?? defaultFor(f);
    if (f.type === 'list') {
      group[f.key] = new FormArray(((v as any[]) ?? []).map(item => buildForm(f.itemFields ?? [], item)));
    } else if (f.type === 'gallery') {
      group[f.key] = new FormArray(((v as any[]) ?? []).map(img => new FormGroup({
        path: new FormControl(img.path, Validators.required),
        caption: new FormControl(img.caption ?? null),
      })));
    } else {
      const validators = [];
      if (f.required) validators.push(f.type === 'tags' || f.type === 'multiselect' ? Validators.minLength(1) : Validators.required);
      if (f.maxLength) validators.push(Validators.maxLength(f.maxLength));
      if (f.type === 'email') validators.push(Validators.email);
      if (f.type === 'url') validators.push(Validators.pattern(/^https?:\/\/.+/i));
      if (f.type === 'number' && f.min !== undefined) validators.push(Validators.min(f.min));
      if (f.type === 'number' && f.max !== undefined) validators.push(Validators.max(f.max));
      group[f.key] = new FormControl(v, validators);
    }
  }
  return new FormGroup(group);
}

function defaultFor(f: FieldDef): unknown {
  switch (f.type) {
    case 'toggle': return false;
    case 'tags': case 'multiselect': case 'list': case 'gallery': return [];
    default: return null;
  }
}

/** Normalise values for the API (empty strings → null, numbers parsed). */
export function cleanValue(fields: FieldDef[], raw: Record<string, any>): Record<string, any> {
  const out: Record<string, any> = {};
  for (const f of fields) {
    let v = raw[f.key];
    if (typeof v === 'string') v = v.trim();
    if (v === '') v = null;
    if (f.type === 'number' && v !== null && v !== undefined) v = Number(v);
    if (f.type === 'list' && Array.isArray(v)) v = v.map(item => cleanValue(f.itemFields ?? [], item));
    out[f.key] = v;
  }
  return out;
}
