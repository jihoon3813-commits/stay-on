import { defineConfig } from 'vite';

export default defineConfig({
  base: './',
  server: {
    port: 5180
  },
  build: {
    rollupOptions: {
      input: {
        main: 'index.html',
        admin: 'admin.html',
        catalog: 'catalog.html',
        privacy: 'privacy.html',
        accountDeletion: 'account-deletion.html'
      }
    }
  }
});
