import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { defineConfig } from 'astro/config';
import { unified } from '@astrojs/markdown-remark';
import tailwindcss from '@tailwindcss/vite';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import remarkHeadingAnchors from './src/markdown/remark-heading-anchors.mjs';

// Las fuentes y el CSS deben coincidir con el KaTeX que utiliza rehype-katex.
const projectRequire = createRequire(import.meta.url);
const rendererRequire = createRequire(projectRequire.resolve('rehype-katex'));
const rendererCss = join(dirname(rendererRequire.resolve('katex')), 'katex.min.css');

export default defineConfig({
  site: 'https://acosta-tomas.github.io',
  base: '/tpa-estabilizador',
  output: 'static',
  trailingSlash: 'always',
  markdown: {
    processor: unified({
      remarkPlugins: [remarkMath, remarkHeadingAnchors],
      rehypePlugins: [[rehypeKatex, { strict: 'warn' }]],
    }),
  },
  vite: {
    resolve: { alias: { '@katex-renderer-css': rendererCss } },
    plugins: [tailwindcss()],
  },
});
