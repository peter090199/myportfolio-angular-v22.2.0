import { Routes } from '@angular/router';

const crud = (key: string) => ({ loadComponent: () => import('./crud/crud-page').then(m => m.CrudPage), data: { crud: key } });

export const ADMIN_ROUTES: Routes = [
  { path: '', loadComponent: () => import('./dashboard/dashboard').then(m => m.Dashboard), title: 'Dashboard' },
  { path: 'templates', loadComponent: () => import('./templates/templates').then(m => m.Templates), title: 'Website templates' },
  { path: 'templates/:key', loadComponent: () => import('./templates/template-editor').then(m => m.TemplateEditor), title: 'Customize template' },
  { path: 'menus', loadComponent: () => import('./menus/menus').then(m => m.Menus), title: 'Menus' },
  { path: 'media', loadComponent: () => import('./media/media-library').then(m => m.MediaLibrary), title: 'Media library' },
  { path: 'content', loadComponent: () => import('./settings/settings').then(m => m.SettingsPage), data: { section: 'content' }, title: 'Portfolio content' },
  { path: 'projects', ...crud('projects'), title: 'Projects' },
  { path: 'clients', ...crud('clients'), title: 'Clients' },
  { path: 'skills', ...crud('skills'), title: 'Skills' },
  { path: 'experience', ...crud('experiences'), title: 'Experience' },
  { path: 'services', ...crud('services'), title: 'Services' },
  { path: 'askpeds', loadComponent: () => import('./askpeds/askpeds').then(m => m.AskPedsAdmin), title: 'AskPeds AI' },
  { path: 'messages', loadComponent: () => import('./messages/messages').then(m => m.Messages), title: 'Contact messages' },
  { path: 'seo', loadComponent: () => import('./settings/settings').then(m => m.SettingsPage), data: { section: 'seo' }, title: 'Domain & SEO' },
  { path: 'settings', loadComponent: () => import('./settings/settings').then(m => m.SettingsPage), data: { section: 'site' }, title: 'Website settings' },
];
