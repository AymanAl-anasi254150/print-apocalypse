let labRows=[],running=false,duo=['ECHO','ORACLE'];
const labSeed=762514;
function openLab(){
 const box=document.querySelector('#lab');
 if(!box.open)box.showModal();
 if(!running&&!labRows.length)runLab(100)
}
const labHead='<div class="row"><small class="cyan">Strategy lab</small><button onclick="this.closest(\'dialog\').close()">Close ×</button></div>';
async function runLab(count){
 if(running)return;
 running=true;
 const box=document.querySelector('#lab'),random=stream(labSeed),rows=[],paths=[];
 try{
 for(let i=0;i<count;i++){
  if(i%100===0){
   box.innerHTML=labHead+'<h2>Comparing CEOs</h2><p>'+i+' of '+count+' simulated weeks</p><progress max="'+count+'" value="'+i+'"></progress>';
   await new Promise(resolve=>setTimeout(resolve,0))
  }
  rows.push(compareWeek(random,paths))
 }
 labRows=rows;labPaths=paths;inspected=Math.min(count,inspected);renderLab()
 }finally{running=false}
}
function selectPair(k,id){
 if(duo[1-k]===id)duo.reverse();else duo[k]=id;
 renderLab()
}
function matchup(rows,left,right){
 const ids=Object.keys(profiles),i=ids.indexOf(left),j=ids.indexOf(right);
 const spreads=rows.map(row=>row[i].points-row[j].points);
 const wins=spreads.filter(x=>x>0).length,ties=spreads.filter(x=>x===0).length;
 const avg=mean(spreads),margin=1.96*Math.sqrt(mean(spreads.map(x=>(x-avg)**2))/(rows.length-1));
 return {wins,ties,losses:rows.length-wins-ties,avg,margin}
}
let metric='points', inspected=3, focusCEO='ECHO',labPaths=[];
const metrics={points:'Score',cash:'Cash',trust:'Trust'};
const metricText=(x,k=metric)=>(k==='cash'?'€':'')+x.toLocaleString('en-US',{maximumFractionDigits:2});
function seriesFor(id){
 const col=Object.keys(profiles).indexOf(id);
 return labRows.map((row,i)=>({v:row[col][metric],week:i+1}))
}
function drawAnalytics(){
 const values=Object.keys(profiles).map(id=>{
  const list=seriesFor(id).map(t=>t.v).sort((a,b)=>a-b);
  return {id,avg:mean(list),low:mean(list.slice(0,list.length/5))}
 }).sort((a,b)=>b.avg-a.avg);
 const max=metric==='trust'?100:Math.ceil(values[0].avg/500)*500;
 const bins=Array.from({length:10},()=>[]);
 const source=seriesFor(focusCEO);
 const step=metric==='trust'?10:Math.ceil(Math.max(...source.map(x=>x.v))/1000)*100;
 for(const t of source)bins[Math.max(0,Math.ceil(t.v/step)-1)].push(t.week);
 const peak=Math.max(...bins.map(b=>b.length));
 const hit=bins.findIndex(b=>b.includes(inspected));
 return `<div class="labbuttons metricTabs">${Object.entries(metrics).map(([k,v])=>`<button aria-pressed="${metric===k}" onclick="metric='${k}';refreshCharts()">${v}</button>`).join('')}</div>
 <div class="dashgrid"><section><small>Average ${metrics[metric]} · all weeks</small>
 ${values.map(x=>`<button class="rankbar" onclick="focusCEO='${x.id}';refreshCharts()" aria-pressed="${focusCEO===x.id}" style="--id:${profiles[x.id][2]}"><span>${x.id}</span><span class="meter"><i style="width:${100*x.avg/max}%"></i><em style="left:${100*x.low/max}%"></em></span><b>${metricText(x.avg)}</b></button>`).join('')}
 <p class="note">Select a CEO. The white mark shows its average for the lowest 20% by this metric.</p></section>
 <section><small>${focusCEO} · ${metrics[metric]} distribution</small>
 <div class="histo" style="--id:${profiles[focusCEO][2]}">${bins.map((b,k)=>{
 const range=metricText(k*step+(k?1:0))+'–'+metricText((k+1)*step);
 return `<button ${b.length?'onclick="setWeek('+b[0]+')"':'disabled'} title="${range} · ${b.length} weeks" aria-label="${range} · ${b.length} weeks" aria-pressed="${b.includes(inspected)}"><i style="height:${b.length?Math.max(3,100*b.length/peak):0}%"></i></button>`
 }).join('')}</div>
 <div class="row"><small>0</small><small>${metricText(step*5)}</small><small>${metricText(step*10)}</small></div>
 <p class="note">${metricText(hit*step+(hit?1:0))}–${metricText((hit+1)*step)} · ${bins[hit].length} weeks. Choose a bar to inspect its first week.</p></section></div>
 <div class="letter explorer">
 <div class="row"><small>Inspect week</small><div class="stepper"><button aria-label="Previous week" onclick="setWeek(inspected-1)">−</button><input id="weekNum" type="number" aria-label="Week number" min="1" max="${labRows.length}" value="${inspected}" onchange="setWeek(this.value)"><button aria-label="Next week" onclick="setWeek(inspected+1)">+</button></div></div>
 <input id="weekRange" type="range" min="1" max="${labRows.length}" value="${inspected}" aria-label="Select week" oninput="document.querySelector('#weekNum').value=this.value" onchange="setWeek(this.value)">
 <div class="matrix"><b>CEO</b><b>Score</b><b>Cash</b><b>Trust</b>${labRows[inspected-1].map(r=>`<b style="color:${profiles[r.id][2]}">${r.id}</b>${['points','cash','trust'].map(k=>`<span class="${r.id===focusCEO&&k===metric?'selectedCell':''}">${metricText(r[k],k)}</span>`).join('')}`).join('')}</div>
 ${weekTrace(focusCEO,inspected)}
 </div>`
}
function setWeek(n){
 inspected=Math.max(1,Math.min(labRows.length,Math.round(Number(n))||1));
 refreshCharts()
}
function refreshCharts(){document.querySelector('#analytics').innerHTML=drawAnalytics()}
function weekTrace(id,n){
 const row=labRows[n-1].find(x=>x.id===id);
 let s=initial();
 const shifts=labPaths[n-1].map((roll,d)=>{
  const {b,fix}=rankMoves(id,s,d)[0],hit=roll<=b[3],prior=s;
  s=outcome(s,b,hit,fix,d);
  return `<div class="trace"><small>D${d+1}</small><div>${b[0]}${fix?' + service':''}<br><small class="${hit?'bad':'good'}">Roll ${roll} · ${hit?'Setback':'Clear'} · ${signed(s.trust-prior.trust)} trust</small></div><b>${euros(s.cash-prior.cash)}</b></div>`
 }).join('');
 return `<p>${id} · Week ${n} · ${euros(row.cash)} + 15 × ${row.trust} = ${row.points.toLocaleString('en-US')} points</p>
 <details><summary>Inspect seven decisions</summary>${shifts}</details>`
}

function renderLab(){
 const count=labRows.length,[left,right]=duo;
 const summary=summarize(labRows);
 const pair=matchup(labRows,left,right),model=exactPair(left,right);
 const pct=n=>(100*n).toFixed(1)+'%';
 const pick=k=>`<select aria-label="CEO ${k+1}" onchange="selectPair(${k},this.value)">${Object.keys(profiles).map(id=>`<option ${duo[k]===id?'selected':''}>${id}</option>`).join('')}</select>`;
 const blockSize=Math.max(100,count/10);
 const blocks=[];
 for(let i=0;i<count;i+=blockSize)blocks.push(matchup(labRows.slice(i,i+blockSize),left,right).avg);
 document.querySelector('#lab').innerHTML=labHead+`<h2>${count.toLocaleString('en-US')} matched weeks</h2>
 <p>Four CEOs face the same seven jobs and daily rolls. Score = cash + 15 × trust.</p>
 <div class="labbuttons">${[100,1000,10000].map(n=>`<button aria-pressed="${n===count}" onclick="runLab(${n})">${n.toLocaleString('en-US')}</button>`).join('')}</div>
 <div id="analytics">${drawAnalytics()}</div><h3>Strategy comparison</h3>
 <div class="matrix"><b>CEO</b><b>Mean</b><b>Low 20%</b><b>Trust</b>${summary.map(x=>`<b style="color:${profiles[x.id][2]}">${x.id}</b><span>${x.avg.toFixed(1)}</span><span>${x.low.toFixed(1)}</span><span>${x.trust.toFixed(1)}</span>`).join('')}</div>
 <p class="note">Low 20% averages each CEO’s worst fifth of weeks. Trust is out of 100.</p>
 <div class="letter"><div class="row">${pick(0)} vs ${pick(1)}</div>
 <p>${left} · ${pair.wins} wins · ${pair.ties} ties · ${pair.losses} losses</p>
 <div class="resultbar" aria-hidden="true"><i style="width:${100*pair.wins/count}%;background:${profiles[left][2]}"></i><i style="width:${100*pair.ties/count}%;background:#ddd"></i><i style="flex:1;background:${profiles[right][2]}"></i></div>
 <p>Mean gap for ${left} <b>${signed(+pair.avg.toFixed(2))} points</b><br>Approx. 95% interval · ${(pair.avg-pair.margin).toFixed(2)} to ${(pair.avg+pair.margin).toFixed(2)}</p>
 <p>Exact model gap · ${signed(+(model.first-model.second).toFixed(2))} points<br>${pct(model.wins)} wins · ${pct(model.ties)} ties · ${pct(model.losses)} losses</p></div>
 <details class="reason"><summary>How reliable is the gap?</summary>
 <p>Mean gaps by consecutive group of ${blockSize} weeks</p><p>${blocks.map(x=>signed(+x.toFixed(1))).join(' · ')}</p>
 <p>The interval uses the paired score differences, plus or minus 1.96 standard errors. It measures sampling variation within this game.</p>
 <p>The exact calculation splits each day’s possible rolls at both risk thresholds and weights every resulting branch. It assumes independent uniform rolls and fixed policies, including ECHO’s fixed planning samples. The seven jobs stay the same.</p></details>
 <p class="note">Seed ${labSeed} · Larger runs include the smaller runs. Fictional data. Your saved game is unchanged.</p>
 <button class="go" onclick="exportLab()">Export ${count*4} results ↓</button>`
}
function labCSV(){
 return ['week,ceo,score,cash,trust',...labRows.flatMap((row,i)=>row.map(r=>[i+1,r.id,r.points,r.cash,r.trust].join(',')))].join('\n')
}
function exportLab(){
 const csv=labCSV();
 const link=document.createElement('a');
 link.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));
 link.download='CEO-comparison-'+labRows.length+'.csv';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),3000)
}

