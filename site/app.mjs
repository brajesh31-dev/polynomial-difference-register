import {initial,presets,valid,inspect,plot,commit,undo,equal} from "./model.mjs";
const $=id=>document.getElementById(id);
let applied={...initial},draft={...initial},history=[];
const text=(id,s)=>{$(id).textContent=s};
const ns="http://www.w3.org/2000/svg";
function node(tag,attrs){
 const el=document.createElementNS(ns,tag);
 for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);
 return el;
}
function draw(id,r,s){
 const svg=$(id);svg.replaceChildren();
 svg.append(node("line",{x1:25,x2:235,y1:100,y2:100,class:"axis"}));
 if(!r)return;
 const p=r.samples.map((v,i)=>plot(i,v,r.scale)),last=plot(5,r.next,r.scale);
 svg.append(node("polyline",{points:p.map(q=>q.join(",")).join(" "),class:"trace"}));
 svg.append(node("line",{x1:p[4][0],y1:p[4][1],x2:last[0],y2:last[1],class:"extension"}));
 [...p,last].forEach(([cx,cy],i)=>{
  svg.append(node("circle",{cx,cy,r:4,class:i===5?"next":"sample","data-index":i}));
  const t=node("text",{x:cx,y:190,"text-anchor":"middle"});t.textContent=s.start+i;
  svg.append(t);
 });
}
function receipt(s,r){
 return (r.degree===null?"Zero polynomial":"Degree "+r.degree)+" · f("+r.at+") = "+r.next;
}
function table(r,s){
 $("heading").replaceChildren();$("rows").replaceChildren();
 const head=document.createElement("tr"),label=document.createElement("th");
 label.textContent="Order";head.append(label);
 for(let i=0;i<5;i++){
  const th=document.createElement("th");th.scope="col";th.textContent=s.start+i;head.append(th);
 }
 $("heading").append(head);
 r.rows.forEach((row,k)=>{
  const tr=document.createElement("tr"),th=document.createElement("th");
  tr.dataset.order=k;th.scope="row";th.textContent=k===0?"f(x)":"Δ"+k;tr.append(th);
  for(let i=0;i<5;i++){
   const td=document.createElement("td");td.textContent=i<row.length?row[i]:"";
   if(i===row.length-1)td.className="edge";
   tr.append(td);
  }
  $("rows").append(tr);
 });
}
function sync(){
 for(const key of ["a","b","c","d","start"])$(key).value=String(draft[key]);
}
function refresh(message){
 const a=inspect(applied);table(a,applied);draw("graph",a,applied);
 text("applied-receipt",receipt(applied,a));
 text("edge-receipt","Right edge: "+a.rows.map(row=>row.at(-1)).join(" + ")+" = "+a.next);
 text("plot-scale","Applied vertical range ±"+a.scale+(valid(draft)?
  " · draft ±"+inspect(draft).scale:" · invalid draft"));
 if(valid(draft)){
  const d=inspect(draft);draw("draft-graph",d,draft);text("draft-receipt",receipt(draft,d));
  $("apply").disabled=equal(applied,draft);text("status",message);
 }else{
  draw("draft-graph",null,draft);text("draft-receipt","Invalid draft");
  $("apply").disabled=true;text("status","Use bounded integer coefficients and start");
 }
 $("undo").disabled=history.length===0;text("history",history.length);
}
for(const key of ["a","b","c","d","start"]){
 $(key).addEventListener("input",()=>{
  draft[key]=$(key).value===""?NaN:Number($(key).value);refresh("Draft changed");
 });
}
for(const [i,p] of presets.entries()){
 const b=document.createElement("button");b.id="preset-"+i;
 b.textContent=["Quadratic","Cubic","Linear","Constant","Zero"][i];
 b.addEventListener("click",()=>{draft={...p};sync();refresh("Preset drafted");});
 $("presets").append(b);
}
$("apply").addEventListener("click",()=>{
 ({applied,history}=commit(applied,draft,history));refresh("Applied");
});
$("undo").addEventListener("click",()=>{
 ({applied,history}=undo(applied,history));draft={...applied};sync();refresh("Undone");
});
$("reset").addEventListener("click",()=>{
 applied={...initial};draft={...initial};history=[];sync();refresh("Reset");
});
sync();refresh("Ready");
