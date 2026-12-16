import { defineCollection, type SchemaContext } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const emptyToUndefined = (value: unknown) =>
  value === '' || value === null ? undefined : value;

const optionalText = z.preprocess(emptyToUndefined, z.string().optional());

const isBlank = (value: unknown): boolean =>
  value === undefined ||
  value === null ||
  value === '' ||
  value === false ||
  (typeof value === 'object' && Object.values(value).every(isBlank));

// Pages CMS can save an optional group that was left empty as fields with empty values.
const optionalGroup = <T extends z.ZodType>(schema: T) =>
  z.preprocess(
    (value) => (isBlank(value) ? undefined : value),
    schema.optional(),
  );

const flag = z.preprocess((value) => value ?? false, z.boolean());

const list = <T extends z.ZodType>(item: T) =>
  z.preprocess((value) => value ?? [], z.array(item));

const link = z.object({
  text: z.string(),
  link: z.string(),
});

const menuLink = link.extend({
  external: flag,
  date: optionalText,
});

const photo = (image: SchemaContext['image']) =>
  z
    .object({
      placeholder: z.string(),
      image: z.preprocess(emptyToUndefined, image().optional()),
      alt: optionalText,
    })
    .refine((photo) => !photo.image || photo.alt, {
      message: 'A photo needs alt text describing it',
      path: ['alt'],
    });

const pages = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/pages' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    hero: z
      .object({
        heading: z.string(),
        subheading: optionalText,
        buttonText: optionalText,
        buttonLink: optionalText,
      })
      .optional(),
  }),
});

const home = defineCollection({
  loader: glob({ pattern: 'home.{yaml,yml}', base: './src/content/home' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      description: z.string(),
      featured: z.object({
        heading: z.string(),
        text: z.string(),
        buttonText: z.string(),
        buttonLink: z.string(),
        photo: photo(image),
      }),
      countdown: z.object({
        heading: z.string(),
        registerButtonText: z.string(),
        planYourTripButtonText: z.string(),
      }),
      explore: z.object({
        heading: z.string(),
        intro: z.string(),
        cards: z.array(
          z.object({
            title: z.string(),
            text: z.string(),
            linkText: z.string(),
            link: z.string(),
            photo: photo(image),
          }),
        ),
      }),
      logbook: z.object({
        statLabel: z.string(),
        statNumber: z.string(),
        statCaption: z.string(),
        heading: z.string(),
        entries: z.array(
          z.object({
            quote: z.string(),
            cacher: z.string(),
            geoTour: z.string(),
          }),
        ),
      }),
      partner: z.object({
        eyebrow: z.string(),
        heading: z.string(),
        text: z.string(),
        primaryButton: link,
        secondaryButton: link,
        photo: photo(image),
      }),
      stories: z.object({
        eyebrow: z.string(),
        heading: z.string(),
        viewAllText: z.string(),
        viewAllLink: z.string(),
        items: z.array(
          z.object({
            collection: z.string(),
            title: z.string(),
            date: z.string(),
            link: z.string(),
            photo: photo(image),
          }),
        ),
      }),
    }),
});

const cachemore = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/cachemore' }),
  schema: ({ image }) =>
    z
      .object({
        title: z.string(),
        description: z.string(),
        startDate: z.coerce.date(),
        endDate: z.coerce.date(),
        countdownTo: optionalText.pipe(
          z.iso.datetime({ offset: true }).optional(),
        ),
        location: z.string(),
        logo: image(),
        logoAlt: z.string(),
        teaser: z.string(),
        registrationLink: z.string(),
        willAttendLink: z.string(),
        planYourTripLink: z.string(),
        footer: optionalGroup(
          z.object({
            heading: z.string(),
            details: list(z.string()),
            socialLinks: list(
              z.object({
                label: z.string(),
                link: z.url(),
                icon: z.enum(['event', 'facebook', 'group', 'mail']),
              }),
            ),
            quickLinksHeading: z.string(),
            quickLinks: list(
              z.object({
                label: z.string(),
                link: z.string(),
              }),
            ),
            map: optionalGroup(
              z.object({
                embedLink: z
                  .url()
                  .startsWith('https://www.google.com/maps/embed'),
                label: z.string(),
              }),
            ),
          }),
        ),
      })
      .refine((event) => event.endDate >= event.startDate, {
        message: 'The end date must be on or after the start date',
        path: ['endDate'],
      }),
});

const site = defineCollection({
  loader: glob({ pattern: 'site.{yaml,yml}', base: './src/content/settings' }),
  schema: z.object({
    siteName: z.string(),
    tagline: z.string(),
    contactEmail: z.email(),
    currentCacheMoreYear: z.number().int(),
    announcement: z.object({
      show: z.boolean(),
      text: z.string(),
      linkText: optionalText,
      link: optionalText,
    }),
    socialLinks: z.array(
      z.object({
        network: z.enum(['facebook', 'linkedin', 'youtube']),
        link: z.string(),
      }),
    ),
    communityGroup: link,
  }),
});

const navigation = defineCollection({
  loader: glob({
    pattern: 'navigation.{yaml,yml}',
    base: './src/content/settings',
  }),
  schema: z.object({
    headerButton: link,
    menus: z.array(
      z.object({
        label: z.string(),
        upcomingEvent: optionalGroup(
          z.object({
            eyebrow: z.string(),
            buttonText: z.string(),
          }),
        ),
        columns: z.array(
          z.object({
            heading: z.string(),
            links: list(menuLink),
            highlightLink: optionalGroup(link.extend({ external: flag })),
            feature: optionalGroup(
              z.object({
                placeholder: z.string(),
                caption: z.string(),
              }),
            ),
            button: optionalGroup(link),
            showSocialLinks: flag,
            showCommunityGroup: flag,
            note: optionalText,
          }),
        ),
      }),
    ),
    footer: z.object({
      columns: z.array(
        z.object({
          heading: z.string(),
          links: z.array(link),
        }),
      ),
      newsletter: z.object({
        heading: z.string(),
        text: z.string(),
        emailLabel: z.string(),
        buttonText: z.string(),
        signupFormAddress: optionalText,
        notConnectedNote: z.string(),
      }),
      helpHeading: z.string(),
      followHeading: z.string(),
      copyrightNotice: z.string(),
      legalLinks: z.array(link),
    }),
  }),
});

export const collections = { pages, home, cachemore, site, navigation };
