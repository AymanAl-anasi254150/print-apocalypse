function roundtrip(){
 let before=JSON.stringify([historyLog,showingReport,rival,seed,service,guided,panel.innerHTML])
 historyLog=[];rival='INK';seed=1984;boot()
 assert.equal(JSON.stringify([historyLog,showingReport,rival,seed,service,guided,panel.innerHTML]),before)
 for(const x of Object.values(els))check(x.innerHTML||'')
}
for(const id of Object.keys(profiles)){
 chooseCEO(id);roundtrip()
 for(let j=0;j<7;j++){
 service=state('me').hours<8;draw();review(j%3);openMail();roundtrip()
 play(j%3);roundtrip();draw();roundtrip()
 }
}
disk='broken';boot();assert.equal(historyLog.length,0);assert.equal(rival,'NOVA')
console.log('Resume and control syntax checks passed')
