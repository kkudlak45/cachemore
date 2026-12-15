// @ts-check
import { defineConfig } from 'astro/config';

// SITE and BASE are set by the deploy workflow from the repo's Pages settings.
export default defineConfig({
  site: process.env.SITE ?? 'http://localhost:4321',
  base: process.env.BASE ?? '/',
  output: 'static',
});
