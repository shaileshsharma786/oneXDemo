import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
export default defineConfig({ plugins:[react()], server:{port:4312,cors:true}, build:{target:'es2022',lib:{entry:'src/entry.tsx',formats:['es'],fileName:'transaction-history'},rollupOptions:{external:['react','react-dom','react-dom/client']}} });
