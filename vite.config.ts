import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';
import { viteSingleFile } from 'vite-plugin-singlefile';

// `--mode single` genera un único HTML para probar; el modo normal genera la PWA.
export default defineConfig(({ mode }) => ({
  base: './',
  build: mode === 'single' ? { outDir: 'dist-single' } : {},
  plugins: mode === 'single' ? [viteSingleFile()] : [VitePWA({
    registerType: 'autoUpdate',
    includeAssets: ['apple-touch-icon.png', 'icon.svg'],
    manifest: {
      name: 'DinoMates', short_name: 'DinoMates', lang: 'es',
      display: 'standalone', orientation: 'portrait',
      background_color: '#aee7f5', theme_color: '#aee7f5',
      icons: [
        { src: 'icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any maskable' },
        { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
        { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
        { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
      ],
    },
  })],
}));
