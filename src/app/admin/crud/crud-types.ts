import { FieldDef, FieldOption } from '../shared/field-defs';

export interface CrudColumn {
  key: string;
  label: string;
  type?: 'text' | 'bool' | 'image' | 'chips' | 'badge' | 'date' | 'count' | 'level';
}

export interface CrudConfig {
  title: string;
  subtitle?: string;
  icon: string;
  endpoint: string;          // e.g. 'admin/projects'
  singular: string;          // e.g. 'project'
  columns: CrudColumn[];
  fields: FieldDef[];
  primary: string;           // column used as the row title
  reorderable?: boolean;
  publishKey?: 'is_published' | 'is_active';
  filters?: { key: string; label: string; options: FieldOption[] }[];
  publicLink?: (row: Record<string, any>) => string | null;
  dialogWidth?: string;
}
