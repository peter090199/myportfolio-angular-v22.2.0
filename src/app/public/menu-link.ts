import { MenuItem } from '../core/models';

export type ResolvedLink =
  | { kind: 'external'; href: string; newTab: boolean }
  | { kind: 'internal'; path: string; fragment?: string; query?: Record<string, string>; newTab: boolean }
  | { kind: 'none' };

/** Turns a menu item (any link type) into something a template can render. */
export function resolveLink(item: Pick<MenuItem, 'link_type' | 'route' | 'url' | 'slug' | 'open_in_new_tab'>): ResolvedLink {
  const newTab = !!item.open_in_new_tab;
  switch (item.link_type) {
    case 'external':
      return item.url && /^https?:\/\//i.test(item.url) ? { kind: 'external', href: item.url, newTab } : { kind: 'none' };
    case 'dropdown':
      return { kind: 'none' };
    case 'content_page':
      return item.slug ? { kind: 'internal', path: `/page/${item.slug}`, newTab } : { kind: 'none' };
    default:
      return internal(item.route || (item.link_type === 'project_listing' ? '/projects' : '/'), newTab);
  }
}

export function internal(route: string, newTab = false): ResolvedLink {
  if (/^https?:\/\//i.test(route)) return { kind: 'external', href: route, newTab };
  const [pathAndQuery, fragment] = route.split('#');
  const [path, qs] = (pathAndQuery || '/').split('?');
  const query = qs ? Object.fromEntries(new URLSearchParams(qs).entries()) : undefined;
  return { kind: 'internal', path: path || '/', fragment: fragment || undefined, query, newTab };
}
