/* LUMI cloud voting adapter: no family passcode is embedded in this public file. */
(() => {
'use strict';
const ENDPOINT='https://script.google.com/macros/s/AKfycbx95idEmBYLOhTGSYkmlAXfib9iXk-5BV6ef8EZdUsiZSNXwWPKfuQNPNXzd1Q3LCiQ/exec';
const name=document.getElementById('voterName');
const status=document.getElementById('voterStatus');
const group=name.parentElement;
const label=document.createElement('label');
label.htmlFor='familyCode';label.textContent='家人投票碼：';label.className='text-sm font-semibold text-[#3B322C]';
const code=document.createElement('input');code.id='familyCode';code.type='password';code.autocomplete='off';code.placeholder='請輸入家人投票碼';code.maxLength=30;code.className=name.className;
group.insertBefore(label,status);group.insertBefore(code,status);
name.maxLength=40;name.placeholder='請輸入自己的暱稱';
const summary=document.getElementById('votersSummary');
const submit=document.querySelector('button[onclick*="lumiSendVote"]');
document.querySelectorAll('[onclick="openAdminModal()"]').forEach(el=>el.remove());
const aside=document.querySelector('main aside');aside.innerHTML='<div class="bg-white rounded-2xl p-4 border border-[#EAE2D6]"><h2 class="font-bold text-sm text-[#2D2622]">雲端投票說明</h2><p class="mt-2 text-sm text-[#786D64]">請勾選喜歡的鞋款，輸入暱稱及家人投票碼後送出。收到雲端確認才算完成；同一暱稱再次送出會更新原投票。全體排行榜由管理員在私人收票表查看。</p><p id="cloudReceipt" role="status" aria-live="polite" class="mt-3 font-semibold text-sm text-[#B84A27]">尚未送出本次投票</p></div>';
const receipt=document.getElementById('cloudReceipt');
const originalRender=renderProducts;
renderProducts=function(){originalRender();document.querySelectorAll('#productGrid div').forEach(el=>{if(el.children.length===0 && /^目前\s+\d+\s+票$/.test(el.textContent.trim()))el.hidden=true;});};
renderLeaderboard=function(){summary.textContent='雲端收票｜完成後會顯示確認訊息';};
renderProducts();renderLeaderboard();
status.textContent='同一位家人請使用固定暱稱；可重新投票更新結果';
name.addEventListener('input',()=>{status.textContent='同一位家人請使用固定暱稱；可重新投票更新結果';receipt.textContent='請確認選擇後送出投票';});
function checkTicket(ticket) {
 return new Promise(resolve=>{
   const callback='lumiReceipt_'+crypto.randomUUID().replace(/-/g,'');
   const script=document.createElement('script');
   let timer;
   const clean=result=>{clearTimeout(timer);delete window[callback];script.remove();resolve(result);};
   window[callback]=data=>clean(data.status||'pending');
   script.onerror=()=>clean('pending');
   script.src=ENDPOINT+'?ticket='+encodeURIComponent(ticket)+'&callback='+callback;
   timer=setTimeout(()=>clean('pending'),8500);document.head.appendChild(script);
 });
}
let busy=false;
window.lumiSendVote=async function(){
 if(busy)return;
 const raw=name.value.trim().normalize('NFKC');
 if(!raw||raw.length>40||/[<>\x00-\x1f]/.test(raw)){showToast('請輸入有效的暱稱');name.focus();return;}
 if(!code.value.trim()){showToast('請先輸入家人投票碼');code.focus();return;}
 const choices=PRODUCTS.filter(p=>selectedIds.has(p.id)).map(p=>({id:String(p.id),code:String(p.code),name:p.name||'',category:p.category||''}));
 if(!choices.length){showToast('請至少勾選一款鞋子');return;}
 busy=true;submit.disabled=true;submit.textContent='正在送出…';summary.textContent='正在等待雲端收票確認';receipt.textContent='正在傳送，請先不要關閉網頁…';
 const ticket=crypto.randomUUID();
 try{
   const payload=JSON.stringify({ticket,passcode:code.value.trim(),name:raw,choices});
   fetch(ENDPOINT,{method:'POST',mode:'no-cors',credentials:'omit',headers:{'Content-Type':'text/plain;charset=UTF-8'},body:payload,keepalive:true}).catch(()=>{});
   let result='pending';
   for(let i=0;i<6 && result==='pending';i++){
     await new Promise(r=>setTimeout(r,1800));
     result=await checkTicket(ticket);
   }
   if(result==='saved'){
     votesData[raw.toLowerCase()]={displayName:raw,choices:choices.map(c=>c.id),updatedAt:new Date().toLocaleString('zh-TW')};
     try{saveVotes();}catch(e){}
     summary.textContent='✓ 雲端已確認收票';
     receipt.textContent='✓ '+raw+' 的 '+choices.length+' 款選擇已成功儲存到雲端！';
     status.textContent='已成功收票；如需修改，可用相同暱稱再次送出';
     showToast('✓ 雲端已成功收票');
   } else {
     const msg=result==='denied'?'投票碼不正確，請重新輸入。':result==='invalid'?'資料格式不正確，請檢查暱稱與選擇。':result==='error'?'雲端儲存暫時失敗，請稍後重試。':'尚未收到雲端確認。請稍後使用相同暱稱重新送出，不會重複計票。';
     receipt.textContent=msg;summary.textContent='尚未確認收票';showToast(msg);
   }
 }catch(err){receipt.textContent='網路異常，尚未確認收票。請以相同暱稱重試。';summary.textContent='尚未確認收票';}
 finally{busy=false;submit.disabled=false;submit.textContent='送出我的投票 ✓';}
};
})();
