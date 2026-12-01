// @ts-check
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';

export default defineConfig({
  site: 'https://guaratickets.com.br',
  // MDX: Markdown that can also use components, such as <Rate amount={1500} />.
  integrations: [mdx()],
  // Pages live at /taxas/, /duvidas/… with the slash, as the published URLs always did.
  trailingSlash: 'always',
  build: {
    format: 'directory',
    // The Content-Security-Policy in public/_headers only allows CSS and JS from files on
    // this site, so nothing may be inlined into the HTML as <style> or <script>.
    inlineStylesheets: 'never',
  },
  vite: {
    build: { assetsInlineLimit: 0 },
  },
});
