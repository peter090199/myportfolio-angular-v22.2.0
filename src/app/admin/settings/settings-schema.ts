import { FieldDef } from '../shared/field-defs';

export interface SettingsGroup { group: string; title: string; icon: string; description?: string; fields: FieldDef[]; }

export const SETTINGS_GROUPS: Record<string, SettingsGroup> = {
  general: {
    group: 'general', title: 'Website identity', icon: 'badge',
    fields: [
      { key: 'site_name', label: 'Website name', type: 'text', required: true, maxLength: 120 },
      { key: 'owner_name', label: 'Owner name', type: 'text', maxLength: 120 },
      { key: 'tagline', label: 'Tagline', type: 'text', span: 2, maxLength: 200 },
      { key: 'availability_text', label: 'Availability badge', type: 'text', maxLength: 120, placeholder: 'Available for projects' },
      { key: 'footer_note', label: 'Footer note', type: 'text', maxLength: 300 },
      { key: 'logo_path', label: 'Logo', type: 'image', mediaCategory: 'branding' },
      { key: 'favicon_path', label: 'Favicon', type: 'image', mediaCategory: 'branding', hint: 'Square PNG works best. A template favicon overrides this.' },
      { key: 'resume_path', label: 'Resume file path / URL', type: 'text', span: 2, hint: 'e.g. /assets/resume/pedroyorpo-resume.pdf' },
    ],
  },
  contact: {
    group: 'contact', title: 'Contact information', icon: 'contact_mail',
    fields: [
      { key: 'contact_email', label: 'Email', type: 'email' },
      { key: 'contact_phone', label: 'Phone', type: 'text', maxLength: 40 },
      { key: 'contact_location', label: 'Location', type: 'text', maxLength: 160 },
      { key: 'contact_intro', label: 'Intro text', type: 'textarea', rows: 2, maxLength: 500 },
    ],
  },
  social: {
    group: 'social', title: 'Social links', icon: 'share',
    fields: [{ key: 'social_links', label: 'Links', type: 'list', hint: 'Only https:// URLs. Icon = optional Material Symbol name.', itemFields: [
      { key: 'label', label: 'Label', type: 'text', placeholder: 'GitHub' },
      { key: 'url', label: 'URL', type: 'text', placeholder: 'https://github.com/…' },
      { key: 'icon', label: 'Icon', type: 'text', placeholder: 'code' },
    ] }],
  },
  seo: {
    group: 'seo', title: 'Search engines & sharing', icon: 'travel_explore',
    fields: [
      { key: 'seo_title', label: 'SEO title', type: 'text', span: 2, maxLength: 160 },
      { key: 'seo_description', label: 'SEO description', type: 'textarea', rows: 3, maxLength: 320 },
      { key: 'seo_keywords', label: 'Keywords (comma separated)', type: 'text', span: 2, maxLength: 500 },
      { key: 'canonical_url', label: 'Canonical URL', type: 'url', placeholder: 'https://yourdomain.com', hint: 'Base URL used for canonical links and social previews.' },
      { key: 'og_image_path', label: 'Social sharing image', type: 'image', mediaCategory: 'branding', hint: '1200×630 recommended.' },
    ],
  },
  domain: {
    group: 'domain', title: 'Domains', icon: 'language',
    description: 'For reference and links only — DNS and hosting are never changed automatically.',
    fields: [
      { key: 'primary_domain', label: 'Primary portfolio domain', type: 'text', placeholder: 'pedroyorpo.dev' },
      { key: 'force_https', label: 'Always link with HTTPS', type: 'toggle' },
      { key: 'project_domains', label: 'Project domains & URLs', type: 'list', itemFields: [
        { key: 'label', label: 'Project', type: 'text' },
        { key: 'url', label: 'URL (https://…)', type: 'text' },
      ] },
    ],
  },
  content: {
    group: 'content', title: 'Hero & About', icon: 'article',
    fields: [
      { key: 'hero_greeting', label: 'Hero greeting', type: 'text', placeholder: "Hi, I'm" },
      { key: 'hero_title', label: 'Hero title / name', type: 'text' },
      { key: 'hero_subtitle', label: 'Hero subtitle', type: 'textarea', rows: 2, maxLength: 500 },
      { key: 'hero_roles', label: 'Rotating roles (typing effect)', type: 'tags' },
      { key: 'hero_stack', label: 'Highlighted technologies', type: 'tags' },
      { key: 'hero_primary_cta_label', label: 'Main button label', type: 'text', maxLength: 40 },
      { key: 'hero_primary_cta_link', label: 'Main button link', type: 'text', placeholder: '/#projects' },
      { key: 'about_title', label: 'About title', type: 'text' },
      { key: 'about_subtitle', label: 'About subtitle', type: 'text' },
      { key: 'about_body', label: 'About text', type: 'textarea', rows: 6, maxLength: 5000, hint: 'Separate paragraphs with a blank line.' },
      { key: 'about_image_path', label: 'Portrait / about image', type: 'image', mediaCategory: 'branding' },
      { key: 'about_highlights', label: 'About highlights', type: 'list', itemFields: [
        { key: 'title', label: 'Title', type: 'text' }, { key: 'text', label: 'Text', type: 'text' },
      ] },
      { key: 'projects_intro', label: 'Projects section intro', type: 'textarea', rows: 2 },
      { key: 'services_intro', label: 'Services section intro', type: 'textarea', rows: 2 },
      { key: 'clients_intro', label: 'Clients section intro', type: 'textarea', rows: 2 },
    ],
  },
  askpeds: {
    group: 'askpeds', title: 'AskPeds AI behaviour', icon: 'smart_toy',
    fields: [
      { key: 'askpeds_enabled', label: 'AskPeds AI enabled on the website', type: 'toggle', span: 2 },
      { key: 'askpeds_welcome', label: 'Welcome message', type: 'textarea', rows: 3, maxLength: 500 },
      { key: 'askpeds_fallback', label: 'Unknown-question fallback', type: 'textarea', rows: 3, maxLength: 500 },
    ],
  },
};

export const SETTINGS_SECTIONS: Record<string, { title: string; subtitle: string; groups: string[] }> = {
  content: { title: 'Portfolio content', subtitle: 'Hero, about and section intros shown on the homepage.', groups: ['content'] },
  seo: { title: 'Domain & SEO', subtitle: 'How the site appears in search results and when shared.', groups: ['seo', 'domain'] },
  site: { title: 'Website settings', subtitle: 'Identity, contact details and social links.', groups: ['general', 'contact', 'social'] },
};
