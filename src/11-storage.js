const saveKey='print-apocalypse-v09'; // Compatible with the v0.9 save format.
let guided=true,restoring=false;
function saveWeek(report){
 if(restoring)return;
 try{
  const path=historyLog.map((t,d)=>[days[d].indexOf(t.a)-2,t.service]);
  localStorage.setItem(saveKey,JSON.stringify({seed,rival,guided,path,report,service,checkpoint}));
  document.querySelector('#save').textContent='Saved on this device'
 }catch{document.querySelector('#save').textContent='Session only · storage unavailable'}
}
function boot(){
 let saved;
 try{saved=JSON.parse(localStorage.getItem(saveKey))}catch{}
 if(!saved){seed=5729;rival='NOVA';guided=true;start();return}
 try{
  const {path}=saved;
  if(!Number.isSafeInteger(saved.seed)||!Object.keys(profiles).includes(saved.rival)||!Array.isArray(path)||path.length>7)throw Error();
  restoring=true;seed=saved.seed;rival=saved.rival;guided=saved.guided===true;start();
  for(const [index,fix] of path){
   if(![0,1,2].includes(index)||typeof fix!=='boolean'||(fix&&state('me').hours===8))throw Error();
   service=fix;play(index)
  }
  service=saved.service===true&&path.length<7&&state('me').hours<8&&!saved.report;
  checkpoint=validSnapshot(saved.checkpoint)?saved.checkpoint:null;restoring=false;draw(saved.report===true&&path.length>0)
 }catch{restoring=false;seed=5729;rival='NOVA';guided=true;start()}
}
