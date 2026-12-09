import { defineConfig } from 'vite';
import { fileURLToPath } from 'node:url';
import { IMAGES } from './src/data.js';
import { pictureHTML } from './src/picture.js';

// index.html içindeki <!--pic name|alt|sizes|class|eager--> işaretlerini
// avif/webp/jpg kaynaklı, boyutları belirtilmiş <picture> etiketlerine çevirir.
// Böylece hikâye görselleri JS'e bağlı kalmadan, CLS olmadan yüklenir.
const responsivePictures = () => ({
  name: 'patikozmos-pictures',
  transformIndexHtml(html) {
    return html.replace(/<!--pic (.+?)-->/g, (_, args) => {
      const [name, alt = '', sizes = '100vw', cls = '', eager = ''] = args.split('|').map((s) => s.trim());
      if (!IMAGES[name]) throw new Error(`Bilinmeyen görsel: ${name}`);
      return pictureHTML(name, { alt, sizes, cls, eager: eager === 'eager' });
    });
  },
});

export default defineConfig({
  plugins: [responsivePictures()],
  // iki sayfa: mağaza (/) ve müşteri paneli (/panel/)
  build: {
    rolldownOptions: {
      input: {
        main: fileURLToPath(new URL('./index.html', import.meta.url)),
        panel: fileURLToPath(new URL('./panel/index.html', import.meta.url)),
      },
    },
  },
  // Railway gibi barındırma ortamlarında `npm start` (vite preview) her alan adından erişilebilsin
  preview: { host: '0.0.0.0', allowedHosts: true },
});
