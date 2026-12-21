/* Return settlement EXP helper.
   Shows the chosen ship's current Rank/EXP, takes 基礎經驗值 + 額外經驗值 the way the in-game
   voyage report shows them, sums them into the hidden 本趟合計 EXP, and works out the Rank/EXP
   after return, carrying over level-ups. 基礎經驗值 is prefilled from the route estimate.
   Rank/EXP after return and the prefilled EXP stay editable. */
(function(){
'use strict';
const KEY='ff14_submarine_planner_v1';
const $=id=>document.getElementById(id);
const fmt=n=>Number(n||0).toLocaleString();
let rankXp=null,maxRank=145,baseXp={},projected=null,autoBase=null,lastEst;
function ship(){
 try{
  const raw=JSON.parse(FF14Data.readRaw(KEY)||'null')||{};
  const s=raw.ships?.[Number($('settle-ship').value)-1]||{};
  return {rank:Math.max(1,Number(s.rank)||1),exp:Math.max(0,Number(s.exp)||0)};
 }catch(e){return {rank:1,exp:0}}
}
function progressText(rank,exp){
 const need=rankXp?.[rank];
 if(!need||rank>=maxRank)return 'Rank '+rank+' · '+fmt(exp)+' EXP';
 return 'Rank '+rank+' · '+fmt(exp)+' / '+fmt(need)+' EXP（還差 '+fmt(Math.max(0,need-exp))+'）';
}
function after(rank,exp,gain){
 let r=rank,e=exp+gain;
 while(rankXp?.[r]&&r<maxRank&&e>=rankXp[r]){e-=rankXp[r];r++}
 return {rank:r,exp:e};
}
function routeEstimate(){
 const raw=$('settle-route').value,map=$('loot-map').value;
 if(!raw)return null;
 const xs=raw.slice(raw.indexOf(' ')+1).split(' → ').filter(Boolean).map(letter=>baseXp[map]?.[letter]);
 return xs.length&&xs.every(Number.isFinite)?xs.reduce((a,b)=>a+b,0):null;
}
const val=id=>{const v=$(id).value.trim();return v===''?null:Math.max(0,Math.floor(Number(v)||0))};
// 航線預估一變（換航線／海圖）就把它預填進基礎經驗值；使用者自己改過的數字不會被蓋掉，清空也不會被補回。
function prefillBase(est){
 if(est===lastEst)return;
 lastEst=est;
 const field=$('settle-base'),cur=field.value.trim();
 if(cur!==''&&cur!==String(autoBase))return;
 field.value=est?String(est):'';autoBase=est||null;
}
function sumPoints(){
 const est=routeEstimate();
 prefillBase(est);
 const base=val('settle-base'),bonus=val('settle-bonus');
 $('settle-base').placeholder=est?'航線預估 '+fmt(est):'照航行報告填';
 // 和航線資料差超過 5% 多半是打錯，當場提醒（排名那邊也用同一個門檻）。
 $('settle-base-info').textContent=est&&base!==null&&Math.abs(base/est-1)>0.05?'和航線預估 '+fmt(est)+' 差很多，請再確認一次。':'';
 const filled=base!==null||bonus!==null,total=(base||0)+(bonus||0);
 $('settle-exp-total').textContent=filled?'合計 '+fmt(total)+' EXP':'';
 $('settle-gain').value=filled?String(total):'';
 project();
}
function project(){
 const cur=ship(),raw=$('settle-gain').value.trim(),note=$('settle-after');
 $('settle-ship-progress').textContent='目前 '+progressText(cur.rank,cur.exp);
 const gain=Number(raw);
 if(!raw||!Number.isSafeInteger(gain)||gain<0){
  // Put back the current progress if the fields still hold an earlier projection.
  if(projected&&$('settle-rank').value===String(projected.rank)&&$('settle-exp').value===String(projected.exp)){
   $('settle-rank').value=String(cur.rank);$('settle-exp').value=String(cur.exp);
  }
  projected=null;note.textContent='';return;
 }
 const next=after(cur.rank,cur.exp,gain);projected=next;
 $('settle-rank').value=String(next.rank);$('settle-exp').value=String(next.exp);
 const ups=next.rank-cur.rank;
 note.textContent='返航後 '+progressText(next.rank,next.exp)+(ups?'，升 '+ups+' 級':'')+'。若與遊戲不同可直接修改。';
}
function reset(){
 projected=null;autoBase=null;lastEst=undefined;
 queueMicrotask(sumPoints);
}
function init(){
 const later=fn=>()=>queueMicrotask(fn);
 $('loot-route-input').addEventListener('input',later(sumPoints));
 $('loot-route-input').addEventListener('change',later(sumPoints));
 $('loot-map').addEventListener('change',later(sumPoints));
 $('settle-base').addEventListener('input',sumPoints);
 $('settle-bonus').addEventListener('input',sumPoints);
 $('settle-ship').addEventListener('change',later(sumPoints));
 for(const name of ['submarine-settlement-saved','submarine-settlement-reset','submarine-data-imported'])window.addEventListener(name,reset);
 // Other changes (another tab, the fleet dialog) only refresh the shown progress; typed EXP stays.
 window.addEventListener('submarine-state-updated',later(()=>$('settle-ship-progress').textContent='目前 '+progressText(ship().rank,ship().exp)));
 project();
 fetch('submarine-route-data.json?v=20261022-seas2').then(r=>r.ok?r.json():null).then(data=>{
  if(!data)return;
  rankXp={};for(const r of data.ranks||[])rankXp[r.rank]=Number(r.xp)||0;
  maxRank=Math.max(1,...(data.ranks||[]).map(r=>Number(r.rank)||1));
  for(const p of data.sectors||[])(baseXp[String(p.map)]??={})[String(p.letter).toUpperCase()]=Number(p.xp);
  sumPoints();
 }).catch(()=>{});
}
init();
})();
