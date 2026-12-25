// node --test tests/excel-quote.test.cjs (no dependencies)
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');
const html=fs.readFileSync(path.join(__dirname,'../ma_shelf.html'),'utf8');
const between=(a,b)=>{const i=html.indexOf(a);assert(i>=0,a);const j=html.indexOf(b,i);assert(j>i,b);return html.slice(i,j)};
const source=[
 between('function xmlEscape(','function xlsxCell('),
 between('function cleanXmlText(','\n'),
 between('const QUOTE_FEATURES=','function renderPrintQuote('),
 between('const QUOTE_STYLES=','// Excel does not read WebP'),
 between('const PERSONAL_FIELDS=','let preparePlannerProjectSave='),
 between('function localProjectName(','// Projects saved in this browser'),
 between('function cleanLocalProjects(','cleanLocalProjects();\n'),
 'const num=(v,d)=>Number(v).toFixed(d),depthText=d=>d.join(" / ")+" мм",zipXlsx=files=>files;',
 'let stored=[];const localProjects=()=>stored,storeLocalProjects=list=>{stored=list};',
 'this.api={buildQuotePackage,cleanLocalProjects,dropPersonalData,put:list=>{stored=list},get:()=>stored};'
].join('\n');
const context=vm.createContext({});vm.runInContext(source,context);
const {buildQuotePackage,cleanLocalProjects,put,get}=context.api,plain=x=>JSON.parse(JSON.stringify(x));
const order=(discounted,final)=>({orderLines:[{name:'Ряд <1>',params:'6 полок',qty:2,unitPrice:1001},{name:'Рельс',params:'',qty:3,unitPrice:333}],listPrice:3001,discounted,final,weight:1,volume:1,storage:1,folders:1,depths:[300]});
const formulas=sheet=>[...sheet.matchAll(/<c r="(E\d+)"[^>]*><f>([^<]*)<\/f><v>([^<]*)</g)].map(m=>m.slice(1));
test('the offer has empty client fields and live sums',()=>{
 const files=buildQuotePackage(order(2701,3053),{requestNo:'7',discount:10,assembly:13,date:'25.12.2026'}),sheet=files['xl/worksheets/sheet1.xml'];
 for(const label of['Клиент','Контактное лицо','Телефон','E-mail','Комментарий'])assert.match(sheet,new RegExp(`>${label}</t></is></c><c r="B\\d+" s="\\d+"/>`),label);
 const f=formulas(sheet);assert.deepEqual(f.map(x=>Number(x[2])),[2002,999,3001,-300,2701,352,3053]);
 assert.equal(f[2][1],`SUM(${f[0][0]}:${f[1][0]})`);assert.match(f[3][1],/^ROUNDUP\(ROUND\(E\d+\*\(1-D\d+\),6\),0\)-E\d+$/);
 assert.match(sheet,/Ряд &lt;1&gt;/);assert.equal(Object.keys(files).some(n=>n.includes('drawing')),false);
});
test('discount and assembly rows appear only when they are used',()=>{
 assert.deepEqual(formulas(buildQuotePackage(order(3001,3001))['xl/worksheets/sheet1.xml']).map(x=>Number(x[2])),[2002,999,3001]);
 assert.deepEqual(formulas(buildQuotePackage(order(2701,2701),{discount:10})['xl/worksheets/sheet1.xml']).map(x=>Number(x[2])),[2002,999,3001,-300,2701]);
});
test('every picture gets its sheet, drawing and content type',()=>{
 const pic=type=>({bytes:new Uint8Array(1),type,width:400,height:300}),files=buildQuotePackage(order(3001,3001),{pictures:{rack:pic('jpeg'),view3d:pic('jpeg'),plan:pic('png')}});
 for(const n of['xl/media/image1.jpeg','xl/media/image2.jpeg','xl/media/image3.png','xl/drawings/drawing3.xml','xl/worksheets/_rels/sheet3.xml.rels'])assert(files[n],n);
 assert.match(files['[Content_Types].xml'],/image\/png/);assert.match(files['xl/workbook.xml'],/name="План"/);
});
test('projects of earlier versions lose the clients data and keep the rest',()=>{
 put([{id:'a',name:'ООО Ромашка',updated:0,snapshot:{project:{client:'ООО Ромашка',contact:'Иванов',phone:'1',comment:'x',requestNo:'15'},configs:[1]}},{id:'b',name:'Заявка 2',snapshot:{project:{requestNo:'2'}}}]);
 cleanLocalProjects();const list=plain(get());
 assert.deepEqual(list.map(e=>e.name),['Заявка 15','Заявка 2']);assert.doesNotMatch(JSON.stringify(list),/Ромашка|Иванов|client|contact|phone|comment/);assert.deepEqual(list[0].snapshot.configs,[1]);
});
