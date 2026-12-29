export const initial={a:0,b:1,c:0,d:0,start:0};
export const presets=[initial,{a:1,b:0,c:0,d:0,start:0},
 {a:0,b:0,c:2,d:1,start:-2},{a:0,b:0,c:0,d:3,start:2},
 {a:0,b:0,c:0,d:0,start:0}];
export const valid=s=>["a","b","c","d"].every(k=>Number.isInteger(s[k])&&
 s[k]>=-3&&s[k]<=3)&&Number.isInteger(s.start)&&s.start>=-2&&s.start<=2;
const zero=v=>v===0?0:v;
export function evaluate(s,x){
 return zero(((s.a*x+s.b)*x+s.c)*x+s.d);
}
export function inspect(s){
 if(!valid(s))throw new RangeError("Use integer coefficients −3 to 3 and start −2 to 2");
 const samples=Array.from({length:5},(_,i)=>evaluate(s,s.start+i));
 const rows=[samples];
 while(rows.at(-1).length>1){
  const prev=rows.at(-1);rows.push(prev.slice(1).map((v,i)=>zero(v-prev[i])));
 }
 const next=zero(rows.reduce((sum,row)=>sum+row.at(-1),0));
 const degree=s.a!==0?3:s.b!==0?2:s.c!==0?1:s.d!==0?0:null;
 return {samples,rows,next,degree,at:s.start+5,scale:Math.max(1,...samples.map(Math.abs),Math.abs(next))};
}
export const plot=(i,v,scale)=>[25+42*i,100-75*v/scale];
export const equal=(a,b)=>["a","b","c","d","start"].every(k=>a[k]===b[k]);
export function commit(applied,draft,history){
 inspect(draft);
 return equal(applied,draft)?{applied,history}:
  {applied:{...draft},history:[...history,applied].slice(-32)};
}
export function undo(applied,history){
 return history.length?{applied:history.at(-1),history:history.slice(0,-1)}:
  {applied,history};
}
