import {defineConfig} from 'vite'; import react from '@vitejs/plugin-react'; import fs from 'node:fs';
const wgsl={name:'wgsl',load(id:string){if(id.endsWith('.wgsl'))return `export default {wgsl:${JSON.stringify(fs.readFileSync(id,'utf8'))}}`}};
export default defineConfig({plugins:[wgsl,react()],base:'./',server:{proxy:{'/kj5gby':{target:'https://www.cenzontle.us',changeOrigin:true}}}})
