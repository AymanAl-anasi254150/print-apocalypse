for(let j=0;j<7;j++){
 let choice=customers[j][4]
 for(let i=0;i<3;i++){
 review(i);assert(els['#draft'].innerHTML.includes(replies[j][i]))
 play(i);openMail();assert(els['#mail'].innerHTML.includes(response(j)));assert(els['#mail'].innerHTML.includes(replies[j][i]))
 rewind();openMail();assert(!els['#mail'].innerHTML.includes(replies[j][i]))
 }
 play(choice);draw()
}
assert.equal(historyLog[3].me.sales-historyLog[2].me.sales,1060)
historyLog.length=1;draw();openMail();assert(!els['#mail'].innerHTML.includes('Greenline'))
resetGame();openMail();assert.equal(state('me').credits.length,0)
rolls[0]=1;play(1);assert(!state('me').credits.length);assert(panel.innerHTML.includes(customers[0][6]))
console.log('CEOs tests passed')
