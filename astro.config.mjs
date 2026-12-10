import { defineConfig } from 'astro/config';
import vercel from '@astrojs/vercel';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  output: 'server',
  adapter: vercel(),
  vite: {
    plugins: [tailwindcss()],
    ssr: {
      // Bundle sanitize-html and its CJS/ESM deps into the ESM server chunk so
      // Vercel's Node runtime never executes CJS require('htmlparser2') on an
      // ESM-only package (ERR_REQUIRE_ESM) and nft traces all remaining imports.
      noExternal: [
        'sanitize-html',
        'htmlparser2',
        'escape-string-regexp',
        'is-plain-object',
        'launder',
        'dayjs',
        'parse-srcset',
        'postcss',
        'nanoid',
        'picocolors',
        'source-map-js',
      ],
    },
  },
});

