let motionOn=typeof matchMedia!=='function'||!matchMedia('(prefers-reduced-motion: reduce)').matches;
let currentFloor;
function floorState(d,report,done,zone){
 const s=state('me'),t=historyLog[d],prev=historyLog[d-1]?.me||initial();
 const bad=report&&t.r<=t.a[3],hours=report?t.a[5]:0;
 const capacity=report?(t.service?8:prev.hours):s.hours;
 const rush=report?quote(prev,t.a,t.service,d).rush:0;
 const jam=d===0&&!report&&!done;
 const running=!done&&!jam&&!bad&&(!report||t.a[4]>0);
 const night=done||d===3;
 const status=done?'Closed':jam?'Press jam':bad?'Setback':report&&!running?'Partner run':report&&hours>capacity?'Overtime':report?'Shift replay':'Standby';
 const speed=report?hours>=8?3.6:hours>=5?5.4:7.2:9;
 const detail=done?'Week complete':report?hours+' h used · '+capacity+' h available'+(t.service?' · Serviced':'')+(rush?' · Rush stock '+euros(rush):''):service?'Service scheduled · 8 h capacity':s.hours+' h available · Awaiting plan';
 return {d,zone,night,done,running,jam,bad,speed,detail,status,paper:s.paper,report,warning:!done&&(!report||bad),belt:!done&&!(zone===3&&(!report||bad))}
}
function toggleMotion(){
 motionOn=!motionOn;
 document.querySelectorAll('.floorview').forEach(e=>e.classList.toggle('still',!motionOn));
 document.querySelectorAll('.motion').forEach(e=>{e.textContent=motionOn?'Pause motion':'Play motion';e.setAttribute('aria-pressed',String(motionOn))})
}
function floorView(f,large=false){
 const zone=['Offset press','Finishing','Stock room','Dispatch'][f.zone];
 const led=f.bad||f.jam?'bad':f.done?'':'good';
 return `<div class="floorview ${f.night?'night':''} ${motionOn?'':'still'}" style="--cycle:${f.speed}s;--feed:${f.speed/3}s">
 <div class="floorbar"><small>RTM / Floor 01</small><span class="tag ${led}">● ${f.status}</span></div>
 ${factory(f)}
 <div class="floorbar"><small class="cyan">${zone}</small><small class="${f.paper<=2?'bad':''}">${f.paper<=2?'Low stock · ':''}${f.paper} lots</small></div>
 <div class="telemetry">${f.detail}</div>
 <div class="floorbar"><button class="motion" aria-pressed="${motionOn}" onclick="toggleMotion()">${motionOn?'Pause motion':'Play motion'}</button>
 ${large?'<button onclick="this.closest(\'dialog\').close()">Close ×</button>':'<button id="enlarge" onclick="inspectFloor()">Expand floor ↗</button>'}</div></div>`
}
function inspectFloor(){
 const box=document.querySelector('#inspection');
 box.innerHTML=floorView(currentFloor,true);
 box.showModal()
}
function factory(f){
 const {zone,warning:alert,running,night,belt}=f;
 const colors={
  floor:['#334967','#14243d','#203354'],wall:['#647ca1','#304767','#263a58'],steel:['#829bb8','#36486b','#485f84'],dark:['#273955','#0d1729','#17263b'],paper:['#f5fbff','#91a8c0','#bfcee0'],blue:['#74eaff','#0082b6','#00afd8'],pink:['#ff9bdf','#ab326f','#eb5599'],gold:['#ffe379','#c57228','#f7a737'],box:['#ffc28a','#ac603a','#d98b4d'],mint:['#9bffe6','#08a583','#2aecc4']
 };
 let v='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 690 475" width="690" height="475" role="img" aria-label="Isometric view of the Rotterdam print floor">';
 const p=(x,y,z)=>[315+(x-y)*28,132+(x+y)*14-z];
 const poly=(pts,c)=>v+='<polygon points="'+pts.join(' ')+'" fill="'+c+'" stroke="#0a1427" stroke-opacity=".38" stroke-width=".65"/>';
 function box(x,y,z,w,d,h,col){
 const [top,left,right]=colors[col],a=p(x,y,z+h),b=p(x+w,y,z+h),c=p(x+w,y+d,z+h),e=p(x,y+d,z+h);
 poly([e,c,p(x+w,y+d,z),p(x,y+d,z)],left);
 poly([b,c,p(x+w,y+d,z),p(x+w,y,z)],right);
 poly([a,b,c,e],top)
 }
 function dot(x,y,z,r,c){const [a,b]=p(x,y,z);v+='<circle cx="'+a+'" cy="'+b+'" r="'+r+'" fill="'+c+'"/>'}
 if(night){colors.floor=['#223050','#14213b','#243659'];colors.wall=['#505d82','#343a60','#232e52']}
 box(0,0,-24,12,10,24,'dark');box(0,0,-9,12,10,4,'blue');
 for(let i=0;i<12;i++)for(let j=0;j<10;j++)box(i,j,-5,1,1,5,'floor');
 for(let i=0;i<12;i++){
 box(i,0,0,1,.22,100,'wall');box(i,.22,47,1,.03,39,'dark');
 box(i+.06,.26,50,.87,.02,32,night?'dark':'steel');
 for(let j=0;j<3;j++){
 const h=7+(i*11+j*7)%17;
 box(i+.09+j*.27,.29,50,.24,.02,h,'wall');
 if(night)for(let k=0;k<h-4;k+=6)box(i+.15+j*.27,.32,52+k,.09,.01,2,(j+i)%2?'gold':'blue')
 }
 box(i,.29,91,1,.03,3,'blue');
 if(i%3===0)box(i,0,0,.14,.4,105,'steel')
 }
 for(let i=0;i<10;i++){
 box(0,i,0,.22,1,98,'wall');box(.22,i,84,.05,1,4,'blue');
 if(i%3===0)box(0,i,0,.42,.13,103,'steel')
 }
 for(let i=0;i<10;i++){box(8.5,i,0,.05,.6,1,'gold');box(11.6,i,0,.05,.6,1,'gold')}
 for(let i=0;i<8;i++)box(i,6.7,0,.65,.05,1,'gold');
 // Ink reservoirs
 for(let i=0;i<4;i++){
 let x=1+i*1.1;
 box(x,.65,0,.92,1,54,'dark');box(x,.65,7,.92,1,42,['blue','pink','gold','steel'][i]);box(x+.2,.88,54,.4,.4,6,'steel')
 }
 // Warehouse shelving
 for(let level=0;level<3;level++){
 box(6,.5,level*30,4.6,1.3,4,'steel');
 for(let i=0;i<4;i++){
 box(6.1+i*1.1,.6,level*30+4,.96,1,21,'box');
 box(6.5+i*1.1,.6,level*30+4,.16,1.01,21.5,'paper')
 }}
 for(let i=0;i<3;i++)box(6+i*2.23,1.72,0,.13,.14,93,'gold');
 // Conveyor and moving parcels
 box(9,2.4,0,1.8,6,16,'dark');
 if(belt)v+='<g class="rollers">';
 for(let i=0;i<24;i++)box(9,2.4+i*.25,16,1.8,.18,4,'steel');
 if(belt)v+='</g>';
 for(let x of [9,10.72])box(x,2.4,17,.09,6,5,'blue');
 for(let i=0;i<3;i++){
 v+=belt?'<g class="parcel" style="animation-delay:-'+(i+.35)*f.speed/3+'s">':'<g transform="translate('+(-45*i)+' '+(22.5*i)+')">';
 box(9.32,2.6,20,1.12,1,24,'box');box(9.77,2.59,20,.18,1.02,25,'paper');v+='</g>'
 }
 // Four-colour offset press
 box(1.2,3.3,0,6.8,2.6,21,'dark');
 box(1.2,3.3,15,6.8,2.6,3,'blue');
 for(let i=0;i<4;i++){
 let x=1.35+i*1.25;
 box(x,3.45,21,1.17,2.28,49,'paper');box(x,3.45,53,1.17,2.28,15,'dark');
 if(running)v+='<g class="plunger" style="animation-delay:-'+i*f.speed/12+'s">';
 box(x,3.45,70,1.17,2.28,5,['blue','pink','gold','steel'][i]);
 if(running)v+='</g>';
 for(let j=0;j<4;j++)box(x+.22,5.73,29+4*j,.72,.03,1.6,'steel');
 dot(x+.26,5.75,60,2,f.done?'#708198':running?'#60ffdb':f.jam||f.bad?'#ff7352':'#ffd264')
 }
 box(6.42,3.55,21,1.45,2,17,'steel');box(6.45,3.7,38,1.32,1.7,6,'paper');
 if(running){
 v+='<g class="sheet">';box(6.48,3.75,48,1.22,1.54,1,'paper');
 for(let i=0;i<4;i++)box(6.6+i*.21,4,49,.17,.9,1,['blue','pink','gold','dark'][i]);
 v+='</g>'}
 box(1.32,5.55,75,.1,.1,17,'dark');
 v+='<g class="'+(f.jam||f.bad?'beacon':'')+'">';
 const light=f.done?'#60738f':f.jam||f.bad?'#ff7054':running?'#50ffcb':'#ffce61';
 dot(1.37,5.6,95,13,light+'33');dot(1.37,5.6,95,5,light);v+='</g>';
 box(6.5,5.75,6,1,.46,49,'dark');box(6.56,6.21,32,.87,.04,19,'blue');
 for(let i=0;i<4;i++)dot(6.65+.19*i,6.26,25,1.6,'#ffe07d');
 // Paper stacks
 for(let x of [1,2.6]){box(x,7.5,0,1.5,1.46,7,'box');for(let i=0;i<(x===1?Math.min(5,state("me").paper):Math.max(0,state("me").paper-5));i++)box(x+.06,7.57,7+i*6,1.38,1.32,6,'paper')}
 // Operator
 function worker(x,y){
 for(let q of [0,.24])box(x+q,y,0,.18,.27,13,'dark');
 box(x-.04,y,13,.52,.34,17,'gold');box(x-.04,y,17,.52,.34,3,'paper');
 box(x+.03,y,30,.38,.35,11,'box');box(x-.04,y-.08,40,.52,.51,5,'gold')
 }
 if(!f.done){worker(5.15,7.3);worker(8,3)}
 if(f.paper<=2&&!f.done){v+='<g class="beacon">';box(1,9,3,3,.07,3,'gold');v+='</g>'}
 if(!f.done){
 v+='<g class="cart">';
 box(4.4,8.65,4,1.05,.8,8,'gold');box(4.53,8.73,12,.72,.64,9,'paper');
 for(const x of [4.57,5.25]){dot(x,9.47,5,5,'#0b1120');dot(x,9.47,5,2,'#90aaca')}
 v+='</g>'}
 box(6.4,8,0,1.6,1,24,'dark');box(6.4,8,24,1.6,1,5,'steel');box(6.65,8.2,29,1,.7,3,'pink');
 if(!f.done){
 v+='<g class="scanner">';box(6.67,8.18,33,.04,.74,2,'blue');v+='</g>'}
 if(f.done)return v+'</svg>';
 const [a,b]=[[306,156],[280,290],[530,130],[420,309]][zone];
 v+='<g transform="translate('+a+' '+b+')" fill="'+(alert?'#ff795e':'#47efc9')+'"><circle r="24" opacity=".2" class="pulse"/><path d="M-7 11L0 23L7 11Z"/><circle r="16"/><path stroke="#11192a" stroke-width="3.5" fill="none" d="'+(alert?'M0 -9V3M0 6V10':'M-8 0L-2 6L9 -6')+'"/></g>';
 return v+'</svg>'
}
