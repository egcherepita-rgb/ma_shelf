// node --test tests/room-sizes.test.cjs (no dependencies)
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');
const html=fs.readFileSync(path.join(__dirname,'../ma_shelf.html'),'utf8');
const between=(a,b)=>html.slice(html.indexOf(a),html.indexOf(b));
const source=[html.match(/ {2}const polygonArea=[^\n]+/)[0],html.match(/ {2}const pointOnSegment=[^\n]+/)[0],between('  function plannerSignedArea(','  function plannerWallPoint('),between('  function orient(','  function footprint('),between('  function tidyContour(','  // Neighbour walls keep'),between('  // Lengths that close the contour','  function wallSizeKinds('),between('  function keepCorners(','  function takeSketch(')].join('\n');
const context=vm.createContext({});vm.runInContext(source,context);
const {plannerWallInfo,solveWallSizes,wallIsWorkedOut,straightenSketch,contourProblem}=context;
const walls=pts=>pts.map((_,i)=>plannerWallInfo(i,pts)),plain=x=>JSON.parse(JSON.stringify(x));
const lengths=pts=>pts.map((p,i)=>{const q=pts[(i+1)%pts.length];return Math.hypot(q[0]-p[0],q[1]-p[1])});
const L=[[0,0],[8000,0],[8000,3000],[5000,3000],[5000,6000],[0,6000]];
test('typed sizes are kept exactly while the other walls close the contour',()=>{
 const got=solveWallSizes(walls(L),[8000,4015,2950,null,null,null]),l=lengths(got.pts);
 assert.deepEqual(plain(l.slice(0,3)),[8000,4015,2950]);assert.equal(l[4],5050);assert.equal(l[1]+l[3],l[5]);assert.equal(contourProblem(got.pts),'');
});
test('sizes that contradict each other are reported with the difference',()=>{
 assert.deepEqual(plain(solveWallSizes(walls(L),[8000,null,2950,null,5090,null])),{gap:40});
});
test('a wall is worked out once its direction has no other free wall',()=>{
 const w=walls(L);assert.equal(wallIsWorkedOut(w,[8000,null,null,null,null,null],4),false);assert.equal(wallIsWorkedOut(w,[8000,null,3000,null,null,null],4),true);
});
test('slanted walls keep their direction and the contour closes',()=>{
 const pts=[[0,0],[5000,0],[7000,2000],[7000,6000],[0,6000]],got=solveWallSizes(walls(pts),[5200,2500,null,null,null]),l=lengths(got.pts);
 assert(Math.abs(l[0]-5200)<.1&&Math.abs(l[1]-2500)<.1);const a=got.pts[1],b=got.pts[2];assert(Math.abs((b[0]-a[0])-(b[1]-a[1]))<.1);
});
const draw=(corners,shake)=>corners.flatMap((p,i)=>{const q=corners[(i+1)%corners.length];return Array.from({length:20},(_,k)=>[p[0]+(q[0]-p[0])*k/20+Math.sin(k*2.3+i)*shake,p[1]+(q[1]-p[1])*k/20+Math.cos(k*1.7+i)*shake])});
test('a shaky freehand loop becomes a room with straight walls',()=>{
 const shapes={rect:L.slice(0,0).concat([[0,0],[7000,0],[7000,5000],[0,5000]]),L,U:[[0,0],[9000,0],[9000,6000],[6000,6000],[6000,3000],[3000,3000],[3000,6000],[0,6000]],cut:[[0,0],[5000,0],[8000,3000],[8000,6000],[0,6000]]};
 for(const [name,pts] of Object.entries(shapes)){const got=straightenSketch(draw(pts,70),false);assert(got,name);assert.equal(got.length,pts.length,name);assert.equal(contourProblem(got),'',name);
  for(const p of pts)assert(got.some(q=>Math.hypot(p[0]-q[0],p[1]-q[1])<350),name+' corner '+p)}
 assert(straightenSketch(draw(shapes.cut,40),true).every((p,i,all)=>{const q=all[(i+1)%all.length];return p[0]===q[0]||p[1]===q[1]}),'square corners only');
 assert.equal(straightenSketch([[0,0],[10,10],[20,0]],false),null);
});
