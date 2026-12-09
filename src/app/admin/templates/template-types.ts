import { TemplateConfig } from '../../core/models';

export interface TemplateListItem {
  key: string;
  name: string;
  description: string;
  defaults: TemplateConfig;
  has_draft: boolean;
  draft_updated_at: string | null;
  is_live: boolean;
}

export interface TemplateOptions {
  fonts: string[];
  sections: string[];
  header_layouts: string[];
  footer_layouts: string[];
  hero_layouts: string[];
  project_card_styles: string[];
  button_styles: string[];
  contact_layouts: string[];
  modes: string[];
}

export interface TemplateIndex {
  templates: TemplateListItem[];
  live: { key: string; published_at: string; id: number } | null;
  options: TemplateOptions;
}

export interface HistoryRow {
  id: number;
  is_current: boolean;
  note: string | null;
  published_at: string;
  template: { key: string; name: string };
  publisher: { username: string; email: string } | null;
}

export type Device = 'desktop' | 'tablet' | 'mobile';
export const DEVICE_WIDTH: Record<Device, number> = { desktop: 1366, tablet: 820, mobile: 390 };
