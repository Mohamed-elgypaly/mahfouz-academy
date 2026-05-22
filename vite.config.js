import { defineConfig } from 'vite';
import { resolve } from 'path';

export default defineConfig({
  server: {
    port: 3000,
    open: false
  },
  build: {
    outDir: 'dist',
    minify: true,
    sourcemap: true,
    rollupOptions: {
      input: {
        landing: resolve(__dirname, 'mahfouz_academy_landing.html'),
        student: resolve(__dirname, 'mahfouz_student_dashboard.html'),
        teacher: resolve(__dirname, 'mahfouz_teacher_dashboard.html'),
        admin: resolve(__dirname, 'mahfouz_admin_dashboard.html')
      }
    }
  }
});

