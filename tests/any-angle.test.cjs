// node --test tests/any-angle.test.cjs (no dependencies)
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');
const html=fs.readFileSync(path.join(__dirname,'../ma_shelf.html'),'utf8');
const between=(a,b)=>html.slice(html.indexOf(a),html.indexOf(b));
const source=['const pointOnSegment=','const rectCorners=','const isWallOpening='].map(name=>html.match(new RegExp(' {2}'+name+'[^\\n]+'))[0]).concat(
 between('  function pointInPolygon(','  const isWallOpening='),between('  function orient(','  function footprint('),between('  function footprint(','  const FOUNDATION_ARTICLES='),
 between('  function rectInsideRoom(','  // Handwheel side of a mobile row')).join('\n')+'\nthis.api={footprint,overlap,rectInsideRoom,turnOf,niceAngle,turnPoint,turnBack,inTurn,footprintGap}';
const plan={objects:[],room:{}},context=vm.createContext({pstate:()=>plan,roomPoints:()=>plan.room.points||[],plain:x=>x});vm.runInContext(source,context);
const {footprint,overlap,rectInsideRoom,turnOf,niceAngle,turnPoint,turnBack,inTurn,footprintGap}=context.api;
const column=(cx,cy,width,depth,rotation=0)=>({kind:'column',cx,cy,width,depth,rotation}),room=[[0,0],[6000,0],[6000,5000],[0,5000]];
test('right angles keep the plain box, other angles get real corners',()=>{
 for(const a of [0,90,180,270,360]){assert.equal(turnOf(column(0,0,2000,600,a)),0);assert.equal(footprint(column(0,0,2000,600,a)).pts,undefined)}
 assert.equal(footprint(column(0,0,2000,600,30)).pts.length,4);assert.equal(niceAngle(-30),330);assert.equal(niceAngle(359.9999),0);assert.equal(turnOf({rotation:123.4}),33.4);
});
test('turned racks overlap only when they really cross, not when their boxes do',()=>{
 const a=column(0,0,3000,600,45),aside=column(1500,-900,600,600,0),step=turnPoint([0,600],45);
 assert(!overlap(footprint(a),footprint(aside)));assert(overlap(footprint(a),footprint(column(900,900,600,600,0))));
 assert(!overlap(footprint(a),footprint(column(step[0],step[1],3000,600,45))),'flush neighbours only touch');assert(footprintGap(footprint(a),footprint(aside))>100);
});
test('a turned rack must stay in the room with all its corners',()=>{
 assert(rectInsideRoom(footprint(column(3000,2500,3000,600,45)),room));assert(!rectInsideRoom(footprint(column(1200,2500,3000,600,45)),room));
 const half=footprint(column(0,0,3000,600,45)).w/2;assert(rectInsideRoom(footprint(column(half,2500,3000,600,45)),room),'flush to the wall');assert(!rectInsideRoom(footprint(column(half-1,2500,3000,600,45)),room));
});
test('a plan turned back for measuring is restored afterwards, also after an error',()=>{
 const o=column(...turnPoint([3000,2000],37),2000,600,37),objects=plan.objects=[o],own=plan.room={points:room.map(p=>turnPoint(p,37))};
 inTurn(37,back=>{const q=back(o);assert.equal(q.rotation,0);assert(Math.abs(q.cx-3000)<1e-6&&Math.abs(q.cy-2000)<1e-6);assert(rectInsideRoom(footprint(plan.objects[0]),plan.room.points))});
 assert.throws(()=>inTurn(37,()=>{throw new Error('stop')}));assert.equal(plan.objects,objects);assert.equal(plan.room,own);assert.equal(turnBack({...o,rotation:127}).rotation,90);
});
