(function(){
'use strict';
const KEY='ff14_submarine_planner_v1';
const maps=window.SubmarineMapNames||{1:'溺沒海',2:'灰海',3:'翠浪海',4:'塞壬海',5:'紫礁海',6:'南蒼茫洋',7:'北洋'};
// Home port (start point) of each sea in the game's SubmarineExploration sheet.
const mapHomes={1:0,2:31,3:52,4:73,5:94,6:115,7:136};
const mapImage=m=>'submarine-maps/sea-'+m+'.jpg';
// Image size (width/height) of each chart, and point centres in percent measured on those images.
const mapAspect={1:820/801,2:686/680,3:684/683,4:683/686,5:1,6:1,7:1};
const mapPositions={
1:{A:[64.3,88.3],B:[57.5,74.6],C:[74,69.9],D:[40.5,85.7],E:[65.3,61.4],F:[84.6,85.3],G:[27.5,76.1],H:[13.5,84.6],I:[38.8,66.2],J:[89.5,60.3],K:[52.3,55.5],L:[27.5,57.1],M:[10.8,63.2],N:[79.7,55.5],O:[63,49.6],P:[28.6,35],Q:[12.4,35.9],R:[17,53.2],S:[33.4,23.7],T:[13.5,19.3],U:[47.3,32.2],V:[56.1,22],W:[70.9,37.6],X:[89.5,33.5],Y:[23.4,9.2],Z:[43.2,11.4],AA:[82.3,20.7],AB:[75.1,9.3],AC:[89,11],AD:[60.6,10.2]},
2:{A:[29.2,75.7],B:[15.5,84.3],C:[28.9,57.9],D:[45.1,70.1],E:[60,77.7],F:[21.1,42],G:[36.7,47.6],H:[34.2,33.6],I:[51.2,60.8],J:[47.9,43.9],K:[11.9,28.9],L:[45,22.3],M:[82.6,58.5],N:[85.9,45.7],O:[77.6,69.3],P:[58.2,21.1],Q:[73.3,88.3],R:[80.2,12.9],S:[68.1,29.3],T:[17.6,15.1]},
3:{A:[20.5,46.4],B:[24.6,70.6],C:[27,29],D:[10.7,19.6],E:[47.5,10.8],F:[22.7,11],G:[68.1,25.3],H:[68.7,9.1],I:[83.5,18.9],J:[71.9,40],K:[86.4,8.9],L:[88.7,30.7],M:[66.5,64.4],N:[63.2,80.5],O:[93.7,19.2],P:[48.5,89.5],Q:[89,45.5],R:[73.5,77.2],S:[85.2,61.9],T:[83.8,88.9]},
4:{A:[21.2,75.6],B:[43.7,70.8],C:[34.2,52],D:[45.6,25.7],E:[61.6,56.2],F:[67.9,65.4],G:[7.4,41.2],H:[35.1,13],I:[57.9,18.7],J:[75,55.9],K:[80.7,42.9],L:[62.2,81.3],M:[13.4,13.3],N:[54.4,6.9],O:[89.5,38.4],P:[49.4,90],Q:[88.4,12.3],R:[68.2,29.8],S:[92.3,65.4],T:[71.7,89.3]},
5:{A:[18.4,88],B:[20,73.7],C:[49.2,77],D:[9.8,53.4],E:[53.7,91.6],F:[36.4,55.5],G:[73.3,82],H:[88.8,91.8],I:[18.6,42.1],J:[52.8,47.7],K:[65.5,70.5],L:[55.3,33.5],M:[80,60.7],N:[69.5,26.2],O:[73.1,46.7],P:[6.9,12.8],Q:[34.8,34],R:[90.3,36.8],S:[79.7,7.5],T:[49.2,9.4]},
6:{A:[82.6,17.9],B:[67.4,40.9],C:[61.6,19.9],D:[89.9,49.5],E:[45.4,9.5],F:[48,43.8],G:[37.8,25.9],H:[30.4,37.7],I:[49.9,62],J:[10.9,11.2],K:[10,31.9],L:[70.9,77],M:[33.5,67.3],N:[21.6,65.7],O:[90,91.1],P:[10,51],Q:[46.9,82.1],R:[20.9,77.6],S:[50.9,92.1],T:[10,91.1]},
7:{A:[87,87.2],B:[89,58.6],C:[80.1,78.4],D:[71.9,64.6],E:[83.9,37.5],F:[54.3,65.3],G:[46.9,44.3],H:[34.6,58.6],I:[64.1,32.4],J:[49.1,16.9],K:[38.8,82.1],L:[65.2,17.2],M:[32.9,40.2]}
};
// 部件數值取自遊戲 SubmarinePart 表（不含改造部件）：[需求 Rank, 部件容量, 速度, 航程]，
// 依槽位 船體／船尾／船首／艦橋。配置碼第 i 碼就是第 i 槽的型號（1 鯊級 … 5 希爾德里昂級）。
const partStats={
 1:[[1,5,20,40],[1,5,60,30],[1,5,10,-20],[1,5,20,20]],
 2:[[15,9,0,60],[15,9,30,40],[15,9,20,-15],[15,9,25,30]],
 3:[[25,12,35,15],[25,12,0,55],[25,12,-15,20],[25,12,20,45]],
 4:[[35,14,25,40],[35,14,35,25],[35,14,-10,30],[35,14,35,-15]],
 5:[[45,17,30,-15],[45,17,35,-15],[45,17,-15,40],[45,17,-5,30]]
};
const isBuild=key=>/^[1-5]{4}$/.test(String(key??''));
const allBuildKeys=[];
for(let a=1;a<=5;a++)for(let b=1;b<=5;b++)for(let c=1;c<=5;c++)for(let d=1;d<=5;d++)allBuildKeys.push(''+a+b+c+d);
const buildInfos=new Map(allBuildKeys.map(key=>{
 const rows=[...key].map((c,i)=>partStats[c][i]),sum=n=>rows.reduce((a,x)=>a+x[n],0);
 return [key,{min:Math.max(...rows.map(x=>x[0])),cost:sum(1),speed:sum(2),range:sum(3)}];
}));
// 推薦模式：自動比較庫存可組出的全部組合，或沿用目前實際配置不換裝。
const builds={
 auto:{label:'自動擇優（依庫存比較全部組合）'},
 current:{label:'沿用目前實際配置（不換裝）'}
};
const buildPieces=key=>isBuild(key)?[...key].map((c,i)=>c+':'+i):[];
const partNames=['船體','船尾','船首','艦橋'],classNames={1:'鯊級',2:'雲鯨級',3:'鯨級',4:'腔棘魚級',5:'希爾德里昂級'};
// 速度 ≤ 0 的組合（如 Rank 45–79 的 2335、1355）在公式裡會算出負數或無限大的航行時間，
// 被誤排成「超快」航線；遊戲實際怎麼處理沒有實測資料，總之不能用，直接排除。
function validBuild(key,rank){const b=buildInfos.get(key),rec=rankRec(rank);return Boolean(b&&rec&&rank>=b.min&&rec.cap>=b.cost&&b.speed+(rec.v||0)>0)}
function legacyPartStock(parts){
 const result={};for(let cls=1;cls<=5;cls++)for(let slot=0;slot<4;slot++)result[cls+':'+slot]=0;
 for(let slot=0;slot<4;slot++)result['1:'+slot]=Math.max(0,Number(parts?.['1111'])||0);
 result['2:2']=Math.max(0,Number(parts?.['0020'])||0);
 result['3:0']=Math.max(0,Number(parts?.['3004'])||0);
 result['4:3']=Math.max(0,Number(parts?.['3004'])||0);
 result['3:3']=Math.max(0,Number(parts?.['0003'])||0);
 return result;
}
// 庫存以「型號:槽位」計數，與配件管理表格相同。
function stock(s){
 const matrix={...legacyPartStock(s.parts),...(s.partStock||{})},result={};
 for(let cls=1;cls<=5;cls++)for(let slot=0;slot<4;slot++)result[cls+':'+slot]=Math.max(0,Number(matrix[cls+':'+slot])||0);
 return result;
}
function allocate(build,used,total){
 const pieces=buildPieces(build);if(!pieces.length)return null;
 const result={...used};for(const piece of pieces)result[piece]=(result[piece]||0)+1;
 return Object.keys(result).every(piece=>result[piece]<=(total[piece]||0))?result:null;
}
function installed(ship){return isBuild(ship.currentBuild)?ship.currentBuild:(shipRank(ship)<15?'1111':'1121')}
// 推薦模式固定的配置；自動模式回傳 null。舊版存的 4 碼配置照舊固定使用。
function fixedBuild(ship){return ship.build==='current'?installed(ship):isBuild(ship.build)?ship.build:null}
const partChanges=(from,to)=>[...to].filter((c,i)=>c!==from[i]).length;
// 列出這艘船用剩餘庫存能組出的全部配置（Rank、部件容量都符合）。航線只取決於速度與航程，
// 被其他組合在兩者上同時壓過的配置不會更好，所以逐層取「沒被壓過」的組合，
// 至少湊滿 minPoints 種數值；較差的層仍保留幾層，供庫存被其他船用掉時替補。
function candidateBuilds(ship,used,total,minPoints=12){
 const rank=shipRank(ship),current=installed(ship),groups=new Map();
 for(const key of allBuildKeys){
  if(!validBuild(key,rank)||!allocate(key,used,total))continue;
  const b=buildInfos.get(key),id=b.speed+','+b.range;
  if(!groups.has(id))groups.set(id,{speed:b.speed,range:b.range,keys:[]});
  groups.get(id).keys.push(key);
 }
 let rest=[...groups.values()];const kept=[];
 while(rest.length&&kept.length<minPoints){
  const front=rest.filter(p=>!rest.some(q=>q!==p&&q.speed>=p.speed&&q.range>=p.range));
  kept.push(...front);rest=rest.filter(p=>!front.includes(p));
 }
 // 同數值的不同部件組合：先選和目前配置換最少件的，最多留兩種給庫存分配替換。
 return kept.flatMap(p=>p.keys.sort((a,b)=>partChanges(current,a)-partChanges(current,b)||a.localeCompare(b)).slice(0,2));
}
// 例：2131（雲鯨／鯊／鯨／鯊），依 船體／船尾／船首／艦橋。
const buildLabel=key=>key+'（'+[...key].map(c=>classNames[c].replace('級','')).join('／')+'）';
function changes(from,to){return [...to].flatMap((code,i)=>code===from[i]?[]:[partNames[i]+'：'+classNames[from[i]]+' → '+classNames[code]]).join('；')}
// 每日可以收船、再次派船的實際時間窗口（台灣瀏覽器當地時間）。
const DAY=86400;
function clockMinutes(id,fallback){
 const str=document.getElementById(id)?.value;
 if(typeof str!=='string'||!(/^\d{1,2}:\d{2}$/.test(str)))return fallback;
 const [h,m]=str.split(':').map(Number);
 return h>=0&&h<24&&m>=0&&m<60?h*60+m:fallback;
}
// 同一次同步計算期間，收船窗口欄位不會改變；以快照避免排序比較時反覆讀取 DOM。
let windowSnapshot=null;
function withWindowSnapshot(run){
 if(windowSnapshot)return run();
 windowSnapshot=windowSettings();
 try{return run()}finally{windowSnapshot=null}
}
function windowSettings(){
 if(windowSnapshot)return windowSnapshot;
 const start=clockMinutes('pickup-start',19*60),end=clockMinutes('pickup-end',22*60);
 const valid=end>start;
 const from=valid?start:19*60,to=valid?end:22*60;
 // 本次派船可以在窗口外（例如早上起床收船再派）；之後的收船才套用窗口。
 const departure=clockMinutes('calc-departure-time',from);
 return {start:from,end:to,departure,valid};
}
function pickupTiming(voyageSeconds,departSeconds){
 const {start,end,departure}=windowSettings();
 const depart=departSeconds??departure*60,arrival=depart+voyageSeconds;
 const day=Math.floor(arrival/DAY),time=arrival-day*DAY;
 const earliest=start*60,latest=end*60;
 const pickup=time<earliest?day*DAY+earliest:
   time<=latest?arrival:(day+1)*DAY+earliest;
 return {elapsed:pickup-depart,waiting:pickup-arrival,day:Math.floor(pickup/DAY),
   clock:pickup%DAY};
}
function pickupElapsed(voyageSeconds,daily){
 return daily?pickupTiming(voyageSeconds).elapsed:voyageSeconds;
}
// 長期每天在窗口內收船再派時，平均每趟占用多久：航程超過一天的船每次出航會往後推，
// 推出窗口就要等到隔天窗口開始。從窗口開始出航模擬到再次回到窗口開始，取平均。
function steadyCycle(voyageSeconds){
 const first=windowSettings().start*60;let depart=first,total=0,runs=0;
 do{const p=pickupTiming(voyageSeconds,depart);total+=p.elapsed;runs++;depart=p.clock}while(depart!==first&&runs<60);
 return total/runs;
}
function fmtClock(seconds){
 const secs=((Math.round(seconds)%DAY)+DAY)%DAY;
 return String(Math.floor(secs/3600)).padStart(2,'0')+':'
   +String(Math.floor((secs%3600)/60)).padStart(2,'0');
}
function pickupLabel(voyageSeconds){
 const p=pickupTiming(voyageSeconds);
 const dayText=p.day===1?'明天':p.day===2?'後天':'第 '+p.day+' 天';
 return dayText+' '+fmtClock(p.clock);
}
function efficiency(route,daily){return route.actualXp/pickupElapsed(route.time,daily)}

const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function state(){
 const base={fuel:1600,repair:300,parts:{'1111':4,'0020':4,'3004':4,'0003':0},partStock:legacyPartStock({'1111':4,'0020':4,'3004':4,'0003':0}),ships:Array.from({length:4},(_,i)=>({registered:i===0,rank:1,exp:0,name:''})),unlocks:{},logs:[],activeSectorMap:1};
 try{
  const saved=JSON.parse(FF14Data.readRaw(KEY)||'null')||{};
  const parts={...base.parts,...(saved.parts||{})};
  return {...base,...saved,parts,partStock:{...legacyPartStock(parts),...(saved.partStock||{})},ships:base.ships.map((ship,i)=>({...ship,...(saved.ships?.[i]||{})})),unlocks:saved.unlocks||{},logs:Array.isArray(saved.logs)?saved.logs:[]};
 }catch{return base}
}
function persist(mutator){const s=state();mutator(s);FF14Data.writeRaw(KEY,JSON.stringify(s));window.dispatchEvent(new Event('submarine-build-state-updated'))}
let data=null,lootData=[],yieldData=null,pendingItemDeparture=null;
function maxRank(){return data?.ranks?.at(-1)?.rank||90}
function rankRec(rank){return data.ranks.find(x=>x.rank===rank)||data.ranks.filter(x=>x.rank<=rank).at(-1)}
function shipRank(ship){return Math.max(1,Number(ship.rank)||1)}
function shipLabel(index,ship){
 const name=typeof ship?.name==='string'?ship.name.trim():'';
 return '潛水艇 '+(index+1)+(name?' · '+name:'');
}
function buildStats(build,rank){
 const b=buildInfos.get(build)||buildInfos.get('1111'),rec=rankRec(rank)||{};
 return {speed:b.speed+(rec.v||0),range:b.range+(rec.d||0)};
}
function sectorUnlockKey(id){return 'sector-'+id}
const dialogs=()=>window.SubDialog||{confirm:o=>Promise.resolve(window.confirm(o.message||o)),alert:o=>{window.alert(o.message||o);return Promise.resolve(true)},toast:()=>({close(){}})};
const fmtEta=ms=>new Date(ms).toLocaleString('zh-TW',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit',hour12:false});
// Records a departure, then offers a short undo that restores the ship's previous voyage fields.
// purpose：'explore' 撥出的畢業船開圖、'open' 練等船兼開圖、'pin' 指定航點／練等關鍵點（pinAuto：全是自動關鍵點）；之後計算時，航行中的這些船仍計入名額。
function recordDeparture(i,route,routeText,key,purpose,pinAuto){
 const now=Date.now(),duration=Math.round(Number(route.time)),before=state().ships?.[i]||{};
 const previous={voyaging:before.voyaging,voyage:before.voyage};
 let started=false;
 persist(st=>{
  const target=st.ships?.[i];if(!target||target.voyaging)return;
  target.voyaging=true;
  target.voyage={departedAt:now,etaAt:now+duration*1000,durationSeconds:duration,route:routeText,build:key,fuelEstimate:Number(route.fuel)||0,...(purpose&&{purpose}),...(purpose==='pin'&&{pinAuto:Boolean(pinAuto)})};
  started=true;
 });
 if(!started)return;
 window.dispatchEvent(new CustomEvent('submarine-voyage-started',{detail:{index:i}}));
 dialogs().toast(shipLabel(i,before)+' 已出航，預計 '+fmtEta(now+duration*1000)+' 返航。',{tone:'success',action:{label:'復原出航',run(){
  let undone=false;
  persist(st=>{
   const target=st.ships?.[i];
   if(!target||Number(target.voyage?.departedAt)!==now)return;
   target.voyaging=previous.voyaging;
   if(previous.voyage)target.voyage=previous.voyage;else delete target.voyage;
   undone=true;
  });
  if(undone){dialogs().toast('已復原：'+shipLabel(i,before)+' 回到出航前狀態。');renderBuilds();calculate()}
  else dialogs().toast('這趟航程已在其他地方變更，未復原。',{tone:'error'});
 }}});
}
// Updates the recorded build, with an undo back to the previous one.
function recordBuildChange(i,next){
 const prev=state().ships?.[i]?.currentBuild;
 let changed=false;
 persist(st=>{const ship=st.ships?.[i];if(!ship||ship.voyaging)return;ship.currentBuild=next;changed=true});
 if(!changed)return;
 dialogs().toast(shipLabel(i,state().ships[i])+' 的配置已更新為 '+next+'。',{action:{label:'復原',run(){
  persist(st=>{const ship=st.ships?.[i];if(!ship||ship.voyaging||ship.currentBuild!==next)return;if(prev===undefined)delete ship.currentBuild;else ship.currentBuild=prev});
  renderBuilds();calculate();
 }}});
}
function stepBar(steps){
 return '<ol class="depart-steps" aria-label="出航步驟">'+steps.map((x,n)=>'<li class="'+(x.done?'is-done':x.current?'is-current':'')+'"'+(x.current?' aria-current="step"':'')+'><span>'+(x.done?'✓':n+1)+'</span>'+esc(x.label)+'</li>').join('')+'</ol>';
}
function renderBuilds(){
 const ships=state().ships||[];
 $('ship-builds').innerHTML=ships.map((ship,i)=>{
  const rank=shipRank(ship),pref=Object.hasOwn(builds,ship.build??'')||isBuild(ship.build)?ship.build:'auto',current=installed(ship),
   modes=Object.entries(builds).concat(isBuild(pref)?[[pref,{label:'固定 '+pref+'（舊設定）'}]]:[]);
  return '<div class="build-row"><label>'+esc(shipLabel(i,ship))+'（Rank '+rank+'）· 推薦模式<select data-build="'+i+'">'
   +modes.map(([k,b])=>'<option value="'+k+'" '+(k===pref?'selected':'')+'>'+esc(b.label)+'</option>').join('')+'</select></label>'
   +'<fieldset class="build-parts"><legend>目前實際配置 · '+esc(current)+'</legend>'+partNames.map((n,slot)=>'<label>'+n+'<select data-installed-part="'+i+':'+slot+'">'
    +Object.entries(classNames).map(([c,name])=>'<option value="'+c+'" '+(current[slot]===c?'selected':'')+'>'+c+' · '+esc(name)+'</option>').join('')+'</select></label>').join('')+'</fieldset>'
   +'<label class="build-check"><input type="checkbox" data-voyaging="'+i+'" '+(ship.voyaging?'checked':'')+'>航行中（鎖定配件）</label>'
   +'<small>自動模式從庫存可組出的所有配置中比較，依等級、部件容量及其他船已占用的部件過濾。</small></div>'
 }).join('');
 $('ship-builds').querySelectorAll('[data-build]').forEach(el=>el.onchange=()=>{
  persist(s=>{s.ships[Number(el.dataset.build)].build=el.value});
  // 改選後收起「舊設定」選項；其他情況不重繪，選單焦點保留。
  if(el.options.length>Object.keys(builds).length)renderBuilds();
  calculate();
 });
 $('ship-builds').querySelectorAll('[data-installed-part]').forEach(el=>el.onchange=()=>{
  const [i,slot]=el.dataset.installedPart.split(':').map(Number);
  persist(s=>{const ship=s.ships[i],code=[...installed(ship)];code[slot]=el.value;ship.currentBuild=code.join('')});
  renderBuilds();calculate();
 });
 $('ship-builds').querySelectorAll('[data-voyaging]').forEach(el=>el.onchange=()=>{
  persist(s=>{
   const ship=s.ships[Number(el.dataset.voyaging)];
   // 手動標記出航時，不沿用已過預計返航時間的上一趟航程；舊資料改存 lastVoyage，不刪除。
   if(el.checked&&!ship.voyaging&&ship.voyage&&!(Number(ship.voyage.etaAt)>Date.now())){ship.lastVoyage=ship.voyage;delete ship.voyage}
   ship.voyaging=el.checked;
  });calculate();
 });
}

function sectorName(map,letter){return window.SubmarineSectorNames?.[map]?.[letter]||''}
const pointAt=(map,letter)=>mapPositions[map]?.[letter]||[50,50];
// 海圖清單、各海圖入口與母港都從航線資料推得；日後遊戲新增海圖時，
// 只要補上航線資料（與名稱、底圖、點位），開圖與搜尋就會自動延伸。
function seaName(map){return maps[map]||('海圖'+map)}
function seaIds(){return [...new Set(data.sectors.map(p=>p.map))].sort((a,b)=>a-b)}
function seaHome(map){return mapHomes[map]??Math.min(...data.sectors.filter(p=>p.map===map).map(p=>p.id))-1}
function seaEntry(map){
 const mapOf=id=>data.sectors.find(p=>p.id===id)?.map;
 return data.sectors.find(p=>p.map===map&&p.unlockedBy&&mapOf(p.unlockedBy)!==map)
  ||data.sectors.find(p=>p.map===map&&p.letter==='A');
}
// Hover or keyboard focus on a map point shows its code and Chinese name beside the point.
function bindMapTips(host){
 const tip=host.querySelector('.map-tip');if(!tip)return;
 const show=el=>{
  tip.innerHTML='<strong>'+esc(el.dataset.tipCode)+'</strong>'+(el.dataset.tipName?'<span>'+esc(el.dataset.tipName)+'</span>':'')+'<small>'+esc(el.dataset.tipMeta)+'</small>';
  tip.style.left=el.style.left;tip.style.top=el.style.top;
  tip.classList.toggle('is-below',parseFloat(el.style.top)<22);
  tip.classList.toggle('is-left',parseFloat(el.style.left)>78);
  tip.classList.toggle('is-right',parseFloat(el.style.left)<12);
  tip.hidden=false;
 };
 const hide=()=>{tip.hidden=true};
 host.querySelector('.map-stage')?.addEventListener('mouseleave',hide);
 host.querySelectorAll('[data-tip-code]').forEach(el=>{
  el.addEventListener('mouseenter',()=>show(el));el.addEventListener('focus',()=>show(el));
  el.addEventListener('mouseleave',hide);el.addEventListener('blur',hide);
 });
}
function renderSectors(){
 const s=state(),seas=seaIds(),map=seas.includes(Number(s.activeSectorMap))?Number(s.activeSectorMap):1;
 const items=data.sectors.filter(x=>x.map===map);
 const opened=items.filter(p=>{const d=map===1&&(p.letter==='A'||p.letter==='B');return Boolean(s.unlocks?.[sectorUnlockKey(p.id)]??d)}).length;
 const tabs=seas.map(m=>'<button type="button" class="map-tab '+(m===map?'active':'')+'" data-map-tab="'+m+'" aria-pressed="'+(m===map)+'">'+seaName(m)+'</button>').join('');
 const points=items.map(p=>{
  const d=map===1&&(p.letter==='A'||p.letter==='B'),on=Boolean(s.unlocks?.[sectorUnlockKey(p.id)]??d),xy=pointAt(map,p.letter),label=seaName(map)+' '+p.letter;
  const name=sectorName(map,p.letter);
  return '<button type="button" class="map-point '+(on?'is-open':'is-closed')+'" style="left:'+xy[0]+'%;top:'+xy[1]+'%" data-sector="'+p.id+'" data-tip-code="'+esc(p.letter)+'" data-tip-name="'+esc(name)+'" data-tip-meta="'+esc('Rank '+p.rank+' · '+(on?'已開啟':'未開啟')+' · 點擊切換')+'" aria-pressed="'+on+'" aria-label="'+esc(label+(name?' '+name:'')+'，Rank '+p.rank+'，'+(on?'已開啟':'未開啟')+'；點擊切換')+'">'+esc(p.letter)+'</button>'
 }).join('');
 $('sector-unlocks').innerHTML='<div class="map-tabs" role="group" aria-label="海圖">'+tabs+'</div><div class="map-heading"><strong>'+maps[map]+'</strong><span>'+opened+' / '+items.length+' 個海域已開</span><small>滑鼠移到圓點上可看中文點名</small></div><div class="map-stage is-wiki" style="aspect-ratio:'+(mapAspect[map]||1)+'"><img src="'+mapImage(map)+'" alt="'+seaName(map)+'潛水艇海域地圖" loading="lazy"><div class="map-points">'+points+'</div><div class="map-tip" role="tooltip" hidden></div></div><div class="map-legend"><span><i class="legend-dot is-open"></i>已開啟</span><span><i class="legend-dot is-closed"></i>未開啟</span><small>海圖來源：<a href="https://ff14.huijiwiki.com/wiki/%E9%83%A8%E9%98%9F%E6%BD%9C%E6%B0%B4%E8%89%87" target="_blank" rel="noreferrer">灰機 wiki · 部隊潛水艇</a></small></div>';
 $('sector-unlocks').querySelectorAll('[data-map-tab]').forEach(el=>el.onclick=()=>{persist(s=>{s.activeSectorMap=Number(el.dataset.mapTab)});renderSectors()});
 bindMapTips($('sector-unlocks'));
 $('sector-unlocks').querySelectorAll('[data-sector]').forEach(el=>el.onclick=()=>{
  const id=Number(el.dataset.sector),p=data.sectors.find(x=>x.id===id),d=p.map===1&&(p.letter==='A'||p.letter==='B'),was=Boolean(state().unlocks?.[sectorUnlockKey(id)]??d);
  persist(s=>{s.unlocks=s.unlocks||{};s.unlocks[sectorUnlockKey(id)]=!was});renderSectors();calculate()
 });
}
function unlockedSectors(s,rank){
 return data.sectors.filter(p=>{
  const defaultOpen=p.map===1&&(p.letter==='A'||p.letter==='B');
  return p.rank<=rank&&Boolean(s.unlocks?.[sectorUnlockKey(p.id)]??defaultOpen)
 });
}
function makeLabel(path){return path.map((p,i)=>i===0||p.map!==path[i-1].map?seaName(p.map)+' '+p.letter:p.letter).join(' → ')}
// Voyage timing as in SubmarineTracker: distance is the straight-line gap between sector coordinates,
// sd the sector's survey duration in minutes.
function travelSeconds(distance,speed){
 return Math.floor(distance*3990/(speed*100)*60);
}
function surveySeconds(point,speed){
 return Math.floor(point.sd*7000/(speed*100)*60);
}
function routeMetrics(path,speed,buildRange){
 let range=0,time=43200,fuel=0,xp=0,prev=0;
 for(const p of path){
  const edge=p.to[String(prev)];
  if(!edge)return null;
  range+=edge[0]+p.sr;
  time+=travelSeconds(edge[1],speed)+surveySeconds(p,speed);
  fuel+=p.fuel;xp+=p.xp;prev=p.id;
 }
 if(range>buildRange)return null;
 return {range,time,fuel,xp};
}
// 實測 EXP 查詢表：每份 logs 只掃描一次，依正規化後的航線文字分組，並保留原始紀錄順序。
const measuredTables=new WeakMap();
function measuredTable(logs){
 let table=measuredTables.get(logs);
 if(!table){
  table=new Map();
  logs.forEach((x,index)=>{
   const key=String(x.route||'').trim().replace(/\s+/g,' ');
   // 有分開記的紀錄只拿基礎經驗值核對；額外經驗值不在航線資料裡，算進去會被誤判成填錯。
   const exp=Number.isFinite(Number(x.baseExp))&&x.baseExp!==null&&x.baseExp!==''?Number(x.baseExp):Number(x.exp);
   if(!(exp>0))return;
   if(!table.has(key))table.set(key,[]);
   table.get(key).push({index,exp});
  });
  measuredTables.set(logs,table);
 }
 return table;
}
// 航點 EXP 是固定值（遊戲內的預估與航線資料一致），排名一律用基礎值。
// 實測紀錄只拿來核對：和基礎值差超過 5% 的多半是結算時填錯，卡片上提醒去檢查。
const MEASURED_TOLERANCE=0.05;
function measuredExp(path,s,base){
 const route=makeLabel(path),shortRoute=path.map(p=>p.letter).join(' → ');
 const table=measuredTable(s.logs||[]),full=table.get(route)||[],short=route===shortRoute?[]:table.get(shortRoute)||[];
 if(!full.length&&!short.length)return null;
 // 兩組依原始紀錄順序合併後再加總，與逐筆過濾的加總順序相同，平均值完全一致。
 const matches=[];let i=0,j=0;
 while(i<full.length||j<short.length)matches.push(j>=short.length||(i<full.length&&full[i].index<short[j].index)?full[i++]:short[j++]);
 const off=base>0?matches.filter(x=>Math.abs(x.exp/base-1)>MEASURED_TOLERANCE):[];
 return {count:matches.length,ignored:off.length,sample:off[0]?.exp};
}
// 一個海域內 1～5 個航點的所有組合，依 EXP 由高到低排好；同一組航點清單只建一次。
// near／nearRange 是「到達每個點最短的那段路」加總，用來快速排除不可能更好的組合。
const EXACT_POINTS=20,MAX_SEA_SETS=16,seaSetCache=new Map();
function seaSets(map,eligible){
 const key=map+':'+eligible.map(p=>p.id).join(','),hit=seaSetCache.get(key);
 if(hit){seaSetCache.delete(key);seaSetCache.set(key,hit);return hit}
 const home=seaHome(map),from=[home,...eligible.map(p=>p.id)],rows=[];
 const nearest=(p,i)=>Math.min(...from.filter(id=>id!==p.id&&p.to[String(id)]).map(id=>p.to[String(id)][i]));
 const near=eligible.map(p=>nearest(p,1)),nearRange=eligible.map(p=>nearest(p,0));
 (function add(start,picked,xp,sd,dist,range){
  for(let i=start;i<eligible.length;i++){
   const p=eligible[i],points=picked.concat(p),row={points,xp:xp+p.xp,sd:sd+p.sd,near:dist+near[i],range:range+nearRange[i]+p.sr,orders:null};
   rows.push(row);
   if(points.length<5)add(i+1,points,row.xp,row.sd,row.near,row.range);
  }
 })(0,[],0,0,0,0);
 rows.sort((a,b)=>b.xp-a.xp);
 seaSetCache.set(key,rows);
 if(seaSetCache.size>MAX_SEA_SETS)seaSetCache.delete(seaSetCache.keys().next().value);
 return rows;
}
// 同一組航點的走法：只留「航程更省就一定更遠」的幾種（距離短的在前）；和速度無關，可跨配置共用。
function setOrders(row,home){
 if(row.orders)return row.orders;
 const pts=row.points,n=pts.length,full=(1<<n)-1,seq=[],best=[];
 const legs=[home,...pts.map(p=>p.id)].map(id=>pts.map(p=>p.to[String(id)]));
 (function walk(used,last,dist,range){
  if(used===full){
   if(best.some(x=>x.dist<=dist&&x.range<=range))return;
   for(let i=best.length-1;i>=0;i--)if(best[i].dist>=dist&&best[i].range>=range)best.splice(i,1);
   best.push({path:seq.map(i=>pts[i]),dist,range});return;
  }
  for(let i=0;i<n;i++){
   const edge=legs[last][i];
   if(used>>i&1||!edge)continue;
   seq.push(i);walk(used|1<<i,i+1,dist+edge[1],range+edge[0]+pts[i].sr);seq.pop();
  }
 })(0,0,0,0);
 return row.orders=best.sort((a,b)=>a.dist-b.dist);
}
// 海域的 EXP／收船週期上限：每小時一格，假設航點可以切開來跑、走法都是最短路。
function seaBound({map,eligible},stats,limit,daily){
 const from=[seaHome(map),...eligible.map(p=>p.id)],HOUR=3600;
 const items=eligible.map(p=>({xp:p.xp,cost:(Math.min(...from.filter(id=>id!==p.id&&p.to[String(id)]).map(id=>p.to[String(id)][1]))*3990+p.sd*7000)/(stats.speed*100)*60-2}))
  .sort((a,b)=>b.xp/b.cost-a.xp/a.cost);
 const five=[...eligible].sort((a,b)=>b.xp-a.xp).slice(0,5).reduce((n,p)=>n+p.xp,0);
 let bound=0;
 for(let t=43200;t<=limit;t+=HOUR){
  let room=t+HOUR-43200,xp=0;
  for(const x of items){if(room<=0)break;xp+=x.xp*Math.min(1,room/x.cost);room-=x.cost}
  bound=Math.max(bound,Math.min(xp,five)/pickupElapsed(t,daily));
 }
 return bound;
}
// bestRoutes 逐點擴張時每層只留前幾名，最好的五點航線常在半路就被刪掉。
// 這裡逐一檢查全部組合，補上 EXP／收船週期能進前 KEEP 名的航線；floor 是目前第 KEEP 名的分數。
// 先估每個海域的分數上限，不可能贏過 floor 的海域（例如高 Rank 船的溺沒海）整個略過。
function exactRoutes(seas,stats,maxHours,daily,requiredId,found){
 const KEEP=3,limit=maxHours*3600,out=[];
 const top=[...found].sort((a,b)=>b-a).slice(0,KEEP);
 let floor=top.length===KEEP?top[KEEP-1]:0;
 const order=seas.map(sea=>({...sea,bound:seaBound(sea,stats,limit,daily)})).sort((a,b)=>b.bound-a.bound);
 for(const {map,eligible,bound} of order){
  if(bound<=floor)break;
  const home=seaHome(map);
  for(const row of seaSets(map,eligible)){
   if(row.xp/43200<=floor)break;
   // 每段航行／探索各自無條件捨去到秒，最多差 10 秒。
   const least=43200+(row.near*3990+row.sd*7000)/(stats.speed*100)*60-10;
   if(least>limit||row.range>stats.range||row.xp/least<=floor)continue;
   if(requiredId!==null&&!row.points.some(p=>p.id===requiredId))continue;
   if(row.xp/pickupElapsed(least,daily)<=floor)continue;
   const order=setOrders(row,home).find(x=>x.range<=stats.range);
   if(!order)continue;
   let time=43200,fuel=0,prev=home;
   for(const p of order.path){time+=travelSeconds(p.to[String(prev)][1],stats.speed)+surveySeconds(p,stats.speed);fuel+=p.fuel;prev=p.id}
   if(time>limit)continue;
   const score=row.xp/pickupElapsed(time,daily);
   if(score<=floor)continue;
   out.push({path:order.path,prev,range:order.range,time,fuel,xp:row.xp});
   top.push(score);top.sort((a,b)=>b-a);top.length=Math.min(top.length,KEEP);
   if(top.length===KEEP)floor=top[KEEP-1];
  }
 }
 return out;
}
function bestRoutes(available,ship,buildKey,maxHours,s,requiredId=null,beamLimit=180){
 const rank=shipRank(ship);if(!validBuild(buildKey,rank))return [];
 const stats=buildStats(buildKey,rank),daily=Boolean($('daily-pickup')?.checked);
 let results=[];const seas=[];
 // Each sea has its own home port, so search separately.
 for(const map of seaIds()){const home=seaHome(map);
  const eligible=available.filter(p=>p.map===map&&p.rank<=rank);
  if(!eligible.length||(requiredId!==null&&!eligible.some(p=>p.id===requiredId)))continue;
  // 逐一檢查只看 EXP 最高的 EXACT_POINTS 點（溺沒海有 30 點，全部組合太慢）；其餘低 EXP 點仍由下面的逐點擴張涵蓋。
  seas.push({map,eligible:eligible.length<=EXACT_POINTS?eligible:[...eligible].sort((a,b)=>(b.id===requiredId)-(a.id===requiredId)||b.xp-a.xp).slice(0,EXACT_POINTS)});
  let beam=[{path:[],prev:home,range:0,time:43200,fuel:0,xp:0}];
  for(let depth=0;depth<5;depth++){
   const next=[];
   for(const cur of beam)for(const p of eligible){
    if(cur.path.includes(p))continue;
    const edge=p.to[String(cur.prev)];if(!edge)continue;
    const nr=cur.range+edge[0]+p.sr;if(nr>stats.range)continue;
    const nt=cur.time+travelSeconds(edge[1],stats.speed)+surveySeconds(p,stats.speed);
    if(nt>maxHours*3600)continue;
    next.push({path:cur.path.concat(p),prev:p.id,range:nr,time:nt,fuel:cur.fuel+p.fuel,
      xp:cur.xp+p.xp,q:(cur.xp+p.xp)/pickupElapsed(nt,daily)});
   }
   // 排序分數在建立節點時算好一次，不在比較函式裡反覆計算收船時間。
   next.sort((a,b)=>b.q-a.q||b.xp-a.xp);
   beam=next.slice(0,beamLimit);
   results.push(...(requiredId===null?beam:next.filter(x=>x.path.some(p=>p.id===requiredId)).slice(0,beamLimit)));
   if(!beam.length)break;
  }
 }
 // 同一組航點的不同順序只算一個名額。
 const found=new Map();
 for(const r of results){
  if(requiredId!==null&&!r.path.some(p=>p.id===requiredId))continue;
  const id=r.path.map(p=>p.id).sort((a,b)=>a-b).join(','),score=r.xp/pickupElapsed(r.time,daily);
  if(!(found.get(id)>=score))found.set(id,score);
 }
 results.push(...exactRoutes(seas,stats,maxHours,daily,requiredId,found.values()));
 const routes=new Map();
 for(const r of results){
  if(requiredId!==null&&!r.path.some(p=>p.id===requiredId))continue;
  const label=makeLabel(r.path),m=measuredExp(r.path,s,r.xp),xp=r.xp;
  const score=xp/pickupElapsed(r.time,daily);
  if(!routes.has(label)||routes.get(label).score<score)routes.set(label,{...r,actualXp:xp,usedExp:false,ignoredExp:m?.ignored||0,oddExp:m?.sample,score,build:buildKey});
 }
 const sorted=[...routes.values()].sort((a,b)=>b.score-a.score),top=sorted.slice(0,3);
 // 開圖路線比的是多快回來（gateCost）：EXP／週期前幾名可能都要多等一天，
 // 把「最早收得到」的那條也帶上，否則會為了它改用較慢的配置（例：1121 只去 J 被 1111 取代）。
 if(requiredId!==null&&sorted.length){
  const early=sorted.reduce((best,r)=>gateCost(r.time,daily)<gateCost(best.time,daily)?r:best);
  if(!top.includes(early))top.push(early);
 }
 return top;
}
// 海圖入口都開後的剩餘開圖：未開航點中「前置點已開」者是現在就能探索到的邊界。
// 回傳 前置點 id → 經過它可能開出的未開航點。
function frontierParents(open){
 const openIds=new Set(open.map(p=>p.id)),out=new Map();
 for(const p of data.sectors){
  if(openIds.has(p.id)||!p.unlockedBy||!openIds.has(p.unlockedBy))continue;
  if(!out.has(p.unlockedBy))out.set(p.unlockedBy,[]);
  out.get(p.unlockedBy).push(p);
 }
 return out;
}
// 各航點每次打撈的 Gil 期望值：掉落機率 × 平均堆疊數 × 單價。回收飾品用 NPC 收購價，
// 其他物品用已查到的行情（Universalis／手動）；查不到價的物品算 0，並記下它們占掉落機率的比例。
function sectorGilTable(){
 const P=window.SubmarinePrices,byId=new Map();
 for(const [name,id] of Object.entries(P?.itemIds||{})){if(!byId.has(Number(id)))byId.set(Number(id),[]);byId.get(Number(id)).push(name)}
 const priceCache=new Map(),price=row=>{
  if(!priceCache.has(row.itemId)){
   let v=null;
   for(const n of [...(byId.get(row.itemId)||[]),row.localName]){const x=P?.lookup(n)?.price;if(Number.isFinite(x)){v=x;break}}
   priceCache.set(row.itemId,v);
  }
  return priceCache.get(row.itemId);
 };
 const table=new Map();
 for(const row of lootData){
  const t=table.get(row.sectorId)||{gil:0,unpriced:0,total:0},chance=Math.max(0,Math.min(1,row.chance)),v=price(row);
  t.total+=chance;
  if(v===null)t.unpriced+=chance;else t.gil+=chance*Math.max(0,row.q[1]||0)*v;
  table.set(row.sectorId,t);
 }
 return table;
}
// 找出至少經過一個邊界前置點的航線，依 mode 排序：
// 'balanced' 兼顧 EXP（EXP／收船週期）、'gil' 兼顧 Gil（Gil 估值／收船週期）、'frontier' 只管開圖（可開航點數，再比週期短）。
function bestFrontierRoutes(available,ship,buildKey,maxHours,s,parents,mode,beamLimit=250,gilTable=new Map()){
 const rank=shipRank(ship);if(!validBuild(buildKey,rank))return [];
 const stats=buildStats(buildKey,rank),daily=Boolean($('daily-pickup')?.checked),results=[];
 for(const map of seaIds()){const home=seaHome(map);
  const eligible=available.filter(p=>p.map===map&&p.rank<=rank);
  if(!eligible.some(p=>parents.has(p.id)))continue;
  let beam=[{path:[],prev:home,range:0,time:43200,fuel:0,xp:0,gil:0,unpriced:0,opens:0,used:new Set()}];
  for(let depth=0;depth<5;depth++){
   const next=[];
   for(const cur of beam)for(const p of eligible){
    if(cur.used.has(p.id))continue;
    const edge=p.to[String(cur.prev)];if(!edge)continue;
    const nr=cur.range+edge[0]+p.sr;if(nr>stats.range)continue;
    const nt=cur.time+travelSeconds(edge[1],stats.speed)+surveySeconds(p,stats.speed);
    if(nt>maxHours*3600)continue;
    next.push({path:cur.path.concat(p),prev:p.id,range:nr,time:nt,fuel:cur.fuel+p.fuel,
      xp:cur.xp+p.xp,gil:cur.gil+(gilTable.get(p.id)?.gil||0),unpriced:cur.unpriced+(gilTable.get(p.id)?.unpriced??1),
      opens:cur.opens+(parents.get(p.id)?.length||0),used:new Set([...cur.used,p.id])});
   }
   const quick=mode==='gil'?r=>r.gil/pickupElapsed(r.time,daily):mode==='frontier'?r=>-pickupElapsed(r.time,daily):r=>r.xp/pickupElapsed(r.time,daily);
   next.sort((a,b)=>quick(b)-quick(a)||b.opens-a.opens);
   // 高收益的半成品與已經過前置點的航線各保留一份，避免其中一種被另一種擠出搜尋。
   const touching=next.filter(r=>r.opens>0).sort((a,b)=>b.opens-a.opens||quick(b)-quick(a)).slice(0,beamLimit);
   beam=[...new Set([...next.slice(0,beamLimit),...touching])];
   results.push(...touching);
   if(!beam.length)break;
  }
 }
 const routes=new Map();
 for(const r of results){
  const label=makeLabel(r.path),m=measuredExp(r.path,s,r.xp),xp=r.xp;
  const cycle=pickupElapsed(r.time,daily),score=xp/cycle,route={...r,actualXp:xp,usedExp:false,ignoredExp:m?.ignored||0,oddExp:m?.sample,score,gilRate:r.gil/cycle,cycle,build:buildKey,
   targets:r.path.flatMap(p=>parents.get(p.id)||[])};
  if(!routes.has(label)||frontierOrder(mode)(route,routes.get(label))<0)routes.set(label,route);
 }
 const sorted=[...routes.values()].sort(frontierOrder(mode));
 if(mode!=='pin')return sorted.slice(0,3);
 // 指定航點：每種「涵蓋哪些指定目標」各留最好的一條，多艘船才能分頭涵蓋不同目標。
 const bySet=new Map();
 for(const r of sorted){const k=[...new Set(r.targets.map(x=>x.target.id))].sort((a,b)=>a-b).join(',');if(!bySet.has(k))bySet.set(k,[]);if(bySet.get(k).length<2)bySet.get(k).push(r)}
 return [...bySet.values()].flat().sort(frontierOrder(mode)).slice(0,6);
}
// 剩餘航點開圖的航線說明：經過哪些前置點、可能開出哪些航點。
function frontierNote(route){
 const name=p=>seaName(p.map)+' '+p.letter+(sectorName(p.map,p.letter)?'（'+sectorName(p.map,p.letter)+'）':'');
 const parents=route.path.filter(p=>route.targets.some(t=>t.unlockedBy===p.id));
 return '<div class="route-meta">本輪經過前置點 '+esc(parents.map(p=>seaName(p.map)+' '+p.letter).join('、'))
  +'，可能開出 '+esc(route.targets.map(name).join('、'))+'（共 '+route.targets.length+' 個未開航點）；開圖有機率，成功後請點地圖更新。'
  +'預估 '+Math.round(route.score*DAY).toLocaleString()+' EXP／收船日、Gil 估值約 '+Math.round(route.gilRate*DAY).toLocaleString()+' Gil／收船日'
  +(route.unpriced>0.005?'（約 '+Math.round(route.unpriced/route.path.length*100)+'% 的掉落還沒有價格，未計入）':'')+'。</div>';
}
function frontierOrder(mode){
 // 指定航點：先比涵蓋幾個指定目標，再比第幾天收得到（與開圖船相同），最後比 EXP。
 if(mode==='pin')return (a,b)=>b.opens-a.opens||gateCost(a.time,Boolean($('daily-pickup')?.checked))-gateCost(b.time,Boolean($('daily-pickup')?.checked))||b.score-a.score;
 if(mode==='frontier')return (a,b)=>b.opens-a.opens||a.cycle-b.cycle||b.score-a.score;
 if(mode==='gil')return (a,b)=>b.gilRate-a.gilRate||b.opens-a.opens||b.score-a.score;
 return (a,b)=>b.score-a.score||b.opens-a.opens;
}

// 指定航點：已開的點＝本輪要經過；未開的點＝要開它。目標的前置點還沒開時，
// 往前找第一個「前置點已開」的未開點，先經過那個前置點（例如指定 H 而 G 未開，就先經過 D 開 G）。
function plannerPins(settings){
 const raw=Array.isArray(settings?.pins)?settings.pins:[];
 return raw.filter(x=>x&&Number.isInteger(Number(x.id))&&(x.mode==='open'||x.mode==='visit')).map(x=>({id:Number(x.id),mode:x.mode}));
}
function resolvePin(pin,openIds){
 const target=data.sectors.find(p=>p.id===pin.id);if(!target)return null;
 if(pin.mode==='visit')return openIds.has(target.id)?{pin,target,via:target,next:target}:null;
 if(openIds.has(target.id))return null;
 let next=target;const seen=new Set();
 while(next&&!openIds.has(next.unlockedBy)){
  if(seen.has(next.id))return null;seen.add(next.id);
  next=data.sectors.find(p=>p.id===next.unlockedBy);
 }
 const via=next&&data.sectors.find(p=>p.id===next.unlockedBy);
 return via?{pin,target,via,next}:null;
}
const sectorText=p=>seaName(p.map)+' '+p.letter+(sectorName(p.map,p.letter)?'（'+sectorName(p.map,p.letter)+'）':'');
function pinGoalText(r){
 if(r.pin.mode==='visit')return '經過指定航點 '+seaName(r.via.map)+' '+r.via.letter;
 return '經過 '+seaName(r.via.map)+' '+r.via.letter+' 探索 '+sectorText(r.next)+(r.next.id!==r.target.id?'（往 '+seaName(r.target.map)+' '+r.target.letter+' 的前置點）':'');
}
function pinNote(route){
 const opening=route.targets.some(r=>r.pin.mode==='open'),auto=route.targets.every(r=>r.pin.auto);
 // 同一個前置點探索同一處的目標合併成一句：經過 B 探索 E（往 I、K 的前置點）。
 const groups=new Map();
 for(const r of route.targets){const k=r.pin.mode+':'+r.via.id+':'+r.next.id;if(!groups.has(k))groups.set(k,[]);groups.get(k).push(r)}
 const text=[...groups.values()].map(list=>{
  const r=list[0];if(r.pin.mode==='visit')return pinGoalText(r);
  const beyond=[...new Set(list.filter(x=>x.target.id!==x.next.id).map(x=>seaName(x.target.map)+' '+x.target.letter))];
  return '經過 '+seaName(r.via.map)+' '+r.via.letter+' 探索 '+sectorText(r.next)+(beyond.length?'（往 '+beyond.join('、')+' 的前置點）':'');
 });
 return '<div class="route-meta">'+(auto?'練等關鍵點：':'指定航點：')+esc(text.join('；'))+'。'
  +(opening?'開圖有機率，成功後請點地圖更新；開出後會自動改往下一個前置點，直到目標開啟。':'')+'</div>';
}
// 指定航點的選單與清單。已開的點加入後是「要經過」，未開的點是「要開它」。
function renderPinPlanner(){
 const select=$('pin-sector'),list=$('pin-list');if(!select||!list||!data)return;
 const s=state(),pins=plannerPins(s.plannerSettings),openIds=new Set(unlockedSectors(s,145).map(p=>p.id)),pinned=new Set(pins.map(x=>x.id));
 const current=select.value;
 select.innerHTML='<option value="">選擇航點…</option>'+seaIds().map(map=>'<optgroup label="'+esc(seaName(map))+'">'
  +data.sectors.filter(p=>p.map===map&&!pinned.has(p.id)).map(p=>'<option value="'+p.id+'">'+esc(p.letter+(sectorName(p.map,p.letter)?' '+sectorName(p.map,p.letter):'')+' · Rank '+p.rank+(openIds.has(p.id)?' · 已開（經過它）':' · 未開（去開它）'))+'</option>').join('')
  +'</optgroup>').join('');
 if(current&&!pinned.has(Number(current)))select.value=current;
 $('pin-ships').value=[1,2].includes(Number(s.plannerSettings?.pinShips))?String(Number(s.plannerSettings.pinShips)):'1';
 list.innerHTML=pins.length?pins.map(pin=>{
  const p=data.sectors.find(x=>x.id===pin.id);if(!p)return '';
  const r=resolvePin(pin,openIds),done=pin.mode==='open'&&openIds.has(p.id);
  const status=done?'已開啟 ✓':r?pinGoalText(r):pin.mode==='visit'?'地圖上標為未開':'找不到已開的前置點';
  return '<span class="pin-chip'+(done?' is-done':'')+'"><strong>'+esc(seaName(p.map)+' '+p.letter)+'</strong><small>'+esc(status)+'</small>'
   +'<button type="button" data-pin-remove="'+p.id+'" aria-label="移除指定航點 '+esc(seaName(p.map)+' '+p.letter)+'">×</button></span>';
 }).join(''):'<small class="hint">還沒有指定航點；推薦會照常以練等與下一張海圖為主。</small>';
 list.querySelectorAll('[data-pin-remove]').forEach(btn=>btn.onclick=()=>{
  const id=Number(btn.dataset.pinRemove);
  persist(st=>{st.plannerSettings={...(st.plannerSettings||{}),pins:plannerPins(st.plannerSettings).filter(x=>x.id!==id)}});
  calculate();
 });
}
function addPin(){
 const id=Number($('pin-sector')?.value);if(!id)return;
 const s=state(),openIds=new Set(unlockedSectors(s,145).map(p=>p.id));
 persist(st=>{const pins=plannerPins(st.plannerSettings).filter(x=>x.id!==id);
  st.plannerSettings={...(st.plannerSettings||{}),pins:pins.concat({id,mode:openIds.has(id)?'visit':'open'})}});
 $('pin-sector').value='';calculate();
}

// 畢業船跑 溺沒海 O → J 的收益，用社群統計的打撈門檻與掉落池（submarine-yield-data.json）：
// 探索決定掉到哪一階、收集決定數量、恩惠決定有沒有第二件。只計 NPC 收購的回收飾品（飾品估值）。
const OJ_ROUTE=['O','J'],npcPrices=new Map();
function npcPrice(itemId){
 if(!npcPrices.has(itemId)){
  const P=window.SubmarinePrices;let v=null;
  for(const [name,id] of Object.entries(P?.itemIds||{}))if(Number(id)===itemId){const x=P.lookup(name);if(x?.source==='NPC'){v=x.price;break}}
  npcPrices.set(itemId,v);
 }
 return npcPrices.get(itemId);
}
function lootStats(key,rank){
 const rec=rankRec(rank)||{},rows=[...key].map((c,i)=>yieldData.parts[c][i]),sum=n=>rows.reduce((a,x)=>a+x[n],0);
 return {s:sum(2)+(rec.s||0),r:sum(3)+(rec.r||0),f:sum(6)+(rec.f||0)};
}
function sectorYield(id,st){
 const sec=yieldData.sectors[id];if(!sec)return null;
 const [t2,t3,normal,optimal,favor]=sec.breakpoints,pools=Object.values(sec.pools);
 const sc=st.s>=t3?2:st.s>=t2?1:0,rc=st.r>=optimal?2:st.r>=normal?1:0,fav=st.f>=favor;
 const classTotal=pools.reduce((a,p)=>a+p.surv[sc],0);if(!classTotal)return null;
 // 第二件的資料以「件」計數，換回「每趟」只能給區間；取較保守的一端（約七成）。
 const F=pools.reduce((a,p)=>a+p.favor,0),D=pools.reduce((a,p)=>a+p.doubleDips,0),dd=F>D/2?(D/2)/(F-D/2):0;
 let gil=0;
 for(const p of pools)for(const [itemId,amount,...ranges] of p.items){
  const v=npcPrice(itemId);if(v===null)continue;
  gil+=p.surv[sc]/classTotal*amount/p.records*(ranges[rc][0]+ranges[rc][1])/2*v;
 }
 // 門檻是社群統計推得；數值只超過門檻 1–3 點時可能判斷錯，標為估計。
 const near=[[st.s,t2],[st.s,t3],[st.r,normal],[st.r,optimal],[st.f,favor]].some(([v,t])=>v>=t&&v-t<=3);
 return {gil:gil*(1+(fav?dd:0)),near,label:['低階','中階','高階'][sc]+'／收集'+['差','普','優'][rc]+(fav?'／恩惠':'')};
}
function ojYield(key,rank,open){
 if(!yieldData||!validBuild(key,rank))return null;
 const path=OJ_ROUTE.map(l=>open.find(p=>p.map===1&&p.letter===l));if(path.some(p=>!p||p.rank>rank))return null;
 const stats=buildStats(key,rank),m=routeMetrics(path,stats.speed,stats.range);if(!m)return null;
 const st=lootStats(key,rank),parts=path.map(p=>sectorYield(p.id,st));if(parts.some(x=>!x))return null;
 return {key,path,time:m.time,fuel:m.fuel,gil:parts.reduce((a,x)=>a+x.gil,0),near:parts.some(x=>x.near),
  detail:path.map((p,i)=>p.letter+' '+parts[i].label).join('；')};
}

const fmtYield=n=>n<0.01?n.toFixed(4):n<1?n.toFixed(3):n.toFixed(2);
function bestItemRoutes(available,ship,key,maxHours,s,itemId,beamLimit=400){
 const rank=shipRank(ship);if(!validBuild(key,rank))return [];
 const stats=buildStats(key,rank),daily=Boolean($('daily-pickup')?.checked),itemRows=lootData.filter(x=>x.itemId===itemId),bySector=new Map(itemRows.map(x=>[x.sectorId,x]));
 if(!bySector.size)return [];
 const results=[];
 for(const map of seaIds()){const home=seaHome(map);
  const eligible=available.filter(p=>p.map===map&&p.rank<=rank&&bySector.has(p.id));
  if(!eligible.length)continue;
  let beam=[{path:[],prev:home,range:0,time:43200,fuel:0,yield:0,miss:1}];
  for(let depth=0;depth<5;depth++){
   const next=[];
   for(const cur of beam)for(const p of eligible){
    if(cur.path.includes(p))continue;
    const edge=p.to[String(cur.prev)];if(!edge)continue;
    const nr=cur.range+edge[0]+p.sr;if(nr>stats.range)continue;
    const nt=cur.time+travelSeconds(edge[1],stats.speed)+surveySeconds(p,stats.speed);
    if(nt>maxHours*3600)continue;
    const row=bySector.get(p.id);
    // 掉落資料提供高觀測力的機率與數量。採用 normal 檔的平均堆疊數估算。
    const chance=Math.max(0,Math.min(1,row.chance));
    const qty=Math.max(0,row.q[1]||0);
    next.push({path:cur.path.concat(p),prev:p.id,range:nr,time:nt,fuel:cur.fuel+p.fuel,
      yield:cur.yield+chance*qty,miss:cur.miss*(1-chance),q:(cur.yield+chance*qty)/pickupElapsed(nt,daily)});
   }
   next.sort((a,b)=>b.q-a.q||b.yield-a.yield);
   beam=next.slice(0,beamLimit);
   results.push(...beam.filter(r=>r.yield>0));
   if(!beam.length)break;
  }
 }
 const unique=new Map();
 for(const r of results){
  const label=makeLabel(r.path),score=r.yield/pickupElapsed(r.time,daily);
  if(!unique.has(label)||unique.get(label).score<score)
   unique.set(label,{...r,score,build:key,hit:1-r.miss});
 }
 return [...unique.values()].sort((a,b)=>b.score-a.score).slice(0,5);
}
function renderItemPlanner(){
 const select=$('target-item'),search=$('target-item-search');if(!select)return;
 const names=new Map();
 const aliases={30093:['銀山雀']};
 for(const row of lootData)if(!names.has(row.itemId))names.set(row.itemId,{local:row.itemId===30093?'銀山雀':(row.localName||row.name),en:row.name,aliases:aliases[row.itemId]||[]});
 const all=[...names].map(([id,n])=>({id:String(id),...n})).sort((a,b)=>a.local.localeCompare(b.local));
 function fillOptions(query=''){
  const q=String(query||'').trim().toLocaleLowerCase();
  const current=select.value;
  const filtered=q?all.filter(x=>x.local.toLocaleLowerCase().includes(q)||x.en.toLocaleLowerCase().includes(q)||x.aliases.some(a=>a.toLocaleLowerCase().includes(q))):all;
  select.innerHTML='<option value="">選擇想撈取的物品…</option>'+filtered.map(x=>'<option value="'+x.id+'">'+esc(x.local)+'</option>').join('');
  if(current&&filtered.some(x=>x.id===current))select.value=current;
 }
 fillOptions();
 if(search)search.oninput=()=>fillOptions(search.value);
 $('calc-item-routes').onclick=calculateItemRoutes;
}
function calculateItemRoutes(){return withWindowSnapshot(calculateItemRoutesNow)}
function calculateItemRoutesNow(){
 const itemId=Number($('target-item')?.value),hours=Number($('target-item-hours')?.value)||24;
 const s=state(),open=unlockedSectors(s,145),ships=(s.ships||[]).map((ship,i)=>({...ship,index:i})).filter(x=>x.registered);
 if(!itemId){$('item-route-result').innerHTML='<p class="calc-warning">請先選擇想撈取的物品。</p>';return}
 if(!ships.length){$('item-route-result').innerHTML='<p class="calc-warning">目前沒有已登記的潛水艇。</p>';return}
 const total=stock(s),voyaging=ships.filter(ship=>ship.voyaging),ready=ships.filter(ship=>!ship.voyaging);
 let fixedUsage={};
 for(const ship of voyaging){
  const used=allocate(installed(ship),fixedUsage,total);
  if(!used){$('item-route-result').innerHTML='<p class="calc-warning">航行中的配件已超出目前登記庫存。請核對持有總數（含已裝配部件）。</p>';return}
  fixedUsage=used;
 }
 const candidates=[],seen=new Map(),cache=new Map();
 for(const ship of ready){
  const fixed=fixedBuild(ship),keys=fixed?[fixed].filter(key=>validBuild(key,shipRank(ship))&&allocate(key,fixedUsage,total)):candidateBuilds(ship,fixedUsage,total);
  for(const key of keys){
   // 航線只取決於 Rank、速度與航程；同數值的不同部件組合共用一次搜尋。
   const b=buildInfos.get(key),k=[shipRank(ship),b.speed,b.range].join(':');
   if(!cache.has(k))cache.set(k,bestItemRoutes(open,ship,key,hours,s,itemId,400)[0]||null);
   const route=cache.get(k);if(!route)continue;
   // 同一艘船的不同組合跑出同一條航線時，只列效率最高的；同效率取換裝件數最少的。
   const id=ship.index+'|'+makeLabel(route.path),prev=seen.get(id),current=installed(ship);
   if(prev===undefined){seen.set(id,candidates.length);candidates.push({ship,key,route});continue}
   const old=candidates[prev];
   if(route.score>old.route.score||(route.score===old.route.score&&partChanges(current,key)<partChanges(current,old.key)))candidates[prev]={ship,key,route};
  }
 }
 candidates.sort((a,b)=>b.route.score-a.route.score);
 const best=candidates.slice(0,5);
 if(!best.length){$('item-route-result').innerHTML='<p class="calc-warning">'+(ready.length?'目前海域、Rank、可用部件庫存與 '+hours+' 小時限制內，找不到包含此物品的可行航線。':'所有已登記潛水艇目前都在航行中。')+'</p>';return}
 $('item-route-result').innerHTML=best.map(({ship,key,route},i)=>
  '<article class="route-card item-route-card"'+(i===0?' style="border:2px solid #e3aa35;box-shadow:0 0 0 3px rgba(227,170,53,.16)"':'')+'><h3>#'+(i+1)+' · '+(i===0?'<span style="display:inline-block;background:#e3aa35;color:#fff;padding:2px 8px;border-radius:999px;margin-right:6px">最佳</span>':'')+esc(shipLabel(ship.index,ship))+' · '+esc(makeLabel(route.path))+'</h3>'
  +'<div class="route-meta">配置 '+esc(key)+' · Rank '+shipRank(ship)+' · '+fmtTime(route.time)+' · '+route.fuel+' 罐燃料 · 航程 '+route.range+'</div>'
  +'<div class="route-kpis"><span>預期約 '+fmtYield(route.yield)+' 個／趟（normal 組樣本）</span><span>至少取得一次：約 '+(route.hit*100).toFixed(1)+'%</span><span>預期量／出航週期：'+fmtYield(route.score*3600)+' 個／小時</span></div>'
  +'<div class="voyage-depart-actions"><span class="route-meta">選取後加入下方出航確認</span><button type="button" data-item-route="'+i+'">套用到出航確認</button></div></article>'
 ).join('')+'<p class="hint">列出最高收益的五個庫存可行候選；航行中配件先保留。候選為替代方案，實際裝備需在遊戲內完成。</p>';
 $('item-route-result').querySelectorAll('[data-item-route]').forEach(btn=>btn.onclick=()=>{
  const choice=best[Number(btn.dataset.itemRoute)];
  if(!choice)return;
  pendingItemDeparture={shipIndex:choice.ship.index,key:choice.key,route:choice.route,
   itemLabel:$('target-item')?.selectedOptions?.[0]?.textContent?.trim()||'指定物品'};
  calculate();
  $('calc-result').scrollIntoView({behavior:'smooth',block:'start'});
 });
}
function cumulativeTo(rank){
 let n=0;
 for(const r of data.ranks)if(r.rank<rank)n+=r.xp;
 return n;
}
function remainingToTarget(ship,target){
 const rank=shipRank(ship),exp=Math.max(0,Number(ship.exp)||0);
 if(rank>=target)return 0;
 return Math.max(0,cumulativeTo(target)-cumulativeTo(rank)-exp);
}
function fmtTime(sec){
 const total=Math.round(sec/60),h=Math.floor(total/60),m=total%60;
 return h+' 小時 '+m+' 分';
}
function nextMapProgress(open){
 const openIds=new Set(open.map(p=>p.id));
 const target=seaIds().filter(m=>m>1).map(seaEntry).find(p=>p&&!openIds.has(p.id));
 if(!target)return null;
 const reverse=[],seen=new Set();let cursor=target;
 while(cursor&&!openIds.has(cursor.id)&&!seen.has(cursor.id)){
  seen.add(cursor.id);reverse.push(cursor);
  cursor=cursor.unlockedBy?data.sectors.find(p=>p.id===cursor.unlockedBy):null;
 }
 if(!cursor||!openIds.has(cursor.id))return {target,chain:null,step:null,parent:null};
 reverse.reverse();
 const step=reverse[0],parent=step&&data.sectors.find(p=>p.id===step.unlockedBy);
 return {target,chain:reverse,step,parent:parent&&openIds.has(parent.id)?parent:null};
}

// 只分配「現在可派船」的配件；航行中的已裝配配件先保留。
// 目標是增加全艦隊的 OJ 營運船日，並降低最後一艘畢業拖延。
// 這是逐趟啟發式排程，非已證明的全航程最優解。
const CHOICES_PER_SHIP=6;
// 開圖船比的是多快回來開下一處：每天收船時以「第幾天收得到」計，同一天回來的再比 EXP；
// 沒有收船窗口時才以實際航行時間比。
// 第一次探索會開出新潛水艇船位的點（溺沒海）：J＝第 2 艘、O＝第 3 艘、T＝第 4 艘。
const SLOT_POINTS={J:2,O:3,T:4};
function gateCost(time,daily){return daily?pickupTiming(time).day:pickupElapsed(time,false)/DAY}
function selectFleetAllocation(plans, fixedUsage, availableStock, targetRank, daily, pinSlots=0, pins=[], urgentGate=true){
 const requested=plans.filter(p=>!p.ship.voyaging&&(p.rank<targetRank||p.explorer));
 // 仍然替其他可派船計算；單艘沒有可行航線不應拖垮整個船隊。
 const missing=requested.filter(p=>!p.choices.length).map(p=>shipLabel(p.ship.index,p.ship));
 const ready=requested.filter(p=>p.choices.length);
 if(!ready.length)return {chosen:new Map(),missing,
  reason:missing.length?'潛艇 '+missing.join('、')+' 找不到可行航線，請檢查海圖／Rank／回航上限。':null};
 // 每艘船的選項依自身效益排序（開圖優先、其次預估畢業日），
 // 逐船只嘗試前幾個庫存仍可組出的選項，避免全部組合相乘後爆量。
 const order=new Map(ready.map(p=>[p,p.choices.map(option=>({option,
  rank:option.pinned?-3e6-option.route.opens*1e4+gateCost(option.route.time,daily)*100+estimatedFinishDays(p,option,targetRank,daily)
   :option.frontier?(option.penalty||0)-2e6:option.opening?(urgentGate?gateCost(option.route.time,daily)*1e4:0)-1e6+estimatedFinishDays(p,option,targetRank,daily):estimatedFinishDays(p,option,targetRank,daily)}))
  .sort((a,b)=>a.rank-b.rank).map(x=>x.option)]));
 let best=null;
 const decisions=new Map();
 // 同一輪：每天收船時看第幾天收得到；沒有收船窗口時，以出發後第幾個 24 小時計。
 const gateRound=cost=>daily?cost:Math.ceil(cost-1e-9);
 function evaluate(usage,gateCount,gateDays,pinCovered,pinCount){
  const userCovered=[...pinCovered].filter(id=>!autoIds.has(id)).length,autoCovered=pinCovered.size-userCovered;
  const entries=[...decisions.values()];
  if(!entries.length)return;
  const etas=entries.map(({plan,option})=>estimatedFinishDays(plan,option,targetRank,daily));
  const sum=etas.reduce((a,b)=>a+b,0);
  const fleetBottleneck=Math.max(0,...etas);
  const switching=entries.filter(({plan,option})=>installed(plan.ship)!==option.key).length;
  // 開圖優先：先讓最早的一次開圖嘗試越早越好，再讓同一輪回來的開圖船越多越好（開圖有機率，
  // 同輪多一艘就多一次機會）；比第一艘晚回來的開圖船不算加分，否則會為了湊兩艘開圖船，
  // 讓第二艘跑慢好幾天、EXP 大減的航線。
  // 剩下的以可提前投入 OJ 的船日＋全艦隊完成日期評分；剩餘航點開圖以 penalty 表達航線偏好順序。
  const preference=entries.reduce((a,{option})=>a+(option.penalty||0),0);
  const objective=sum+fleetBottleneck*0.6+switching*0.002+preference;
  // 關鍵開圖點（開新船位、進下一張海圖）才比「第幾天收得到」；一般前置點只要有船去，其餘照 EXP 比。
  const firstRound=gateDays.length?Math.min(...gateDays.map(gateRound)):Infinity;
  const gateRoundFirst=urgentGate||!gateDays.length?firstRound:0;
  const gateSameRound=gateDays.filter(d=>gateRound(d)===firstRound).length;
  const val={userCovered,autoCovered,pinCount,gateCount,gateRoundFirst,gateSameRound,objective,entries:entries.map(x=>({plan:x.plan,option:x.option}))};
  // 使用者指定的航點最優先：先涵蓋越多指定目標越好，再補滿設定的船數（同一處多一艘就多一次開圖機會）。
  // 自動找出的練等關鍵點排在下一張海圖開圖之後，不搶開圖船。
  const better=!best||val.userCovered!==best.userCovered?!best||val.userCovered>best.userCovered
   :val.pinCount!==best.pinCount?val.pinCount>best.pinCount
   :val.gateCount!==best.gateCount?val.gateCount>best.gateCount
   :val.gateRoundFirst!==best.gateRoundFirst?val.gateRoundFirst<best.gateRoundFirst
   :val.gateSameRound!==best.gateSameRound?val.gateSameRound>best.gateSameRound
   :val.autoCovered!==best.autoCovered?val.autoCovered>best.autoCovered
   :val.objective<best.objective;
  if(better)best=val;
 }
 // 指定的開圖船也保留練等選項：開圖與練等各試前幾個庫存仍可組出的選項。
 const autoIds=new Set(pins.filter(r=>r.pin.auto).map(r=>r.target.id));
 // 任何航線（不只指定航點船）經過前置點，就算涵蓋了該目標。
 const reaches=option=>pins.filter(r=>option.route.path.some(p=>p.id===r.via.id)).map(r=>r.target.id);
 function walk(i,usage,count,days,pinCovered,pinCount){
  if(i>=ready.length){evaluate(usage,count,days,pinCovered,pinCount);return}
  const pinnedShips=[...decisions.values()].filter(x=>x.option.pinned).length;
  const p=ready[i],tried={open:0,level:0,pin:0};
  for(const option of order.get(p)){
   const kind=option.pinned?'pin':option.opening?'open':'level';
   if(tried[kind]>=(kind==='pin'?4:CHOICES_PER_SHIP))continue;
   if(option.pinned&&pinnedShips>=pinSlots)continue;
   const updated=allocate(option.key,usage,availableStock);
   if(!updated)continue;
   tried[kind]++;
   decisions.set(p.ship.index,{plan:p,option});
   const gate=option.opening&&!option.frontier;
   walk(i+1,updated,count+Number(Boolean(option.frontier)),gate?days.concat(gateCost(option.route.time,daily)):days,
    pins.length?new Set([...pinCovered,...reaches(option)]):pinCovered,
    pinCount+Number(Boolean(option.pinned&&option.route.targets.some(r=>!r.pin.auto))));
   decisions.delete(p.ship.index);
  }
 }
 walk(0,fixedUsage,0,[],new Set(),0);
 if(!best)return {chosen:new Map(),missing:ready.map(p=>shipLabel(p.ship.index,p.ship)),reason:'實際零件庫存不足，無法讓所有返航船同時配裝出航'};
 return {chosen:new Map(best.entries.map(x=>[x.plan.ship.index,x.option])),missing,best,reason:missing.length?'潛艇 '+missing.join('、')+' 找不到可行航線，其他船仍正常推薦。':null};
}
function estimatedFinishDays(plan,option,targetRank,daily){
 const rem=remainingToTarget(plan.ship,targetRank);
 if(rem<=0)return 0;
 const turns=pickupElapsed(option.route.time,daily)/DAY;
 // 本 Rank 之後的 EXP/日還會因新航點而上升；只用目前同海圖
 // 可找到的最快路線估算，並設保守底線，避免低 Rank 被誤判要幾百天。
 const bestKnown=Math.max(0,...plan.choices.map(x=>x.route.actualXp/
        (pickupElapsed(x.route.time,daily)/DAY)));
 const rank=plan.rank;
 const baseline=rank<25?170000:rank<50?340000:rank<70?750000:1300000;
 const futureRate=Math.max(baseline,bestKnown);
 return turns+Math.max(0,rem-option.route.actualXp)/futureRate;
}
function calculate(){return withWindowSnapshot(calculateNow)}
function calculateNow(){
 if(!data)return;
 const s=state(),ships=s.ships||[],open=unlockedSectors(s,145),
  hours=Number($('calc-hours').value)||48,target=Math.max(2,Math.min(maxRank(),Number($('calc-target-rank').value)||85)),
  daily=Boolean($('daily-pickup')?.checked),total=stock(s),
  explorersWanted=Math.max(0,Math.min(4,Number($('calc-explorers')?.value)||0)),
  exploreMode=['frontier','balanced','gil'].includes($('calc-explore-mode')?.value)?$('calc-explore-mode').value:'next',
  levelingFirst=Boolean($('calc-leveling-first')?.checked);
 renderPinPlanner();
 const w=windowSettings();
 if(daily&&!w.valid){$('calc-result').innerHTML='<p class="calc-warning">收船窗口結束時間必須晚於開始時間，且在同一天內。</p>';return}
 const registered=ships.map((ship,i)=>({...ship,index:i})).filter(x=>x.registered);
 const progress=nextMapProgress(open);
 // 關鍵開圖點：第一次探索會開新船位的點（溺沒海 J／O／T → 第 2／3／4 艘，船位還沒開時），
 // 或這一步就是開出下一張海圖入口。只有這些點才要「早點回來再試」，其他前置點照 EXP 比。
 const slotPoint=progress?.parent&&progress.parent.map===1&&SLOT_POINTS[progress.parent.letter];
 const urgentGate=Boolean(progress?.step&&(progress.step.id===progress.target.id||(slotPoint&&ships.filter(x=>x.registered).length<slotPoint)));
 // 練等優先：下一張海圖的入口要到目標 Rank 之後才能去，畢業前用不到，練等船不去開，只由撥出的畢業船開。
 const holdLevelers=Boolean(levelingFirst&&progress&&progress.target.rank>target);
 // 下一張海圖的前置鏈優先；海圖入口都開後，依「開圖目標」決定撥出船是否改開剩餘航點。
 const frontier=!progress&&exploreMode!=='next'?frontierParents(open):null;
 const exploring=progress?.parent&&progress.step?'next':frontier?.size?'frontier':null;
 // 使用者指定的航點：解析成「本輪要經過的點」；已開出的開圖目標不再列入。
 const openIds=new Set(open.map(p=>p.id)),pinSettings=plannerPins(s.plannerSettings),
  pinActive=pinSettings.map(pin=>resolvePin(pin,openIds)).filter(Boolean),pinParents=new Map(),autoPins=[];
 const pinShipsWanted=[1,2].includes(Number(s.plannerSettings?.pinShips))?Number(s.plannerSettings.pinShips):1,
  outPinned=registered.filter(x=>x.voyaging&&x.voyage?.purpose==='pin');
 let pinSlots=0;
 // 舊航程沒有 pinAuto：指定清單是空的就只可能是自動關鍵點。
 const pinVoyageAuto=v=>typeof v?.pinAuto==='boolean'?v.pinAuto:!pinSettings.length;
 if(!registered.length){$('calc-result').innerHTML='<span class="calc-warning">目前沒有已登記潛艇。</span>';return}
 // 航線只取決於 Rank、速度、航程與目標：同數值的不同配置只搜尋一次。
 const cache=new Map(),gilTable=exploring==='frontier'?sectorGilTable():new Map();
 function getRoutes(ship,key,required,beam){
  const b=buildInfos.get(key);if(!b)return [];
  beam=beam||(required?350:180);
  const k=[shipRank(ship),b.speed,b.range,required||0,beam].join(':');
  if(!cache.has(k))cache.set(k,bestRoutes(open,ship,key,hours,s,required||null,beam));
  return cache.get(k);
 }
 // 組合很多時先用窄搜尋粗排，只對最有希望的幾種數值（及目前配置）做完整搜尋；
 // 其餘保留窄搜尋找到的航線，作為庫存被其他船用掉時的替補。
 const SCREEN_BEAM=40,FULL_POINTS=4;
 function normalRoutes(ship,keys){
  const point=key=>{const b=buildInfos.get(key);return b.speed+','+b.range};
  const firstKey=new Map();for(const key of keys)if(!firstKey.has(point(key)))firstKey.set(point(key),key);
  if(firstKey.size<=FULL_POINTS)return new Map(keys.map(key=>[key,getRoutes(ship,key,null)]));
  const quick=key=>getRoutes(ship,key,null,SCREEN_BEAM)[0]?.score||0;
  const ranked=[...firstKey.entries()].sort((a,b)=>quick(b[1])-quick(a[1]));
  const full=new Set(ranked.slice(0,FULL_POINTS).map(x=>x[0]).concat(point(installed(ship))));
  return new Map(keys.map(key=>[key,getRoutes(ship,key,null,full.has(point(key))?0:SCREEN_BEAM)]));
 }
 function getFrontierRoutes(ship,key,beam){
  const b=buildInfos.get(key);if(!b)return [];
  beam=beam||250;
  const k=['F',exploreMode,shipRank(ship),b.speed,b.range,beam].join(':');
  if(!cache.has(k))cache.set(k,bestFrontierRoutes(open,ship,key,hours,s,frontier,exploreMode,beam,gilTable));
  return cache.get(k);
 }
 // 剩餘航點開圖同樣先窄搜尋粗排，只對開圖目標排序最前面的幾種數值做完整搜尋。
 function frontierRoutes(ship,keys,get=getFrontierRoutes,mode=exploreMode){
  const point=key=>{const b=buildInfos.get(key);return b.speed+','+b.range};
  const firstKey=new Map();for(const key of keys)if(!firstKey.has(point(key)))firstKey.set(point(key),key);
  if(firstKey.size<=FULL_POINTS)return new Map(keys.map(key=>[key,get(ship,key)]));
  const order=frontierOrder(mode),none={opens:0,score:0,gilRate:0,cycle:Infinity,time:Infinity};
  const ranked=[...firstKey.entries()].sort((a,b)=>order(get(ship,a[1],SCREEN_BEAM)[0]||none,get(ship,b[1],SCREEN_BEAM)[0]||none));
  const full=new Set(ranked.slice(0,FULL_POINTS).map(x=>x[0]).concat(mode==='pin'?[point(installed(ship))]:[]));
  return new Map(keys.map(key=>[key,get(ship,key,full.has(point(key))?0:SCREEN_BEAM)]));
 }
 // 指定航點的航線：至少經過一個指定目標的前置點（或指定的已開航點）。
 function getPinRoutes(ship,key,beam){
  const b=buildInfos.get(key);if(!b)return [];
  beam=beam||250;
  const k=['P',shipRank(ship),b.speed,b.range,beam].join(':');
  if(!cache.has(k))cache.set(k,bestFrontierRoutes(open,ship,key,hours,s,pinParents,'pin',beam));
  return cache.get(k);
 }
 // 自動模式：從扣掉其他船占用後的庫存中，列出這艘船能組出的配置。
 function options(ship,used){
  if(ship.voyaging)return [installed(ship)];
  const fixed=fixedBuild(ship);
  return fixed?[fixed]:candidateBuilds(ship,used,total);
 }
 // gateOnly：只判斷能不能開圖時，不必搜尋一般練等航線。
 function gateOptions(ship,used,gateOnly){
  const rank=shipRank(ship);
  const keys=options(ship,used).filter(key=>validBuild(key,rank)),routes=gateOnly?new Map():normalRoutes(ship,keys),
   far=exploring==='frontier'&&rank>=target?frontierRoutes(ship,keys):null;
  return keys.map(key=>({key,normal:routes.get(key)||[],
    gate:exploring==='next'?getRoutes(ship,key,progress.parent.id):far?far.get(key):[],pin:[]}));
 }
 // 航行中的船部件一定占著；判斷誰能撥去開圖時先扣掉這些。
 let voyagingUsage={};
 for(const ship of registered.filter(x=>x.voyaging))voyagingUsage=allocate(installed(ship),voyagingUsage,total)||voyagingUsage;
 // 依設定從已畢業（原本跑 OJ）的船撥出幾艘開後續海域：Rank 越高能探索的前置點越遠，優先撥出。
 const graduated=registered.filter(x=>!x.voyaging&&shipRank(x)>=target);
 // 已出港開圖、還沒返航的船也算在名額內，否則換裝出航後重算會再撥一艘去開同一處。
 const outExploring=registered.filter(x=>x.voyaging&&x.voyage?.purpose==='explore'),
  outOpening=registered.filter(x=>x.voyaging&&x.voyage?.purpose==='open'),
  explorerSlots=Math.max(0,explorersWanted-outExploring.length);
 const explorers=new Set(explorersWanted&&exploring?graduated
  .filter(x=>gateOptions(x,voyagingUsage,true).some(o=>o.gate.length))
  .sort((a,b)=>shipRank(b)-shipRank(a)||a.index-b.index).slice(0,explorerSlots).map(x=>x.index):[]);
 let fixedUsage={},stockConflict='';
 for(const ship of registered.filter(x=>(x.voyaging||shipRank(x)>=target)&&!explorers.has(x.index))){
  const current=installed(ship);
  const next=allocate(current,fixedUsage,total);
  if(!next){stockConflict='航行中或已畢業但尚未拆下的配件超過庫存，請檢查各船「實際配置」與零件數量。';break}
  fixedUsage=next;
 }
 if(stockConflict){
  $('calc-result').innerHTML='<p class="calc-warning">'+esc(stockConflict)+'</p>';return;
 }
 const ready=registered.filter(x=>!x.voyaging&&(shipRank(x)<target||explorers.has(x.index)));
 const plans=ready.map(ship=>{
  const rank=shipRank(ship),routeOptions=gateOptions(ship,fixedUsage,explorers.has(ship.index));
  return {ship,rank,routeOptions,canOpen:routeOptions.some(o=>o.gate.length>0),explorer:explorers.has(ship.index),choices:[]};
 });
 // 練等關鍵點：假設 Rank 夠的點都開好了，這艘船的最佳練等航線若用到未開的點，
 // 且 EXP／收船週期明顯較好，就把那些點當成要開的目標（不在下一張海圖鏈上的支線也會開）。
 const AUTO_GAIN=1.05;
 for(const p of plans){
  if(p.explorer||p.rank>=target)continue;
  const now=Math.max(0,...p.routeOptions.map(b=>b.normal[0]?.score||0));if(!now)continue;
  const seas=new Set(open.map(x=>x.map));
  const hypo=data.sectors.filter(x=>x.rank<=p.rank&&seas.has(x.map)&&(openIds.has(x.id)||resolvePin({id:x.id,mode:'open'},openIds)));
  if(hypo.length===open.filter(x=>x.rank<=p.rank).length)continue;
  const point=key=>{const b=buildInfos.get(key);return b.speed+','+b.range};
  const keys=[...new Map(p.routeOptions.map(b=>[point(b.key),b])).values()].sort((a,b)=>(b.normal[0]?.score||0)-(a.normal[0]?.score||0)).slice(0,FULL_POINTS).map(b=>b.key);
  let ideal=null;
  for(const key of keys){
   const b=buildInfos.get(key),k=['I',p.rank,b.speed,b.range].join(':');
   if(!cache.has(k))cache.set(k,bestRoutes(hypo,p.ship,key,hours,s,null,180)[0]||null);
   const r=cache.get(k);if(r&&(!ideal||r.score>ideal.score))ideal={...r,ship:p.ship};
  }
  if(!ideal||ideal.score<now*AUTO_GAIN)continue;
  for(const x of ideal.path.filter(x=>!openIds.has(x.id))){
   const old=autoPins.find(a=>a.pin.id===x.id);
   if(old){old.gain=Math.max(old.gain,ideal.score/now);continue}
   if(pinSettings.some(pin=>pin.id===x.id))continue;
   const r=resolvePin({id:x.id,mode:'open',auto:true},openIds);
   if(r)autoPins.push({...r,gain:ideal.score/now,route:ideal.path,rank:p.rank});
  }
 }
 pinActive.push(...autoPins);
 for(const r of pinActive){if(!pinParents.has(r.via.id))pinParents.set(r.via.id,[]);pinParents.get(r.via.id).push(r)}
 const userPinsActive=pinActive.some(r=>!r.pin.auto);
 pinSlots=pinActive.length?Math.max(0,(userPinsActive?pinShipsWanted:1)-outPinned.length):0;
 if(pinSlots>0)for(const p of plans){
  const pinned=frontierRoutes(p.ship,p.routeOptions.map(b=>b.key),getPinRoutes,'pin');
  for(const b of p.routeOptions)b.pin=pinned.get(b.key)||[];
 }
 // 延續開圖原則：開圖船合計最多兩艘（撥出的畢業船優先），其餘由練等中最高 Rank 的合格船補上；
 // 各船用哪組部件由整隊配置評分決定。
 const openers=exploring==='next'&&!holdLevelers?plans.filter(p=>p.canOpen&&!p.explorer)
  .sort((a,b)=>b.rank-a.rank||a.ship.index-b.ship.index).slice(0,Math.max(0,2-explorers.size-outExploring.length-outOpening.length)).map(p=>p.ship.index):[];
 for(const p of plans){
  const designated=p.explorer||openers.includes(p.ship.index);
  for(const b of p.routeOptions){
   for(const route of b.pin)p.choices.push({key:b.key,route,alternates:b.normal,opening:false,pinned:true});
   if(designated&&b.gate.length){
    const gates=b.gate.slice(0,2),earliest=urgentGate&&exploring==='next'&&b.gate.length>2?b.gate.at(-1):null;
    if(earliest&&gates.every(r=>gateCost(earliest.time,daily)<gateCost(r.time,daily)))gates.push(earliest);
    for(const route of gates)p.choices.push({key:b.key,route,alternates:b.normal,opening:true,frontier:exploring==='frontier'});
   }
   if(b.normal.length&&!p.explorer){
    p.choices.push({key:b.key,route:b.normal[0],alternates:b.normal,opening:false});
   }
  }
  // 剩餘航點開圖：跨配置依開圖目標排序，越後面的航線加一點 penalty，讓整隊評分仍尊重這個順序。
  if(exploring==='frontier'&&p.explorer){
   const order=frontierOrder(exploreMode);
   p.choices.sort((a,b)=>order(a.route,b.route)).forEach((c,i)=>{c.penalty=i*0.05});
  }
 }
 const ownBestRate=p=>Math.max(0,...p.choices.filter(c=>!c.opening&&!c.pinned).map(c=>c.route.actualXp/(pickupElapsed(c.route.time,daily)/DAY)));
 // 換裝效益：拿目前配置在「同一個目標」（練等／前置點／剩餘航點開圖）下的最佳航線比較，
 // 不拿開圖航線去比練等航線，否則差距反映的是航線目標不同，不是配置好壞。
 function buildComparison(ship,current,choice){
  const basis=choice.pinned?getPinRoutes(ship,current)[0]:choice.frontier?getFrontierRoutes(ship,current)[0]
   :getRoutes(ship,current,choice.opening&&progress?.parent?progress.parent.id:null)[0];
  const goal=choice.pinned?'指定航點':choice.frontier?'開剩餘航點':choice.opening?'經過開圖前置點':'練等';
  if(!basis)return '<span>目前 '+esc(current)+' 在回航上限內找不到'+goal+'航線</span>';
  const pct=(a,b)=>b>0?Math.round((a/b-1)*100):null,sign=n=>(n>=0?'+':'')+n+'%';
  const head='比目前 '+esc(current)+' 跑同目標（'+goal+'）的最佳航線 '+esc(makeLabel(basis.path))+'：';
  if(choice.frontier&&exploreMode==='frontier')
   return '<span>'+head+'可開 '+basis.opens+' → '+choice.route.opens+' 個航點、收船週期 '+esc(fmtTime(basis.cycle))+' → '+esc(fmtTime(choice.route.cycle))+'</span>';
  const gil=choice.frontier&&exploreMode==='gil',d=gil?pct(choice.route.gilRate,basis.gilRate):pct(choice.route.score,basis.score);
  // 開圖優先比的是多快回來開下一處，EXP 可能略低；把收船週期一起列出，避免只看到負的百分比。
  const cycleText=(choice.opening||choice.pinned)&&!choice.frontier?'收船週期 '+esc(fmtTime(pickupElapsed(basis.time,daily)))+' → '+esc(fmtTime(pickupElapsed(choice.route.time,daily)))+'，':'';
  return d===null?'':'<span>'+head+cycleText+sign(d)+(gil?' Gil 估值':' EXP')+'／收船週期</span>';
 }
 const allocation=selectFleetAllocation(plans,fixedUsage,total,target,daily,pinSlots,pinActive,urgentGate);
 const selected=allocation.chosen;
 // 畢業船：在扣掉其他船占用（含本輪派船）後的庫存中，挑 O → J 平均每天飾品估值最高的配置
 // （每天在窗口內收船時，以長期平均每趟占用的時間換算；超過回航上限的不算）；
 // 目前配置也一起比，同分時換裝件數少的優先，再比航行時間。換裝前部件仍算已安裝，不會借給練等船。
 const ojRun=(key,rank)=>{
  const y=ojYield(key,rank,open);if(!y||y.time>hours*3600)return null;
  y.cycle=daily?steadyCycle(y.time):y.time;y.rate=y.gil/y.cycle;return y;
 };
 let ojUsage=fixedUsage;
 for(const choice of selected.values())ojUsage=allocate(choice.key,ojUsage,total)||ojUsage;
 const ojPicks=new Map();
 for(const ship of graduated.filter(x=>!explorers.has(x.index))){
  const rank=shipRank(ship),current=installed(ship),without={...ojUsage};
  for(const piece of buildPieces(current))without[piece]--;
  let best=null;
  for(const key of allBuildKeys){
   if(!allocate(key,without,total))continue;
   const y=ojRun(key,rank);if(!y)continue;
   const tie=best&&Math.abs(y.rate-best.rate)<=1e-9,swaps=partChanges(current,key)-(best?partChanges(current,best.key):0);
   if(!best||y.rate>best.rate+1e-9||tie&&(swaps<0||swaps===0&&y.time<best.time))best=y;
  }
  ojPicks.set(ship.index,{best});
  if(best)ojUsage=allocate(best.key,without,total);
 }
 // 開圖有機率：同一輪派往同一前置點的其他船，卡片上註明是一起提高機率。
 const sameGateRound=(a,b)=>daily?gateCost(a.route.time,true)===gateCost(b.route.time,true):Math.ceil(gateCost(a.route.time,false)-1e-9)===Math.ceil(gateCost(b.route.time,false)-1e-9);
 const partners=i=>[...selected].filter(([j,c])=>j!==i&&c.opening&&!c.frontier&&sameGateRound(c,selected.get(i))).map(([j])=>shipLabel(j,registered.find(x=>x.index===j)));
 let fuel=0,html=[];
 for(const ship of registered){
  const rank=shipRank(ship),current=installed(ship);
  if(ship.voyaging){
   html.push('<article class="route-card"><h3>'+esc(shipLabel(ship.index,ship))+'（Rank '+rank+'）</h3>'
    +'<div class="route-meta">'+(ship.voyage?.purpose==='pin'?(pinVoyageAuto(ship.voyage)?'開練等關鍵點中（自動安排，不佔開圖船上限），':'跑指定航點中（計入「由幾艘船跑」），'):ship.voyage?.purpose==='explore'?'開圖中（計入「畢業船撥去開圖」名額），':ship.voyage?.purpose==='open'?'開圖中（計入開圖船上限），':'航行中，')
    +esc(current)+' 配件已占用。無法在返航前轉移配件；下次收船後取消「航行中」再計算。</div></article>');
   continue;
  }
  if(rank>=target&&!explorers.has(ship.index)){
   const {best}=ojPicks.get(ship.index)||{};
   if(!best){
    html.push('<article class="route-card"><h3>'+esc(shipLabel(ship.index,ship))+'（Rank '+rank+'）</h3><div class="route-meta">'+(yieldData
      ?'目前的 Rank、已開航點、回航上限或剩餘部件組不出能跑 O → J 的配置；'+esc(current)+' 的部件仍算已安裝。'
      :'O → J 收益資料未載入，無法比較配置；'+esc(current)+' 的部件仍算已安裝。')+'</div></article>');
    continue;
   }
   // 與練等船同一種卡片：航線、配置、時間、燃料、下次收船。
   const key=best.key,switching=key!==current,stats=buildStats(key,rank);fuel+=best.fuel;
   html.push('<article class="route-card"><h3>'+esc(shipLabel(ship.index,ship))+'：O → J 收益：'+esc(makeLabel(best.path))+'</h3>'
    +'<div class="route-meta">Rank '+rank+' · 建議配置 <strong>'+esc(buildLabel(key))+'</strong> · 速度 '+stats.speed+' / 航程 '+stats.range+'</div>'
    +(switching
     ?'<div class="switch-advice"><strong>本趟建議換裝：'+esc(current)+' → '+esc(key)+'</strong><span>'+esc(changes(current,key))+'</span>'
      +'<button type="button" data-apply-build="'+ship.index+'" data-new-build="'+key+'">已在遊戲換裝，更新紀錄</button></div>'
     :'<div class="route-meta">本趟使用 '+esc(key)+'，不用換裝。</div>')
    +'<div class="route-kpis"><span title="只計回收飾品 NPC 收購價；門檻與掉落率來自社群統計">約 '+Math.round(best.gil).toLocaleString()+' Gil/趟（飾品估值）</span>'
    +'<span>平均每天約 '+Math.round(best.rate*DAY).toLocaleString()+' Gil</span>'
    +'<span>'+fmtTime(best.time)+'</span><span>'+best.fuel+' 罐燃料</span>'
    +(daily?'<span>最早可收／再派：'+esc(pickupLabel(best.time))+'</span><span>本趟收船週期 '+esc(fmtTime(pickupElapsed(best.time,true)))+'</span>':'')
    +'</div>'
    +stepBar([{label:switching?'遊戲內換裝 '+current+' → '+key+'，再按「更新紀錄」':'配置符合（'+key+'）',done:!switching,current:switching},{label:'遊戲內派往這條航線',current:!switching},{label:'按「確認出航」開始計時'}])
    +'<div class="voyage-depart-actions"><span class="route-meta">預計實際航行 '+esc(fmtTime(best.time))+'；完成遊戲內出航後再按下按鈕。</span>'
    +'<button class="voyage-depart-button" type="button" data-depart-ship="'+ship.index+'">⚓ 確認出航</button></div>'
    +'</article>');
   continue;
  }
    const p=plans.find(x=>x.ship.index===ship.index),choice=selected.get(ship.index);
  if(!choice){
   html.push('<article class="route-card"><h3>'+esc(shipLabel(ship.index,ship))+'（Rank '+rank+'）</h3>'
    +'<p class="calc-warning">找不到符合庫存的完整船隊配置。'+esc(allocation.reason||'請檢查配件與可跑航點')+'</p></article>');
   continue;
  }
  const {key,route,opening,alternates}=choice,stats=buildStats(key,rank),remaining=remainingToTarget(ship,target);
  const turns=pickupElapsed(route.time,daily)/DAY;
  const runs=remaining?Math.ceil(remaining/Math.max(1,route.actualXp)):0;
  const explorer=explorers.has(ship.index),switching=current!==key;
  const compareText=switching?buildComparison(ship,current,choice):'';
  const reason=choice.pinned
   ?(route.targets.every(r=>r.pin.auto)?'練等最佳航線會用到還沒開的點，先派這艘去開；在經過前置點的航線中，先比第幾天收得到，再比 EXP。'
     :'依你指定的航點安排；在經過指定點的航線中，先比第幾天收得到，再比 EXP。')
   :explorer
   ?(exploring==='frontier'?'依設定從畢業船撥出開剩餘航點，練等船不受影響。':'依設定從畢業船撥出開後續海域，練等船不受影響。')
   :opening
   ?'優先完成必要開圖，避免全隊受前置航點阻塞。'
   :route.actualXp/turns<ownBestRate(p)*0.999
    ?'這艘自己的最佳配置所需部件分給其他船對整隊較有利；這是剩餘庫存中的最佳組合。'
    :'在庫存可組出的組合中，這組的 EXP／收船週期最高。';
  const swapText=switching
    ?'<div class="switch-advice"><strong>本趟建議換裝：'+esc(current)+' → '+esc(key)+'</strong>'
       +'<span>'+esc(changes(current,key))+'</span><small>'+esc(reason)+'</small>'
       +'<button type="button" data-apply-build="'+ship.index+'" data-new-build="'+key+'">已在遊戲換裝，更新紀錄</button></div>'
    :'<div class="route-meta">本趟使用 '+esc(key)+'，不用換裝。'+esc(reason)+'</div>';
  fuel+=route.fuel;
  html.push('<article class="route-card"><h3>'+esc(shipLabel(ship.index,ship))+'：'+(choice.pinned?(route.targets.every(r=>r.pin.auto)?'開練等關鍵點：':'指定航點：'):explorer?'畢業船開圖：':opening?'開圖兼練等：':'升等優先：')+esc(makeLabel(route.path))+'</h3>'
   +'<div class="route-meta">Rank '+rank+' · 建議配置 <strong>'+esc(buildLabel(key))+'</strong> · 速度 '+stats.speed+' / 航程 '+stats.range+'</div>'
   +swapText
   +'<div class="route-kpis"><span>'+route.actualXp.toLocaleString()+' EXP/趟'+'（航點固定值）</span>'
   +(route.ignoredExp?'<span title="遊戲內每個航點的 EXP 固定，這條航線應為 '+route.xp.toLocaleString()+'；請到返航結算紀錄核對">有 '+route.ignoredExp+' 筆結算紀錄和固定值不符（例如 '+Math.round(route.oddExp).toLocaleString()+'），未採用</span>':'')
   +'<span>'+fmtTime(route.time)+'</span><span>'+route.fuel+' 罐燃料</span><span>航程 '+route.range+'</span>'
   +(daily?'<span>最早可收／再派：'+esc(pickupLabel(route.time))+'</span><span>本趟收船週期 '+esc(fmtTime(pickupElapsed(route.time,true)))+'</span>':'')
   +compareText+'</div>'
   +(explorer
    ?'<div class="route-meta">已達 Rank '+target+'，本趟暫停 O → J 改去開圖；開完或不想開時，把「畢業船撥去開圖」調低即可回到 O → J。</div>'
     +(choice.frontier?frontierNote(route):choice.pinned?pinNote(route):'')
    :(choice.pinned?pinNote(route):'')+'<div class="route-meta">至 Rank '+target+' 尚需 '+remaining.toLocaleString()+' EXP；若一直跑這條約 '+runs+' 趟（升級與開圖後會改變）。</div>')
   +(opening&&!choice.frontier?'<div class="route-meta">本輪探索 '+esc(seaName(progress.step.map)+' '+progress.step.letter)+' 的前置點；'
     +(partners(ship.index).length?'與 '+esc(partners(ship.index).join('、'))+' 同時探索，提高本輪開圖機率；':'')+'成功開圖後請點地圖更新。</div>':'')
   +stepBar([{label:switching?'遊戲內換裝 '+current+' → '+key+'，再按「更新紀錄」':'配置符合（'+key+'）',done:!switching,current:switching},{label:'遊戲內派往這條航線',current:!switching},{label:'按「確認出航」開始計時'}])
   +'<div class="voyage-depart-actions"><span class="route-meta">預計實際航行 '+esc(fmtTime(route.time))+'；完成遊戲內出航後再按下按鈕。</span>'
   +'<button class="voyage-depart-button" type="button" data-depart-ship="'+ship.index+'">⚓ 確認出航</button></div>'
   +'</article>');
 }
 const count=usage=>Object.values(usage).reduce((a,b)=>a+(Number(b)||0),0);
 const compared=plans.reduce((n,p)=>n+p.routeOptions.length,0);
 const header='<div class="route-meta"><strong>依庫存配裝：</strong>部件庫存 '+count(total)+' 件；航行中／已畢業未拆的船占用 '+count(fixedUsage)
  +' 件；本輪派船使用 '+selected.size*4+' 件。'
  +' 返航船共比較 '+compared+' 種庫存可組出的配置，考慮剩餘 EXP、畢業瓶頸及必要開圖。</div>';
 const outNote=outExploring.length?'已有 '+outExploring.length+' 艘撥出的畢業船出港開圖，計入「畢業船撥去開圖」名額；':'';
 const progressNote=progress?.step
  ?'<p class="hint">下一張海圖目標：'+esc(seaName(progress.target.map)+' '+progress.target.letter)
   +'；優先探索 '+esc(progress.parent?seaName(progress.parent.map)+' '+progress.parent.letter:'尚未開出的前置點')
   +(urgentGate?'（關鍵點：'+(slotPoint&&progress.step.id!==progress.target.id?'第一次探索會開第 '+slotPoint+' 艘船位':'開出下一張海圖')+'，開圖船優先選早點收得到的路線）':'（一般前置點：開圖船照 EXP／收船週期選路線）')
   +'。'+outNote+(explorers.size?'本輪撥出 '+explorers.size+' 艘畢業船開圖'+(!holdLevelers&&explorers.size+outExploring.length+outOpening.length<2?'，練等船最多再補 1 艘':'')+'，其他船照常練等／跑 O → J。'
     :outExploring.length?'其他船照常練等／跑 O → J。'
     :holdLevelers?'練等優先：這張海圖要 Rank '+progress.target.rank+' 才能去，練到 Rank '+target+' 前用不到，練等船不去開；有船畢業後，用「畢業船撥去開圖」派船去開。':'最多兩艘合格船負責開圖，其他船優先練等。')
   +(explorerSlots>explorers.size?'（設定撥出 '+explorersWanted+' 艘，扣掉已出港的 '+outExploring.length+' 艘後還差 '+explorerSlots+' 艘，但目前只有 '+explorers.size+' 艘返航中的畢業船能跑到開圖前置點。）':'')+'</p>'
  :'<p class="hint">'+(progress?'下一張海圖前置已完成，返航的船會以練等／OJ 營運為目標分配。':remainingNote())+'</p>';
 // 指定航點的總覽：哪些已開、這輪由誰跑、沒排到的原因。
 function pinSummary(){
  if(!pinSettings.length&&!autoPins.length)return '';
  const covered=new Set(pinActive.filter(r=>[...selected.values()].some(c=>c.route.path.some(p=>p.id===r.via.id))).map(r=>r.target.id));
  const pinCount=[...selected.values()].filter(c=>c.pinned).length;
  const done=pinSettings.filter(pin=>pin.mode==='open'&&openIds.has(pin.id)).map(pin=>data.sectors.find(p=>p.id===pin.id)).filter(Boolean);
  const lost=pinSettings.filter(pin=>pin.mode==='visit'&&!openIds.has(pin.id)).map(pin=>data.sectors.find(p=>p.id===pin.id)).filter(Boolean);
  const missed=pinActive.filter(r=>!r.pin.auto&&!covered.has(r.target.id));
  const ready=registered.filter(x=>!x.voyaging&&(shipRank(x)<target||explorers.has(x.index)));
  const why=r=>{
   if(!pinSlots)return '已有 '+outPinned.length+' 艘在跑指定航點／練等關鍵點';
   if(!ready.some(x=>shipRank(x)>=r.via.rank))return '要經過的 '+seaName(r.via.map)+' '+r.via.letter+' 需要 Rank '+r.via.rank+'，返航中的練等船還不夠';
   if(pinCount>=pinSlots)return pinShipsWanted<2?'本輪指定船數已用完，可把「由幾艘船跑」調成 2 艘':'兩艘船都排給涵蓋較多指定點的航線';
   return '回航上限、航程或零件庫存內排不進去';
  };
  const parts=[],userActive=pinActive.filter(r=>!r.pin.auto);
  if(autoPins.length){
   const best=autoPins.reduce((a,r)=>r.gain>a.gain?r:a);
   const name=r=>seaName(r.target.map)+' '+r.target.letter,
    on=autoPins.filter(r=>covered.has(r.target.id)),off=autoPins.filter(r=>!covered.has(r.target.id));
   parts.push('練等關鍵點 '+autoPins.map(name).join('、')+'：Rank '+best.rank+' 的船若這些點都開了，最佳練等航線是 '
    +makeLabel(best.route)+'，EXP／收船週期約多 '+Math.round((best.gain-1)*100)+'%，所以自動安排去開。'
    +(on.length?'本輪有船經過 '+on.map(name).join('、')+' 的前置點。':'')
    +(off.length?off.map(name).join('、')+' 本輪'+(pinSlots?'排不進去（回航上限、航程或零件庫存不夠，或前置點 Rank 太高）':'已有船在路上')+'。':''));
  }
  if(userActive.length)parts.push('指定航點 '+userActive.map(r=>seaName(r.target.map)+' '+r.target.letter).join('、')
   +'：本輪'+(pinCount?'由 '+pinCount+' 艘船負責（設定 '+pinShipsWanted+' 艘'+(outPinned.length?'，另有 '+outPinned.length+' 艘已出港':'')+'）':'沒有船負責')+'。');
  if(missed.length)parts.push('沒排到：'+missed.map(r=>seaName(r.target.map)+' '+r.target.letter+'（'+why(r)+'）').join('；')+'。');
  if(done.length)parts.push(done.map(p=>seaName(p.map)+' '+p.letter).join('、')+' 已開啟，可從指定清單移除。');
  if(lost.length)parts.push(lost.map(p=>seaName(p.map)+' '+p.letter).join('、')+' 目前地圖上標為未開，暫不安排。');
  return '<p class="hint'+(missed.length?' calc-warning':'')+'">'+esc(parts.join(''))+'</p>';
 }
 function remainingNote(){
  const openIds=new Set(open.map(p=>p.id)),closed=data.sectors.filter(p=>!openIds.has(p.id)).length;
  const head='目前資料內的海圖入口都已開啟；之後新增海圖時，撥出的畢業船會自動改去開新海域。';
  if(!closed)return head+'所有航點也都開完了。';
  if(exploreMode==='next')return head+'還有 '+closed+' 個航點未開；想用撥出的畢業船慢慢開，可把「海圖開完後」改成開剩餘航點。';
  const reachable=[...frontier.values()].reduce((a,x)=>a+x.length,0);
  return head+'還有 '+closed+' 個航點未開，其中 '+reachable+' 個的前置點已開、這輪就能探索。'
   +outNote+(explorers.size?'本輪撥出 '+explorers.size+' 艘畢業船去開，'+({frontier:'只管開圖：優先選能開最多航點的航線，同樣多再挑收船週期短的',gil:'在經過前置點的航線中挑 Gil 估值／收船週期最高的',balanced:'在經過前置點的航線中挑 EXP／收船週期最高的'}[exploreMode])+'；其他船照常練等／跑 O → J。'
    :outExploring.length?'名額已滿，本輪其他船照常練等／跑 O → J。':'要開的話，把「畢業船撥去開圖」設為 1 艘以上。')
   +(explorerSlots>explorers.size&&explorers.size?'（設定撥出 '+explorersWanted+' 艘，扣掉已出港的 '+outExploring.length+' 艘後還差 '+explorerSlots+' 艘，但目前只有 '+explorers.size+' 艘返航中的畢業船能跑到前置點。）':'');
 }
 const warning=allocation.reason?'<p class="calc-warning">'+esc(allocation.reason)+'</p>':'';
 $('calc-result').innerHTML=header+progressNote+pinSummary()+warning+html.join('')
  +'<p class="hint">本輪建議消耗約 '+fuel+' 罐燃料（庫存 '+(Number(s.fuel)||0)+'）。'
  +(daily?'每天可收／派船窗口 '+fmtClock(windowSettings().start*60)+'～'+fmtClock(windowSettings().end*60)+'；考慮實際預計出航時間與下一次可收船時間。':'以 EXP／實際時間比較。')
  +' 智慧分配屬逐趟前瞻估算，不是保證全球最短畢業日；實際開圖 RNG、EXP 獎勵及未來航點變化仍會改變最佳選擇。</p>'
  +(registered.some(x=>shipRank(x)>maxRank())?'<p class="hint calc-warning">航線資料目前收錄到 Rank '+maxRank()+'；更高 Rank 使用現有海域預估。</p>':'');
 if(pendingItemDeparture){
  const pending=pendingItemDeparture,ship=ships[pending.shipIndex];
  if(!ship||!ship.registered||ship.voyaging){
   $('calc-result').insertAdjacentHTML('beforeend','<article class="route-card"><h3>指定物品航線</h3><p class="calc-warning">選取的潛水艇目前無法出航，請重新選擇候選。</p><button type="button" data-clear-item-route>清除選取</button></article>');
  }else{
   const currentBuild=installed(ship),routeText=makeLabel(pending.route.path);
   const switchControl=currentBuild===pending.key
    ?'<p class="route-meta">目前紀錄配置已符合，可直接確認出航。</p>'
    :'<div class="switch-advice"><strong>請先在遊戲內換裝：'+esc(currentBuild)+' → '+esc(pending.key)+'</strong><span>'+esc(changes(currentBuild,pending.key))+'</span><button type="button" data-sync-item-build>已在遊戲換裝，更新紀錄</button></div>';
   $('calc-result').insertAdjacentHTML('beforeend','<article class="route-card item-route-confirm" style="border:2px solid #36a6a0"><h3>指定物品航線已套用至出航確認</h3><div class="route-meta">'+esc(shipLabel(pending.shipIndex,ship))+' · '+esc(pending.itemLabel)+' · '+esc(routeText)+'</div><div class="route-meta">配置 '+esc(pending.key)+' · '+fmtTime(pending.route.time)+' · '+pending.route.fuel+' 罐燃料</div>'+switchControl+stepBar([{label:currentBuild===pending.key?'配置符合（'+pending.key+'）':'遊戲內換裝 '+currentBuild+' → '+pending.key+'，再按「更新紀錄」',done:currentBuild===pending.key,current:currentBuild!==pending.key},{label:'遊戲內派往這條航線',current:currentBuild===pending.key},{label:'按「確認出航」開始計時'}])+'<div class="voyage-depart-actions"><span class="route-meta">確認前請確定遊戲內已派往此航線。</span><button type="button" class="voyage-depart-button" data-depart-item-route>⚓ 確認出航</button><button type="button" data-clear-item-route>取消此選擇</button></div></article>');
   $('calc-result').querySelector('[data-sync-item-build]')?.addEventListener('click',async()=>{
    const ok=await dialogs().confirm({title:'更新配置紀錄',message:'請確認已在 FF14 遊戲內將「'+shipLabel(pending.shipIndex,ship)+'」換成 '+pending.key+'。確認後只更新本工具的配置紀錄。',ok:'已換裝，更新紀錄'});
    if(!ok)return;
    recordBuildChange(pending.shipIndex,pending.key);
    renderBuilds();calculate();
   });
   $('calc-result').querySelector('[data-depart-item-route]')?.addEventListener('click',async()=>{
    const current=state(),latest=current.ships?.[pending.shipIndex];
    if(!latest||!latest.registered||latest.voyaging){await dialogs().alert('潛艇狀態已變更，請重新計算。');calculate();return}
    if(installed(latest)!==pending.key){dialogs().alert('請先在遊戲內換裝並更新配置紀錄。');return}
    const duration=Math.round(Number(pending.route.time));
    if(!Number.isFinite(duration)||duration<=0){dialogs().alert('航程時間無效，請重新計算。');return}
    const ok=await dialogs().confirm({title:'確認出航',message:'已在 FF14 中將「'+shipLabel(pending.shipIndex,latest)+'」實際派往「'+routeText+'」嗎？\n確認後開始計時；燃料與物資會在返航結算時扣除。',
     details:[['航線',routeText],['配置',pending.key],['航行時間',fmtTime(pending.route.time)],['預計返航',fmtEta(Date.now()+duration*1000)],['燃料',pending.route.fuel+' 罐']],ok:'⚓ 確認出航'});
    if(!ok)return;
    const route=pending.route,key=pending.key,index=pending.shipIndex;
    pendingItemDeparture=null;recordDeparture(index,route,routeText,key);renderBuilds();calculate();
   });
  }
  $('calc-result').querySelectorAll('[data-clear-item-route]').forEach(btn=>btn.onclick=()=>{pendingItemDeparture=null;calculate()});
 }
 $('calc-result').querySelectorAll('[data-depart-ship]').forEach(btn=>btn.onclick=()=>{
  // 畢業船沒有練等航線，出航用 O → J 的推薦配置。
  const i=Number(btn.dataset.departShip),oj=ojPicks.get(i)?.best,current=state(),ship=current.ships?.[i],
   choice=selected.get(i)||(oj&&{key:oj.key,route:{path:oj.path,time:oj.time,fuel:oj.fuel}});
  if(!ship||!ship.registered||ship.voyaging||!choice){dialogs().alert('船隻狀態已變更，請重新計算航線。').then(calculate);return;}
  if(installed(ship)!==choice.key){dialogs().alert('請先在遊戲中完成換裝，並點選「已在遊戲換裝，更新紀錄」。');return;}
  const duration=Math.round(Number(choice.route.time));
  if(!Number.isFinite(duration)||duration<=0){dialogs().alert('航程時間無效，請重新計算。');return;}
  const routeText=makeLabel(choice.route.path),label=shipLabel(i,ship);
  dialogs().confirm({title:'確認出航',message:'已在 FF14 中將「'+label+'」實際派往「'+routeText+'」嗎？\n確認後開始計時；燃料與物資會在返航結算時扣除。',
   details:[['航線',routeText],['配置',choice.key],['航行時間',fmtTime(choice.route.time)],['預計返航',fmtEta(Date.now()+duration*1000)],['燃料',choice.route.fuel+' 罐']],ok:'⚓ 確認出航'}).then(ok=>{
   if(!ok)return;
   recordDeparture(i,choice.route,routeText,choice.key,choice.pinned?'pin':explorers.has(i)?'explore':choice.opening?'open':undefined,choice.pinned&&choice.route.targets.every(r=>r.pin.auto));
   renderBuilds();calculate();
  });
 });
 $('calc-result').querySelectorAll('[data-apply-build]').forEach(btn=>btn.onclick=()=>{
  const i=Number(btn.dataset.applyBuild),next=btn.dataset.newBuild;
  if(!isBuild(next)||state().ships[i].voyaging)return;
  recordBuildChange(i,next);renderBuilds();calculate();
 });
}
const defaultPlannerSettings={
 maxHours:72,targetRank:85,dailyPickup:true,pickupStart:'19:00',
 pickupEnd:'22:00',departureTime:'19:00',manualDeparture:false,explorers:0,exploreMode:'next',levelingFirst:true
};
function validClock(value,fallback){
 return typeof value==='string'&&/^([01]\d|2[0-3]):[0-5]\d$/.test(value)?value:fallback;
}
function plannerControls(settings){
 const s={...defaultPlannerSettings,...(settings||{})};
 // 舊版 48h 是預設限制；首次開放長航線後升到 72h。使用者日後可自行改回 48h。
 if(settings&&Number(settings.maxHours)===48&&settings.expandedLongRoutes!==true)s.maxHours=72;
 $('calc-hours').value=[24,36,48,50,52,72].includes(Number(s.maxHours))?String(s.maxHours):'72';
 $('calc-target-rank').value=Number.isInteger(Number(s.targetRank))&&Number(s.targetRank)>=2&&Number(s.targetRank)<=maxRank()?String(s.targetRank):'85';
 $('calc-explorers').value=[0,1,2,3,4].includes(Number(s.explorers))?String(Number(s.explorers)):'0';
 $('calc-explore-mode').value=['next','balanced','gil','frontier'].includes(s.exploreMode)?s.exploreMode:'next';
 $('calc-leveling-first').checked=s.levelingFirst!==false;
 $('daily-pickup').checked=s.dailyPickup!==false;
 $('pickup-start').value=validClock(s.pickupStart,'19:00');
 $('pickup-end').value=validClock(s.pickupEnd,'22:00');
 $('calc-departure-time').value=validClock(s.departureTime,'19:00');
 // 手動指定的出發時間只在指定當天有效；隔天打開頁面改回自動取現在時刻（舊資料沒有日期時照舊沿用）。
 return s.manualDeparture===true&&(!s.manualDepartureDay||s.manualDepartureDay===localDay());
}
function localDay(){const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function savePlannerSettings(manualDeparture){
 const snapshot={
  maxHours:Number($('calc-hours').value),targetRank:Number($('calc-target-rank').value),explorers:Number($('calc-explorers').value)||0,exploreMode:$('calc-explore-mode').value,levelingFirst:!!$('calc-leveling-first').checked,
  dailyPickup:!!$('daily-pickup').checked,pickupStart:$('pickup-start').value,
  pickupEnd:$('pickup-end').value,departureTime:$('calc-departure-time').value,
  manualDeparture:!!manualDeparture,manualDepartureDay:manualDeparture?(state().plannerSettings?.manualDepartureDay||localDay()):null,expandedLongRoutes:true
 };
 persist(s=>{s.plannerSettings={...(s.plannerSettings||{}),...snapshot}});
}
async function init(){
 try{
  // 收益資料只用於畢業船的 O → J 配置建議，載入失敗不影響其他計算。
  const [res,lootRes,yieldRes]=await Promise.all([fetch('submarine-route-data.json?v=20261022-seas2'),fetch('submarine-loot-data.json?v=20261022-seas'),
   fetch('submarine-yield-data.json?v=20261029').catch(()=>null)]);if(!res.ok)throw new Error('route data '+res.status);if(!lootRes.ok)throw new Error('loot data '+lootRes.status);
  data=await res.json();lootData=await lootRes.json();
  yieldData=yieldRes?.ok?await yieldRes.json().catch(()=>null):null;
  // 讓行情查詢也涵蓋掉落表的物品，「兼顧 Gil」才有材料價格可用。
  window.SubmarineLootItemIds=Object.fromEntries(lootData.map(x=>[x.localName||x.name,x.itemId]));
  renderBuilds();renderSectors();renderItemPlanner();
  let manuallySelectedDeparture=plannerControls(state().plannerSettings);
  // 記錄已啟用長航線，避免之後手動切回 48h 又被升級。
  if(state().plannerSettings?.expandedLongRoutes!==true)savePlannerSettings(manuallySelectedDeparture);
  function refreshDepartureClock(){
   if(manuallySelectedDeparture)return;
   // 「確認出航」記錄的是按下當下的時間，所以自動模式一律取現在時刻（窗口外也一樣）。
   const now=new Date();
   $('calc-departure-time').value=String(now.getHours()).padStart(2,'0')+':'+String(now.getMinutes()).padStart(2,'0');
  }
  function updatePlanner(){savePlannerSettings(manuallySelectedDeparture);calculate()}
  $('calc-routes').onclick=()=>{refreshDepartureClock();updatePlanner();
   // 手機上按鈕和建議之間隔著四艘船的配置（約一千多 px），算完直接帶到建議；結果已在畫面內就不動。
   const out=$('calc-result');if(out&&out.getBoundingClientRect().top>window.innerHeight)
    out.scrollIntoView({behavior:window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'})};
  $('pin-add').onclick=addPin;
  $('pin-ships').onchange=()=>{persist(st=>{st.plannerSettings={...(st.plannerSettings||{}),pinShips:Number($('pin-ships').value)===2?2:1}});calculate()};
  ['calc-hours','calc-target-rank','calc-explorers','calc-explore-mode','calc-leveling-first','daily-pickup','pickup-start','pickup-end'].forEach(id=>{
   const ctrl=$(id);if(ctrl)ctrl.onchange=updatePlanner;
  });
  $('calc-departure-time').onchange=()=>{manuallySelectedDeparture=true;persist(st=>{st.plannerSettings={...(st.plannerSettings||{}),manualDepartureDay:localDay()}});updatePlanner()};
  // 匯出前把目前表單值一併寫回 JSON；匯入完整備份後再套用時間與偏好。
  window.addEventListener('submarine-export-requested',()=>savePlannerSettings(manuallySelectedDeparture));
  window.addEventListener('submarine-data-imported',()=>{
   manuallySelectedDeparture=plannerControls(state().plannerSettings);
   renderBuilds();renderSectors();renderItemPlanner();calculate();
  });
  refreshDepartureClock();
  // 其他分頁寫入時，保留本頁正在輸入、尚未觸發 change 的計算器設定。
  const plannerIds=['calc-hours','calc-target-rank','calc-explorers','calc-explore-mode','calc-leveling-first','daily-pickup','pickup-start','pickup-end','calc-departure-time'];
  const plannerDrafts=new Set();
  for(const id of plannerIds){
   $(id)?.addEventListener('input',()=>plannerDrafts.add(id));
   $(id)?.addEventListener('change',()=>plannerDrafts.delete(id),true);
  }
  window.addEventListener('storage',e=>{
   if(e.key!==KEY&&e.key!==null)return;
   const drafts=[...plannerDrafts].map(id=>[id,$(id).type==='checkbox'?$(id).checked:$(id).value]);
   manuallySelectedDeparture=plannerControls(state().plannerSettings);
   refreshDepartureClock();
   for(const [id,value] of drafts){if($(id).type==='checkbox')$(id).checked=value;else $(id).value=value}
   renderBuilds();renderSectors();calculate();
  });
  window.addEventListener('submarine-state-updated',()=>{renderBuilds();renderSectors();calculate()});
  // 查到新行情後，「兼顧 Gil」的估值跟著更新。
  window.addEventListener('submarine-prices-updated',()=>{if($('calc-explore-mode')?.value==='gil')calculate()});
  calculate();
 }catch(e){$('calc-result').textContent='海域資料載入失敗：'+e.message}
}
init();
})();