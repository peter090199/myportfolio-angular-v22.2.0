// ---------- API envelope ----------
export interface ApiEnvelope<T> {
  success: boolean;
  message: string | null;
  data: T;
  meta?: PageMeta;
  errors?: Record<string, string[]>;
}
export interface PageMeta { current_page: number; last_page: number; per_page: number; total: number; }
export interface Paged<T> { data: T[]; meta: PageMeta; }

// ---------- Template configuration ----------
export type SectionKey = 'hero' | 'about' | 'skills' | 'projects' | 'experience' | 'services' | 'clients' | 'askpeds' | 'contact';

export interface TemplateConfig {
  mode: 'light' | 'dark';
  colors: { primary: string; secondary: string; background: string; surface: string; text: string; muted: string; border: string };
  typography: { headingFont: string; bodyFont: string; baseSize: number; headingWeight: number };
  branding: { logoText: string; logoUrl: string | null; faviconUrl: string | null };
  header: { layout: 'classic' | 'centered' | 'minimal'; sticky: boolean; showCta: boolean; ctaLabel: string; ctaLink: string; showThemeToggle: boolean };
  footer: { layout: 'simple' | 'columns' | 'minimal'; text: string; showSocial: boolean };
  hero: { layout: 'split' | 'centered' | 'minimal' | 'image'; backgroundImage: string | null; overlay: number; showCodeCard: boolean };
  sections: { key: SectionKey; visible: boolean }[];
  projectCardStyle: 'card' | 'minimal' | 'overlay' | 'list';
  buttonStyle: 'rounded' | 'pill' | 'square' | 'outline';
  contactLayout: 'split' | 'stacked' | 'centered';
  radius: number;
  animations: boolean;
}

export interface TemplatePayload { key: string; name: string; config: TemplateConfig; published_at: string | null; }

// ---------- Content ----------
export interface MenuItem {
  id: number;
  parent_id: number | null;
  menu_name: string;
  label: string | null;
  slug: string | null;
  icon: string | null;
  image_path: string | null;
  banner_path: string | null;
  image_url?: string | null;
  banner_url?: string | null;
  short_description: string | null;
  description: string | null;
  link_type: 'normal' | 'dropdown' | 'content_page' | 'project_listing' | 'external';
  route: string | null;
  url: string | null;
  open_in_new_tab: boolean;
  sort_order: number;
  record_status: number;
  seo_title: string | null;
  seo_description: string | null;
  children: MenuItem[];
}

export interface ProjectCard {
  id: number; name: string; slug: string; category: string | null; short_description: string | null;
  technologies: string[]; status: string; is_featured: boolean; project_url: string | null; github_url: string | null;
  domain: string | null; logo_url: string | null; cover_url: string | null; client: { name: string; slug: string } | null;
}
export interface ProjectDetail extends ProjectCard {
  description: string | null; features: string[] | null; role: string | null;
  started_at: string | null; completed_at: string | null;
  images: { id: number; path: string; url: string; caption: string | null }[];
  related: ProjectCard[];
  client: (ClientItem & { slug: string }) | null;
}
export interface ClientItem {
  id: number; name: string; slug: string; description: string | null; industry: string | null; location: string | null;
  website_url: string | null; domain: string | null; logo_url: string | null; cover_url: string | null;
  testimonial: string | null; testimonial_author: string | null; projects: { name: string; slug: string }[];
}
export interface SkillItem { id: number; name: string; category: string | null; level: number | null; icon: string | null; }
export interface ExperienceItem {
  id: number; title: string; company: string | null; location: string | null; employment_type: string | null;
  start_date: string | null; end_date: string | null; is_current: boolean; description: string | null;
  technologies: string[] | null; icon: string | null;
}
export interface ServiceItem { id: number; title: string; slug: string; icon: string | null; image_url: string | null; short_description: string | null; description: string | null; }

export interface SocialLink { label: string; url: string; icon?: string | null; }

export interface SiteSettings {
  site_name?: string; owner_name?: string; tagline?: string; logo_url?: string | null; favicon_url?: string | null;
  resume_url?: string | null; footer_note?: string; availability_text?: string;
  seo_title?: string; seo_description?: string; seo_keywords?: string; canonical_url?: string | null; og_image_url?: string | null;
  primary_domain?: string | null; project_domains?: { label: string; url: string }[];
  contact_email?: string; contact_phone?: string; contact_location?: string; contact_intro?: string;
  social_links?: SocialLink[];
  hero_greeting?: string; hero_title?: string; hero_subtitle?: string; hero_roles?: string[]; hero_stack?: string[];
  hero_primary_cta_label?: string; hero_primary_cta_link?: string;
  about_title?: string; about_subtitle?: string; about_body?: string; about_image_url?: string | null;
  about_highlights?: { title: string; text: string }[];
  projects_intro?: string; services_intro?: string; clients_intro?: string;
  askpeds_enabled?: boolean; askpeds_welcome?: string;
  [key: string]: unknown;
}

export interface AskPedsConfig { name: string; kind: string; disclaimer: string; welcome_message: string; suggested_questions: string[]; enabled: boolean; }

export interface SiteBootstrap {
  settings: SiteSettings;
  menus: MenuItem[];
  template: TemplatePayload;
  content: { projects: ProjectCard[]; clients: ClientItem[]; skills: SkillItem[]; experiences: ExperienceItem[]; services: ServiceItem[] };
  askpeds: AskPedsConfig;
}

export interface MediaItem {
  id: number; filename: string; original_name: string; path: string; thumbnail_path: string | null;
  url: string; thumbnail_url: string; mime_type: string; size: number; width: number | null; height: number | null;
  category: string; alt_text: string | null; created_at: string;
}

export interface AdminUser { id: number; name: string; email: string; last_login_at: string | null; }
