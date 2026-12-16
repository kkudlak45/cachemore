export function url(path = '/'): string {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  return `${base}/${path.replace(/^\//, '')}`;
}

export function resolveLink(link: string): string {
  return link.startsWith('/') && !link.startsWith('//') ? url(link) : link;
}
