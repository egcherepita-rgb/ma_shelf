// node --test tests/passport-sizes.test.cjs (no dependencies)
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');
const html=fs.readFileSync(path.join(__dirname,'../ma_shelf.html'),'utf8');
const between=(a,b)=>html.slice(html.indexOf(a),html.indexOf(b,html.indexOf(a)));
const line=start=>{assert(html.includes(start),start);return between(start,'\n')};
const source=[
 line('const clampInt='),
 ...['actualDepth','sectionPitch','rackWidthAllowances','actualRackWidth'].map(n=>line('function '+n+'(')),
 ...['rackSectionWidths','rackLengthMm','railPoint','wheelAtLowEnd'].map(n=>line('  function '+n+'(')),
 between('  function rackSectionAxes(','  function intervalGap('),
 between('  const RAIL_PARTS=','  function buildRailStops('),
 between('  function fitPassportSizes(','  ensurePlannerState();'),
 'const niceAngle=a=>((a%360)+360)%360,planPoint=(plan,l,c)=>railPoint(plan.horizontal,l,c);',
 'const roomPoints=()=>[],isSolidObstacle=()=>true,overlap=()=>false,footprint=()=>({});',
 'this.api={actualDepth,rackSectionAxes,railFittings,wheelAtLowEnd,fitPassportSizes};'
].join('\n');
const context=vm.createContext({});vm.runInContext(source,context);
const {actualDepth,rackSectionAxes,railFittings,wheelAtLowEnd,fitPassportSizes}=context.api,plain=x=>JSON.parse(JSON.stringify(x));
const row=cy=>({kind:'archive',rackType:'mobile',sectionWidths:[700,1000,1200],depthMm:300,rotation:0,cx:0,cy});
test('double rows and rail spacing follow the passport',()=>{
 assert.deepEqual([200,250,300,400].map(d=>actualDepth(d,'mobile')),[425,525,625,825]);
 const a=plain(rackSectionAxes(row(0)));assert.deepEqual(a.slice(1).map((x,i)=>x-a[i]),[702,1002,1202]);
});
test('rows of an older plan that stood flush stay flush',()=>{
 const rows=[row(316.5),row(949.5),row(949.5+633+1000)];fitPassportSizes(rows);
 assert.deepEqual(rows.map(o=>o.cy),[312.5,937.5,2578.5]);
});
test('the anti-tip rail lies inside the row at the end opposite to the handwheel, or at both ends',()=>{
 assert.deepEqual([0,90,180,270].map(rotation=>wheelAtLowEnd({rotation})),[true,true,false,false]);
 const plan={axes:[0,1002,2004],horizontal:true,pathStart:0,pathEnd:3000,profileSides:1,wheelLow:true,stopEnds:['pathStart','pathEnd']};
 const xs=p=>plain(railFittings(p).strips.map(f=>f.a[0]));
 assert.deepEqual(xs(plan),[1912]);assert.deepEqual(xs({...plan,wheelLow:false}),[92]);assert.deepEqual(xs({...plan,profileSides:2}),[92,1912]);
 assert.equal(railFittings(plan).stops.length,6);assert.equal(railFittings({...plan,stopEnds:['pathStart']}).stops.length,3);
 // The stop goes beyond the rail end only where the room has the space for it.
 assert.deepEqual(plain(railFittings(plan,p=>p[1]>0).stops.slice(0,2)),[{a:[0,120],b:[0,0]},{a:[0,3010],b:[0,3130]}]);
});
