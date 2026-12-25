import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
process.chdir(fileURLToPath(new URL('../',import.meta.url)));
const read = path=>fs.readFileSync(path,'utf8');
const html=read('docs/index.html');
const game=html.split('<script>')[1].split('</script>')[0];
new vm.Script(read('docs/check.html').split('<script>')[1].split('</script>')[0]);
const setup=`
const els={};
const document={querySelector:s=>els[s]??={
  open:false,showModal(){this.open=true},close(){this.open=false}
}};
const confirm=()=>true;
let disk=null;
const localStorage={getItem(){return disk},setItem(k,v){disk=v}};
function check(markup){
  for(const x of markup.matchAll(/onclick="([^"]*)"/g))new Function(x[1].replaceAll('&quot;','"'));
}
`;
for(const file of fs.readdirSync('tests').filter(f=>f.endsWith('.js')).sort()){
  const source=setup+'\n'+game+'\n;'+read('tests/'+file);
  await vm.runInNewContext(source,{assert,fs,console,setTimeout},{filename:file});
  console.log('Passed',file);
}
