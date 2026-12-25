// node --test tests/pencil-room.test.cjs (no dependencies)
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');
const html=fs.readFileSync(path.join(__dirname,'../ma_shelf.html'),'utf8');
const between=(a,b)=>html.slice(html.indexOf(a),html.indexOf(b));
const source=[html.match(/ {2}const polygonArea=[^\n]+/)[0],html.match(/ {2}const pointOnSegment=[^\n]+/)[0],between('  function plannerSignedArea(','  function plannerWallInfo('),between('  function orient(','  function footprint('),between('  const suKeyOf=','  // ----- The state of the tools')].join('\n')+'\nthis.api={suSplit,suFaces,suOutline,suOrder,suTrace,suErase,suNumbers}';
const context=vm.createContext({});vm.runInContext(source,context);
const {suSplit,suFaces,suOutline,suOrder,suTrace,suErase,suNumbers}=context.api,plain=x=>JSON.parse(JSON.stringify(x));
const loop=pts=>pts.map((p,i)=>[p,pts[(i+1)%pts.length]]),rect=(x,y,w,h)=>loop([[x,y],[x+w,y],[x+w,y+h],[x,y+h]]),room=lines=>{const got=suOutline(suSplit(lines));return got&&plain(suOrder(got))};
test('lines become a room only when they close',()=>{
 const box=rect(0,0,6000,4000);assert.equal(room(box.slice(0,3)),null);assert.deepEqual(room(box),[[0,0],[6000,0],[6000,4000],[0,4000]]);
 assert.deepEqual(room(box.map(([a,b])=>[b,a]).reverse()),[[0,0],[6000,0],[6000,4000],[0,4000]],'the order of drawing does not matter');
});
test('loose ends and lines across the room do not change it',()=>{
 const pts=room([...rect(0,0,6000,4000),[[6000,4000],[9000,4000]],[[2000,1000],[3000,1000]]]);assert.equal(pts.length,4);
 const cut=suSplit([...rect(0,0,6000,4000),[[2000,0],[2000,4000]]]);assert.equal(suFaces(cut).length,2);assert.deepEqual(room(cut),[[0,0],[2000,0],[6000,0],[6000,4000],[2000,4000],[0,4000]]);
});
test('erasing the line across makes the walls whole again',()=>{
 const cut=suSplit([...rect(0,0,6000,4000),[[2000,0],[2000,4000]]]);assert.deepEqual(room(suErase(cut,[[[2000,4000],[2000,0]]])),[[0,0],[6000,0],[6000,4000],[0,4000]]);
});
test('a rectangle at the wall adds a niche, a rectangle inside cuts a ledge',()=>{
 const niche=suSplit([...rect(0,0,6000,4000),...rect(6000,1000,500,900)]);assert.deepEqual(room(suErase(niche,[[[6000,1000],[6000,1900]]])),[[0,0],[6000,0],[6000,1000],[6500,1000],[6500,1900],[6000,1900],[6000,4000],[0,4000]]);
 const ledge=suSplit([...rect(0,0,6000,4000),...rect(5500,1000,500,900)]);assert.deepEqual(room(suErase(ledge,[[[6000,1000],[6000,1900]]])),[[0,0],[6000,0],[6000,1000],[5500,1000],[5500,1900],[6000,1900],[6000,4000],[0,4000]]);
});
test('crossing slanted lines are cut at the crossing',()=>{
 assert.equal(suSplit([[[0,0],[1000,1000]],[[0,1000],[1000,0]]]).length,4);assert.equal(suSplit([[[0,0],[1000,0]],[[500,0],[2000,0]]]).length,3);
});
test('two shapes that touch in one corner give the larger one',()=>{
 assert.deepEqual(room([...rect(0,0,3000,3000),...rect(3000,3000,2000,2000)]),[[0,0],[3000,0],[3000,3000],[0,3000]]);
});
test('walls keep their numbers after a change',()=>{
 const old=[[0,0],[6000,0],[6000,4000],[0,4000]],was=old.map((a,i)=>({a,b:old[(i+1)%4],i}));
 assert.deepEqual(plain(suTrace([[0,0],[6000,0],[6000,1000],[6500,1000],[6500,1900],[6000,1900],[6000,4000],[0,4000]],was)),[0,1,-1,-1,-1,1,2,3]);
});
test('typed sizes',()=>{
 for(const [text,want] of [['3000',[3000]],['3,5 м',[3500]],['350см',[3500]],['6000;4000',[6000,4000]],['6000x4000',[6000,4000]],['6000 4000',[6000,4000]],['-500',[-500]],['6 м; 4 м',[6000,4000]],['abc',null],['1;2;3',null],['',null]])assert.deepEqual(plain(suNumbers(text)),want,text);
});
