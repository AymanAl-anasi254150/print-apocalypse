import {readFileSync,readdirSync,writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
process.chdir(fileURLToPath(new URL('../',import.meta.url)));
const read = file => readFileSync(file, 'utf8');
const parts = readdirSync('src').filter(f=>f.endsWith('.js')).sort();
const script = parts.map(f=>read('src/'+f)).join('');
const html = read('src/shell.html')
  .replace('@@STYLE@@',()=>read('src/app.css'))
  .replace('@@SCRIPT@@',()=>script);
const isolated = html.replaceAll('localStorage.', 'temporaryStore.').replace('<script>',`<script>window.__problems=[];window.addEventListener('error',e=>__problems.push(e.message));window.addEventListener('unhandledrejection',e=>__problems.push(String(e.reason)));const temporaryStore={getItem(){return null},setItem(){}};</script><script>`);
const checker = read('tools/browser-template.html').replace('@@GAME@@',()=>JSON.stringify(isolated).replaceAll('<','\\u003c'));
for(const [path,data] of [['docs/index.html',html],['docs/check.html',checker]]){
  if(process.argv.includes('--check')){
    if(read(path)!==data)throw Error('Stale build in '+path);
  } else writeFileSync(path,data);
}
