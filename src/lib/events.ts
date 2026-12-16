import { getCollection, type CollectionEntry } from 'astro:content';
import { getSiteSettings } from './settings';

export type CacheMoreEvent = CollectionEntry<'cachemore'>;

export function eventYear(event: CacheMoreEvent): number {
  return event.data.startDate.getUTCFullYear();
}

export async function getEvents(): Promise<CacheMoreEvent[]> {
  const events = await getCollection('cachemore');
  return events.sort((a, b) => eventYear(b) - eventYear(a));
}

export async function getCurrentEvent(): Promise<CacheMoreEvent> {
  const { currentCacheMoreYear } = await getSiteSettings();
  const event = (await getEvents()).find(
    (event) => eventYear(event) === currentCacheMoreYear,
  );
  if (!event) {
    throw new Error(
      `No event in src/content/cachemore/ starts in ${currentCacheMoreYear}, the currentCacheMoreYear in site.yaml`,
    );
  }
  return event;
}

const utc = (options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat('en-US', { ...options, timeZone: 'UTC' });

export function formatDateRange(start: Date, end: Date): string {
  const month = utc({ month: 'long' });
  const day = utc({ day: 'numeric' });
  const year = utc({ year: 'numeric' });
  const startText = `${month.format(start)} ${day.format(start)}`;
  if (start.getTime() === end.getTime()) {
    return `${startText}, ${year.format(start)}`;
  }
  if (year.format(start) !== year.format(end)) {
    return `${startText}, ${year.format(start)}-${month.format(end)} ${day.format(end)}, ${year.format(end)}`;
  }
  const endText =
    month.format(start) === month.format(end)
      ? day.format(end)
      : `${month.format(end)} ${day.format(end)}`;
  return `${startText}-${endText}, ${year.format(end)}`;
}

export function formatDateRangeWithoutYear(start: Date, end: Date): string {
  const range = formatDateRange(start, end);
  return start.getUTCFullYear() === end.getUTCFullYear()
    ? range.replace(/, \d{4}$/, '')
    : range;
}
