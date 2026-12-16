import { getEntry } from 'astro:content';

export async function getSiteSettings() {
  const entry = await getEntry('site', 'site');
  if (!entry) throw new Error('Missing src/content/settings/site.yaml');
  return entry.data;
}

export async function getNavigation() {
  const entry = await getEntry('navigation', 'navigation');
  if (!entry) throw new Error('Missing src/content/settings/navigation.yaml');
  return entry.data;
}

export async function getHomePage() {
  const entry = await getEntry('home', 'home');
  if (!entry) throw new Error('Missing src/content/home/home.yaml');
  return entry.data;
}
