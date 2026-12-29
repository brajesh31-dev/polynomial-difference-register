const assert=require("node:assert/strict");
const fs=require("node:fs"),path=require("node:path"),http=require("node:http");
const {chromium}=require("playwright");
const root=path.resolve(__dirname,"../site"),prefix="/polynomial-difference-register/";
const known=new Set(fs.readdirSync(root,{recursive:true})
  .filter(f=>fs.statSync(path.join(root,f)).isFile()));
const mime={".html":"text/html",".mjs":"text/javascript",".css":"text/css",
  ".svg":"image/svg+xml",".xml":"application/xml",".txt":"text/plain"};
const server=http.createServer((req,res)=>{
  const u=new URL(req.url,"http://localhost");
  let file=u.pathname===prefix?"index.html":
    u.pathname.startsWith(prefix)?u.pathname.slice(prefix.length):"";
  const ok=known.has(file);
  if(!ok)file="404.html";
  res.writeHead(ok?200:404,{"Content-Type":mime[path.extname(file)]||"text/plain"});
  res.end(fs.readFileSync(path.join(root,file)));
});

async function run(browser,url,width,motion){
  const c=await browser.newContext({viewport:{width,height:900},
    hasTouch:width<=390,reducedMotion:motion});
  const p=await c.newPage(),errors=[];
  p.on("pageerror",e=>errors.push(e.message));
  assert.equal((await p.goto(url)).status(),200);
  const read=id=>p.locator("#"+id).textContent();
  const value=id=>p.locator("#"+id).inputValue();
  const click=async id=>{
    if(width<=390)await p.locator("#"+id).tap();
    else await p.locator("#"+id).click();
  };
  await p.waitForFunction(()=>document.getElementById("rows").children.length===5);
  const row=k=>p.locator('#rows tr[data-order="'+k+'"] td').allTextContents();
  const next=id=>p.locator("#"+id+" .next").evaluate(el=>
    [el.getAttribute("cx"),el.getAttribute("cy")]);
  assert.deepEqual(await row(0),["0","1","4","9","16"]);
  assert.deepEqual(await row(1),["1","3","5","7",""]);
  assert.deepEqual(await row(2),["2","2","2","",""]);
  assert.deepEqual(await row(4),["0","","","",""]);
  assert.equal(await read("applied-receipt"),"Degree 2 · f(5) = 25");
  assert.equal(await read("edge-receipt"),"Right edge: 16 + 7 + 2 + 0 + 0 = 25");
  assert.deepEqual(await next("graph"),["235","25"]);
  await click("preset-1");
  assert.equal(await read("draft-receipt"),"Degree 3 · f(5) = 125");
  assert.deepEqual(await row(0),["0","1","4","9","16"]);
  await click("apply");assert.equal(await read("history"),"1");
  assert.deepEqual(await row(3),["6","6","","",""]);
  assert.equal(await read("applied-receipt"),"Degree 3 · f(5) = 125");
  await click("undo");assert.equal(await read("applied-receipt"),"Degree 2 · f(5) = 25");
  await click("preset-2");await click("apply");
  assert.deepEqual(await row(0),["-3","-1","1","3","5"]);
  assert.equal(await read("applied-receipt"),"Degree 1 · f(3) = 7");
  await click("preset-3");await click("apply");
  assert.equal(await read("applied-receipt"),"Degree 0 · f(7) = 3");
  await click("preset-4");await click("apply");
  assert.equal(await read("applied-receipt"),"Zero polynomial · f(5) = 0");
  assert.deepEqual(await next("graph"),["235","100"]);
  await p.locator("#a").focus();await p.keyboard.press("ArrowUp");
  assert.equal(await value("a"),"1");
  assert.equal(await read("draft-receipt"),"Degree 3 · f(5) = 125");
  await p.locator("#a").fill("4");assert.equal(await read("draft-receipt"),"Invalid draft");
  assert.ok(await p.locator("#apply").isDisabled());
  await click("reset");assert.equal(await read("history"),"0");
  assert.deepEqual(await row(0),["0","1","4","9","16"]);
  const layout=await p.evaluate(()=>({viewport:innerWidth,width:document.documentElement.scrollWidth,
    table:document.querySelector(".tablewrap").clientWidth,
    tableScroll:document.querySelector(".tablewrap").scrollWidth}));
  assert.ok(layout.width<=layout.viewport,JSON.stringify({width,motion,layout}));
  if(width<=390)assert.ok(layout.tableScroll>layout.table);
  assert.equal((await p.goto(url+"absent")).status(),404);
  assert.deepEqual(errors,[]);
  await c.close();
}
(async()=>{
  assert.ok(process.env.CHROMIUM_PATH);
  await new Promise(r=>server.listen(0,"127.0.0.1",r));
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,
    headless:true,args:["--no-sandbox"]});
  try{
    for(const width of [1280,768,390,320]){
      for(const motion of ["reduce","no-preference"]){
        await run(browser,"http://127.0.0.1:"+server.address().port+prefix,width,motion);
      }
    }
  }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
