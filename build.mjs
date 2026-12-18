// Assemble src/ en un seul fichier index.html autonome (ouvrable par double-clic).
import { readFileSync, writeFileSync } from 'node:fs';
const r = f => readFileSync(new URL(f, import.meta.url), 'utf8');
const html = r('./src/template.html')
  .replace('/*@CSS*/', () => r('./src/style.css'))
  .replace('//@JS', () => r('./src/stage.js') + '\n' + r('./src/ui.js') + '\n' + r('./src/catalog.js'));
writeFileSync(new URL('./index.html', import.meta.url), html);
console.log('index.html généré :', (html.length / 1024).toFixed(0), 'Ko');
