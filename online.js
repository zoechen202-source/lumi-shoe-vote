/* LUMI cloud voting adapter: no family passcode is embedded in this public file. */
(() => {
'use strict';
const ENDPOINT='https://script.google.com/macros/s/AKfycbx95idEmBYLOhTGSYkmlAXfib9iXk-5BV6ef8EZdUsiZSNXwWPKfuQNPNXzd1Q3LCiQ/exec';
const name=document.getElementById('voterName');
const status=document.getElementById('voterStatus');
const group=name.parentElement;
const label=document.createElement('label');
label.htmlFor='familyCode';label.textContent='投票驗證碼：';label.className='text-sm font-semibold text-[#3B322C]';
const code=document.createElement('input');code.id='familyCode';code.type='password';code.autocomplete='off';code.placeholder='請輸入投票驗證碼';code.maxLength=30;code.className=name.className;
group.insertBefore(label,status);group.insertBefore(code,status);
const inviteCode=new URLSearchParams(location.hash.slice(1)).get('invite')||'';
const inviteMode=inviteCode.length>0&&inviteCode.length<=30;
if(inviteMode){
 code.value=inviteCode;
 label.hidden=true;label.style.display='none';
 code.hidden=true;code.style.display='none';
}

name.maxLength=40;name.placeholder='請輸入自己的暱稱';
const summary=document.getElementById('votersSummary');
const submit=document.querySelector('button[onclick*="lumiSendVote"]');
document.querySelectorAll('[onclick="openAdminModal()"]').forEach(el=>el.remove());
const aside=document.querySelector('main aside');
const list=document.getElementById('leaderboardList');
const badge=document.getElementById('totalVotesBadge');
const receipt=document.createElement('p');
receipt.id='cloudReceipt'; receipt.setAttribute('role','status'); receipt.setAttribute('aria-live','polite');
receipt.className='px-4 py-2 text-sm font-semibold text-[#B84A27]';
receipt.textContent='尚未送出本次投票';
const refresh=document.createElement('button');
refresh.type='button';refresh.textContent='更新即時排行榜';refresh.className='mx-4 my-2 px-3 py-2 text-sm font-semibold rounded-xl border border-[#EAE2D6] bg-white';
const rankStatus=document.createElement('p');
rankStatus.className='px-4 py-2 text-xs text-[#786D64]';rankStatus.setAttribute('aria-live','polite');
list.after(refresh,rankStatus,receipt);
const mobile=document.createElement('button');
mobile.type='button';mobile.textContent='查看即時排行榜 ↓';mobile.className='lg:hidden px-3 py-2 text-sm rounded-xl border border-[#EAE2D6] bg-white';
mobile.addEventListener('click',()=>aside.scrollIntoView({behavior:'smooth',block:'start'}));group.append(mobile);
let cloudStats=null, validCode='', busy=false, refreshing=false;
const originalRender=renderProducts;
computeStats=function(){
 const counts=Object.create(null),votersByProduct=Object.create(null);
 PRODUCTS.forEach(p=>{counts[p.id]=Number(cloudStats?.counts?.[p.id]||0);votersByProduct[p.id]=[];});
 const ranked=PRODUCTS.map(p=>({...p,votes:counts[p.id],voters:[]})).filter(p=>p.votes>0).sort((a,b)=>b.votes-a.votes||String(a.code).localeCompare(String(b.code)));
 return {counts,votersByProduct,ranked};
};
renderProducts=function(){
 originalRender();
 if(!cloudStats)document.querySelectorAll('#productGrid div').forEach(el=>{
  if(el.children.length===0 && /^目前\s+\d+\s+票$/.test(el.textContent.trim()))el.textContent='票數待載入';
 });
};
renderLeaderboard=function(){
 list.replaceChildren();
 if(!cloudStats){
  summary.textContent=inviteMode?'正在載入全體即時排行…':'輸入投票驗證碼，即可查看全體即時排行';
  if(badge)badge.textContent='待載入';
  const hint=document.createElement('div');hint.className='p-4 text-sm text-[#786D64]';hint.textContent=inviteMode?'正在載入票數，您可以先勾選喜歡的鞋款。':'輸入投票驗證碼後按「更新即時排行榜」，即可查看全體票數。';list.append(hint);return;
 }
 summary.textContent='目前已有 '+cloudStats.voters+' 位參與者完成投票';
 if(badge)badge.textContent='共 '+cloudStats.total+' 票';
 const ranked=computeStats().ranked;
 const cutoff=ranked[14]?.votes;
 const shown=cutoff?ranked.filter(p=>p.votes>=cutoff):ranked;
 if(!shown.length){const empty=document.createElement('p');empty.className='p-4 text-sm';empty.textContent='目前尚無投票';list.append(empty);}
 shown.forEach(p=>{
  const rank=ranked.findIndex(q=>q.votes===p.votes)+1;
  const row=document.createElement('div');row.className='flex items-center gap-3 px-4 py-3 border-b border-[#F0ECE6]';
  const num=document.createElement('span');num.className='w-5 shrink-0 font-bold '+(rank<=3?'text-[#E86A42]':'text-[#786D64]');num.textContent=rank;
  const img=document.createElement('img');img.className='w-12 h-12 object-contain rounded-lg bg-[#FAF7F2]';img.alt=p.code;
  const image=p.image||p.img||p.photo||p.imageUrl;
  if(typeof image==='string')img.src=image;
  img.addEventListener('click',()=>{if(typeof openLightbox==='function')openLightbox(p.id);});
  const details=document.createElement('div');details.className='flex-1 min-w-0';
  const title=document.createElement('div');title.className='font-bold text-sm';title.textContent=p.code;
  const category=document.createElement('div');category.className='text-xs text-[#786D64] truncate';category.textContent=p.category||'';
  details.append(title,category);
  const votes=document.createElement('span');votes.className='shrink-0 text-sm font-bold';votes.textContent=p.votes+' 票';
  row.append(num,img,details,votes);list.append(row);
 });
};
function applyStats(stats,passcode){
 if(!stats||!stats.counts||typeof stats.voters!=='number'||typeof stats.total!=='number'||code.value.trim()!==passcode)return false;
 cloudStats=stats;validCode=passcode;renderProducts();renderLeaderboard();
 rankStatus.textContent='已更新 '+new Date().toLocaleTimeString('zh-TW')+'｜同票並列，含第15名同票款';return true;
}
renderProducts();renderLeaderboard();
status.textContent='同一位參與者請使用固定暱稱；可重新投票更新結果';
name.addEventListener('input',()=>{status.textContent='同一位參與者請使用固定暱稱；可重新投票更新結果';receipt.textContent='請確認選擇後送出投票';});
function checkTicket(ticket) {
 return new Promise(resolve=>{
   const callback='lumiReceipt_'+crypto.randomUUID().replace(/-/g,'');
   const script=document.createElement('script');
   let timer;
   const clean=result=>{clearTimeout(timer);delete window[callback];script.remove();resolve(result);};
   window[callback]=data=>clean(data||{status:'pending'});
   script.onerror=()=>clean({status:'pending'});
   script.src=ENDPOINT+'?ticket='+encodeURIComponent(ticket)+'&callback='+callback;
   timer=setTimeout(()=>clean({status:'pending'}),8500);document.head.appendChild(script);
 });
}
async function send(payload){
 const ticket=crypto.randomUUID();
 fetch(ENDPOINT,{method:'POST',mode:'no-cors',credentials:'omit',headers:{'Content-Type':'text/plain;charset=UTF-8'},body:JSON.stringify({...payload,ticket}),keepalive:true}).catch(()=>{});
 let result={status:'pending'};
 for(let i=0;i<6&&result.status==='pending';i++){
  await new Promise(r=>setTimeout(r,1800));result=await checkTicket(ticket);
 }
 return result;
}
async function readStats(){
 if(refreshing||busy)return;
 const passcode=code.value.trim();
 if(!passcode){rankStatus.textContent='請先輸入投票驗證碼';code.focus();return;}
 refreshing=true;refresh.disabled=true;rankStatus.textContent='正在查詢全體票數…';
 try{
  const result=await send({action:'stats',passcode});
  if(code.value.trim()!==passcode||busy)return;
  if(result.status==='saved'&&applyStats(result.stats,passcode))return;
  rankStatus.textContent=result.status==='denied'?'投票驗證碼不正確，請重新輸入。':'暫時無法更新排行榜，請稍後重試。';
 }catch(e){rankStatus.textContent='網路異常，請稍後重試。';}
 finally{refreshing=false;refresh.disabled=false;}
}
refresh.addEventListener('click',readStats);
code.addEventListener('change',()=>{if(code.value.trim())readStats();});
code.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();readStats();}});
code.addEventListener('input',()=>{if(cloudStats&&code.value.trim()!==validCode){cloudStats=null;validCode='';rankStatus.textContent='';renderProducts();renderLeaderboard();}});
setInterval(()=>{if(validCode&&code.value.trim()===validCode&&!document.hidden)readStats();},60000);
window.lumiSendVote=async function(){
 if(busy)return;
 const raw=name.value.trim().normalize('NFKC');
 if(!raw||raw.length>40||/[<>\x00-\x1f]/.test(raw)){showToast('請輸入有效的暱稱');name.focus();return;}
 if(!code.value.trim()){showToast('請先輸入投票驗證碼');code.focus();return;}
 const choices=PRODUCTS.filter(p=>selectedIds.has(p.id)).map(p=>({id:String(p.id),code:String(p.code),name:p.name||'',category:p.category||''}));
 if(!choices.length){showToast('請至少勾選一款鞋子');return;}
 busy=true;submit.disabled=true;submit.textContent='正在送出…';summary.textContent='正在等待雲端收票確認';receipt.textContent='正在傳送，請先不要關閉網頁…';
 const passcode=code.value.trim();
 try{
   const response=await send({passcode,name:raw,choices});
   const result=response.status;
   if(result==='saved'){
     votesData[raw.toLowerCase()]={displayName:raw,choices:choices.map(c=>c.id),updatedAt:new Date().toLocaleString('zh-TW')};
     try{saveVotes();}catch(e){}
     if(!applyStats(response.stats,passcode)){summary.textContent='✓ 雲端已確認收票';rankStatus.textContent='請按「更新即時排行榜」重新查詢。';}
     receipt.textContent='✓ '+raw+' 的 '+choices.length+' 款選擇已成功儲存到雲端！';
     status.textContent='已成功收票；如需修改，可用相同暱稱再次送出';
     showToast('✓ 雲端已成功收票');
   } else {
     const msg=result==='denied'?'投票驗證碼不正確，請重新輸入。':result==='invalid'?'資料格式不正確，請檢查暱稱與選擇。':result==='error'?'雲端儲存暫時失敗，請稍後重試。':'尚未收到雲端確認。請稍後使用相同暱稱重新送出，不會重複計票。';
     receipt.textContent=msg;summary.textContent='尚未確認收票';showToast(msg);
   }
 }catch(err){receipt.textContent='網路異常，尚未確認收票。請以相同暱稱重試。';summary.textContent='尚未確認收票';}
 finally{busy=false;submit.disabled=false;submit.textContent='送出我的投票 ✓';}
};
if(inviteMode)readStats();
})();
