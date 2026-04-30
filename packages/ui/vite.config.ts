import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import mdx from '@mdx-js/rollup';
import rehypePrettyCode from 'rehype-pretty-code';

export default defineConfig({
  plugins: [
    // MDX plugin MUST come before React plugin
    // @ts-expect-error — rehype-pretty-code types don't align perfectly with unified plugin array
    mdx({
      providerImportSource: '@mdx-js/react',
      rehypePlugins: [
        [rehypePrettyCode, { theme: 'github-dark', keepBackground: true }],
      ],
    }),
    react({ include: /\.(jsx|tsx|mdx)$/ }),
  ],
  server: {
    port: 5173,
    proxy: {
      '/api': { target: 'http://localhost:7340', changeOrigin: true },
    },
  },
  resolve: {
    alias: { '@': '/src' },
  },
});
