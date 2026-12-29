import test from "node:test";
import assert from "node:assert/strict";
import {initial,inspect,evaluate,plot,commit,undo} from "../site/model.mjs";
const coefficients=[[1],[-1,1],[1,-2,1],[-1,3,-3,1],[1,-4,6,-4,1]];
function oracle(s,x){
 const X=BigInt(x);
 return BigInt(s.a)*X**3n+BigInt(s.b)*X**2n+BigInt(s.c)*X+BigInt(s.d);
}
test("All bounded polynomials against direct BigInt and binomial differences",()=>{
 let cases=0;
 for(let a=-3;a<=3;a++)for(let b=-3;b<=3;b++){
  for(let c=-3;c<=3;c++)for(let d=-3;d<=3;d++)for(let start=-2;start<=2;start++){
   const s={a,b,c,d,start},r=inspect(s);
   for(let k=0;k<5;k++)for(let i=0;i<5-k;i++){
    const expected=coefficients[k].reduce((sum,w,j)=>sum+BigInt(w)*oracle(s,start+i+j),0n);
    assert.equal(r.rows[k][i],Number(expected));
   }
   for(let i=0;i<5;i++)assert.equal(evaluate(s,start+i),Number(oracle(s,start+i)));
   assert.equal(r.rows[4][0],0);assert.equal(r.next,Number(oracle(s,start+5)));
   assert.equal(r.at,start+5);
   assert.equal(r.scale,Math.max(1,...r.samples.map(Math.abs),Math.abs(r.next)));
   assert.deepEqual(plot(5,r.next,r.scale),[235,100-75*r.next/r.scale]);
   cases++;
  }
 }
 assert.equal(cases,12005);
});
test("Quadratic, cubic, constant, zero and invalid inputs",()=>{
 assert.deepEqual(inspect(initial).rows,[[0,1,4,9,16],[1,3,5,7],[2,2,2],[0,0],[0]]);
 assert.equal(inspect(initial).next,25);
 assert.equal(inspect({a:1,b:0,c:0,d:0,start:0}).next,125);
 assert.equal(inspect({a:0,b:0,c:0,d:0,start:0}).degree,null);
 assert.equal(inspect({a:0,b:0,c:0,d:3,start:2}).next,3);
 assert.throws(()=>inspect({...initial,a:4}),RangeError);
 assert.throws(()=>inspect({...initial,start:-3}),RangeError);
});
test("Distinct applied snapshots, Undo and bounded history",()=>{
 let applied={...initial},history=[],draft={...initial,a:1};
 ({applied,history}=commit(applied,draft,history));assert.equal(history.length,1);
 ({applied,history}=commit(applied,draft,history));assert.equal(history.length,1);
 ({applied,history}=undo(applied,history));assert.deepEqual(applied,initial);
 for(let i=0;i<40;i++)({applied,history}=commit(applied,{...initial,c:i%7-3},history));
 assert.equal(history.length,32);
});
