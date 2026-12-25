
const days=[
['The press goes silent','The main press jams. A festival needs 8,000 wristbands by noon. A missed handoff means a rush reprint.',['Repair on site',390,3,45],['Hire a partner',160,6,10],['Deliver in batches',300,-2,18]],
['Wrong venue on 5,000 flyers','The venue changed after approval. The client needs help before doors open. A setback means the correction misses the event.',['Cover the reprint',-180,14,5],['Use address labels',30,4,25],['Charge full price',210,-9,10]],
['Paper shortage','The supplier has one recycled pallet left. Two clients expect it. A setback means an emergency paper purchase.',['Split the pallet',180,5,20],['Outsource both jobs',90,9,12],['Keep the larger job',460,-12,30]],
['Midnight rush','An exhibition offers a last-minute banner contract. A setback means paying for damaged rolls.',['Run overnight',650,2,65],['Share production',270,4,12],['Keep regular jobs',205,3,0]],
['The blue looks purple','A client questions the proof for a launch campaign. A setback means a rejected print run.',['Send a new proof',100,9,5],['Trust the preset',475,-2,42],['Book a colour check',210,6,15]],
['The bridge closes','A courier is stuck across the river. A setback means paying for a second delivery.',['Charter a van',130,7,5],['Wait for clearance',420,-4,40],['Split the route',250,3,15]],
['One last order','A stadium wants 20,000 souvenir cards before the final. A setback means paying a late fee.',['Take all 20,000',850,4,75],['Guarantee half',415,5,18],['Supply VIP cards',300,6,0]]
];
const panel=document.querySelector('#panel');
let seed=5729,historyLog=[],rolls=[];
const euros=n=>(n<0?'−':'')+'€'+Math.abs(n).toLocaleString('en-US');
const signed=n=>n>0?'+'+n:n;
const score=s=>s.cash+15*s.trust;
// Inputs per contract: paper lots, press hours and direct expense.
const jobs=[
 [[4,8,370],[0,2,600],[3,6,440]],
 [[4,7,480],[1,3,200],[4,7,480]],
 [[4,7,300],[0,5,490],[3,6,310]],
 [[5,10,570],[2,5,670],[2,4,270]],
 [[1,3,240],[4,7,290],[2,4,280]],
 [[1,2,420],[1,2,130],[2,4,290]],
 [[7,11,880],[4,7,560],[2,4,330]]
];
days.forEach((day,d)=>day.slice(2).forEach((a,i)=>a.push(...jobs[d][i])));
// Each account has a stated priority. Meeting it on time unlocks repeat work.
const customers=[
 ['Noor Bakker','Harbour Live','08:05','Gates open at noon. If the press is down, please book a partner. We need all 8,000 wristbands in one shipment.',1,
 ['The repair worked. Next time, please give us a backup plan.','One box, eight thousand bands. I’ll send the exhibition work your way.','The second batch arrived just in time. We had to open a second check-in desk.'],
 'We ran out of bands at the gate. The rush reprint came too late.'],
 ['Mika Vos','Studio Delfshaven','09:20','We changed venues after sign-off. Could you cover the reprint? All 5,000 flyers need the new address before tonight.',0,
 ['Thank you for absorbing that cost. I’ll book the launch proofs with you.','The labels worked, though it took six volunteers to apply them.','We paid the second invoice, but we’ll need to review our budget.'],
 'The doors opened before we could distribute the corrected flyers.'],
 ['Lina Smit','Greenline Co-op','07:45','Both shops need recycled stock. Can you split the last pallet so neither shop misses the campaign?',0,
 ['Both shops have enough for launch. I’ll book you for distribution too.','The partner printers matched our paper spec. Thanks for arranging it.','Our smaller shop has nothing for launch. We needed an even split.'],
 'The emergency stock arrived after the shops opened.'],
 ['Noor Bakker','Harbour Live','18:10','Our exhibition opens tomorrow. Can you share the banner run with another printer? We need a backup if a roll tears.',1,
 ['The overnight crew pulled it off. All the banners are up.','Both printers delivered. I’ve recommended you to the stadium team.','We found another supplier. Thanks for declining before the deadline.'],
 'The damaged banners left two stands without signage.'],
 ['Mika Vos','Studio Delfshaven','10:15','The blue looks purple on our launch proof. Please send a new proof before committing to the full run.',0,
 ['The second proof matches our sample. Approved.','The final colour looks fine, but we needed to see it first.','The colour report reassured our designer. We can sign off now.'],
 'Our designer rejected the print run. The blue still looks purple.'],
 ['Lina Smit','Greenline Co-op','14:30','The bridge is shut. Please split the deliveries so our west bank shops can open first.',2,
 ['The van took the tunnel. Both teams have their boxes.','The courier just arrived. Our volunteers waited all afternoon.','West bank first was exactly right. Both teams are unpacking now.'],
 'The second delivery missed our setup window.'],
 ['Jules de Wit','Maas Stadium','06:40','We need 20,000 cards for the final. We can source half elsewhere if you guarantee 10,000 before kickoff.',1,
 ['All twenty thousand arrived. The stands look incredible.','Your half arrived exactly on schedule. The other printer covered the rest.','The VIP cards look great. We used digital passes for everyone else.'],
 'Kickoff came first. We’re applying the late fee.']
];
const replies=[
 ['We’ll repair the press here and run the full order.','We’ll book a partner for one complete shipment.','We’ll send the wristbands in separate batches.'],
 ['We’ll cover the cost of the new run.','We’ll print correction labels for the flyers.','We can reprint at our standard price.'],
 ['We’ll divide the pallet equally.','We’ll book two outside printers.','We can only supply the larger shop.'],
 ['We’ll run the banners overnight in-house.','We’ll divide the work between two printers.','We can’t take the rush job tonight.'],
 ['We’ll send another proof for approval.','We’ll proceed with the saved colour settings.','We’ll arrange an independent colour check.'],
 ['We’ll charter a van for the entire shipment.','We’ll wait for the bridge to reopen.','We’ll split the route and start on the west bank.'],
 ['We’ll take the full run of 20,000.','We’ll guarantee 10,000 before kickoff.','We can only supply the VIP batch.']
];
