assert.equal(currentFloor.status,'Press jam')
assert(!factory(currentFloor).includes('plunger'))
inspectFloor()
assert(els['#inspection'].innerHTML.includes('Press jam'))
play(0);assert(currentFloor.running);assert(factory(currentFloor).includes('plunger'))
rewind();assert(currentFloor.jam)
rolls[0]=1;play(0);assert(currentFloor.bad);assert(!currentFloor.running)
resetGame();rolls.fill(100)
for(let d=0;d<7;d++){
 draw();play(0);assert.equal(currentFloor.paper,state('me').paper)
 if(d===3){assert.equal(currentFloor.status,'Overtime')}
}
draw();assert(currentFloor.done);assert(!/class="(plunger|cart|scanner|rollers|parcel|pulse)"/.test(factory(currentFloor)))
console.log('Floor rendering states passed')
