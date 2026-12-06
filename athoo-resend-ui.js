/* Athoo verification resend UX — UI-only state; server enforces limits. */
(()=>{'use strict';
 const COOLDOWN=900,DAY=86400;
 const key=(email,role)=>'athoo-resend-v1:'+role+':'+email.trim().toLowerCase();
 const safeRead=k=>{try{return JSON.parse(localStorage.getItem(k)||'null')}catch{return null}};
 const save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
 const fmt=n=>{n=Math.max(0,Math.ceil(n));const h=Math.floor(n/3600),m=Math.floor(n%3600/60),s=n%60;return h?`${String(h).padStart(2,'0')}h ${String(m).padStart(2,'0')}m ${String(s).padStart(2,'0')}s`:`${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`};
 function attach(button,feedback,email,role,options={}){
  if(!button||!feedback)return;
  const k=key(email,role),now=Date.now();let state=safeRead(k)||{};
  if(options.initialSent && (!state.initialSeen || now-state.initialSeen>DAY)){
   state={...state,initialSeen:now,until:Math.max(state.until||0,now+COOLDOWN)};save(k,state);
  }
  const original=button.dataset.originalLabel||button.textContent.trim();button.dataset.originalLabel=original;
  let note=button.parentNode.querySelector('.athoo-resend-policy');
  if(!note){note=document.createElement('p');note.className='athoo-resend-policy';note.setAttribute('role','status');note.setAttribute('aria-live','off');button.insertAdjacentElement('afterend',note)}
  if(button._athooInterval)clearInterval(button._athooInterval);
  let busy=false;
  const paint=()=>{
   const seconds=Math.max(0,Math.ceil(((state.until||0)-Date.now())/1000));
   button.disabled=busy||seconds>0;
   button.textContent=busy?'Requesting new link…':seconds?`Resend available in ${fmt(seconds)}`:original;
   const remaining=Number.isInteger(state.remaining)&&!(state.remaining===0&&seconds===0)?state.remaining:null;
   note.textContent=seconds&&remaining===0?`24-hour resend limit reached. Try again in ${fmt(seconds)}.`:`Maximum 4 resend requests per rolling 24 hours, at least 15 minutes apart.${remaining!==null?' Remaining requests: '+remaining+'.':''}`;
  };
  const refresh=()=>{state=safeRead(k)||state;paint()};
  button._athooInterval=setInterval(refresh,1000);paint();
  button.onclick=async()=>{
   if(busy||Date.now()<(state.until||0))return;
   busy=true;paint();feedback.textContent='';
   try{
    const response=await fetch('/api/resend.php',{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},credentials:'same-origin',body:JSON.stringify({email,role})});
    const data=await response.json();if(!response.ok||!data.ok)throw new Error(data.message||'Please try again later.');
    const delay=Math.max(0,Number(data.retry_after_seconds)||0);
    state={...state,until:Date.now()+delay*1000,remaining:Number.isInteger(data.daily_remaining)?data.daily_remaining:state.remaining};save(k,state);
    feedback.textContent=data.message||'If your registration is eligible, please check your Inbox and Spam.';
   }catch(err){feedback.textContent=err.message||'Network issue. Please try again.'}
   finally{busy=false;paint()}
  };
  return {destroy(){clearInterval(button._athooInterval)},refresh};
 }
 window.AthooResendUI={attach};
})();
