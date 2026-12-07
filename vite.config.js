import { defineConfig } from 'vite';
export default defineConfig({
  esbuild:{jsx:'automatic'},
  define:{__VOKORA_BUILD__:JSON.stringify(process.env.VOKORA_BUILD_ID || 'development')},
  server:{host:'127.0.0.1',proxy:{'/api':'http://127.0.0.1:8080'}},
  build:{target:'es2022'},
});
