const initial=()=>({credits:[],cash:1000,trust:70,paper:6,hours:8,sales:0,expenses:0});
let service=false;
function quote(s,a,repair,d=historyLog.length){
 const [name,margin,trust,risk,lots,hours,expense]=a;
 const rush=Math.max(0,lots-s.paper)*85;
 const overtime=Math.max(0,hours-(repair?8:s.hours))*70;
 const maintenance=repair?95:0;
 const repeat=s.credits.includes(d-3)?120:0;
 const sales=margin+expense+repeat, costs=expense+rush+overtime+maintenance;
 return {repeat,sales,expense,rush,overtime,maintenance,costs,net:sales-costs};
}
function outcome(s,a,bad,repair=false,d=historyLog.length){
 const q=quote(s,a,repair,d), loss=bad?400:0;
 const used=a[5], capacity=repair?8:s.hours;
 const nextHours=Math.max(4,Math.min(8,capacity+(used<=4?2:used>=7?-2:0)-(bad?1:0)));
 const paper=Math.min(10,Math.max(0,s.paper-a[4])+(d<6?2:0));
 const credits=!bad&&d<4&&a===days[d][customers[d][4]+2]?[...s.credits,d]:s.credits;
 return {credits,cash:s.cash+q.net-loss,trust:s.trust+previewTrust(s,a,bad),
 paper,hours:nextHours,sales:s.sales+q.sales,expenses:s.expenses+q.costs+loss};
}
