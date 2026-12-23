// Run with Node.js 20+ from any directory. No dependencies or network calls.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const base = path.resolve(__dirname, '../public');
const indexHtmlPath = path.resolve(__dirname, '../index.html');
const read = file => fs.readFileSync(file === 'index.html' ? indexHtmlPath : path.join(base,file),'utf8');
const exists = file => assert(fs.statSync(path.join(base,file)).size>0,file);
const index = read('index.html');
const names = Array.from(index.matchAll(/<script defer src="([^"]+)"/g), m=>m[1]);
assert(names.includes('members.js') && names.includes('evening.js'));
for(const name of names)new vm.Script(read(name),{filename:name});
for(const match of index.matchAll(/(?:href|src)="([^"]+)"/g)){
 if(/^https?:\/\//.test(match[1]))continue;
 exists(match[1]);
}
for(const file of ['style.css','signature.css','members.css']){
 for(const match of read(file).matchAll(/url\(['"]?([^'")]+)['"]?\)/g))exists(match[1]);
}
for(const key of ['evening','evening-portrait']){
 const video = fs.readFileSync(path.join(base,'media/'+key+'.mp4'));
 assert(video.length>1000000&&video.slice(4,8).toString()==='ftyp');
 assert(video.indexOf('moov')>0&&video.indexOf('moov')<video.indexOf('mdat'));
 assert(read('evening.js').includes(key+'.mp4'));
}
for(let i=1;i<=13;i++)exists('catalog/cat'+String(i).padStart(2,'0')+'.webp');
for(const item of ['members/index.html','brand/gold.svg','brand/foil.svg','vendor/qr-LICENSE.txt','media/i4.webp','media/i6.webp'])exists(item);
const screen = new Map();
const element = name=>{
 if(!screen.has(name)) screen.set(name,{
   hidden:false,innerHTML:'',dataset:{},style:{},classList:{toggle(){},add(){},remove(){},contains(){return false}},
   focus(){},scrollIntoView(){},addEventListener(){},setAttribute(){},showModal(){this.open=true},close(){this.open=false},
   querySelector:element,querySelectorAll:()=>[]
 });
 return screen.get(name);
};
const events={};
const t={
 document:{title:'STAY ON LOUNGE',body:element('body'),querySelector:element,querySelectorAll:()=>[],addEventListener(){}},
 location:{pathname:'/',search:'',hash:'#my'},window:{scrollTo(){}},history:{replaceState(){}},
 URLSearchParams,console,addEventListener:(n,f)=>events[n]=f,setInterval(){},clearInterval(){}
};
vm.createContext(t);
const run = code=>vm.runInContext(code,t);
for(const n of names)if(n!=='evening.js')run(read(n));
const home=element('#page').innerHTML;
assert.match(home,/Stay On <em>Lounge/);
assert.equal((home.match(/class="plan-name"/g)||[]).length,3);
assert.equal((home.match(/class="quick"/g)||[]).length,7);
assert.doesNotMatch(home,/classic\/|href="compare\//);
assert.match(element('#dialog').innerHTML,/체험 계정으로 로그인/);
run('actions.signin()');
let my=element('#club').innerHTML;
assert.match(my,/My <em>Lounge/);
assert.equal((my.match(/class="offer"/g)||[]).length,7);
let templates = home + my;
for(let i=0;i<7;i++)templates+=run('benefitPanel('+i+')');
for(let i=0;i<3;i++)templates+=run('heroCopy('+i+')');
for(let i=0;i<4;i++){
 run('detail('+i+')');
 templates+=element('#dialog').innerHTML;
}
run('actions.saveOffer(2)');
t.location.hash='#card';events.hashchange();
const card=element('#club').innerHTML;
assert.match(card,/QR 코드 확대/);
assert.match(element('#club').innerHTML,/회원번호 보기/);
run('actions.largeQR()');
assert.match(element('#dialog').innerHTML,/QR 회원증/);
t.location.hash='#my';events.hashchange();
assert.match(element('#club').innerHTML,/data-count>1</);
run('actions.records(1)');assert.match(element('#dialog').innerHTML,/문의 작성하기/);
run('actions.records(0)');assert.match(element('#dialog').innerHTML,/상담 신청하기/);
run('actions.logout()');assert.equal(run('profile'),false);
for(const match of (templates+card).matchAll(/(?:src|srcset)="([^"]+)"/g))exists(match[1]);
console.log('PASS · B homepage, assets, videos, catalogue, sample login, saved benefits, member pass, inquiry tabs and logout.');
