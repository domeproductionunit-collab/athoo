(()=>{'use strict';
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const galleries=[...document.querySelectorAll('.v9-gallery-section')];
if(!galleries.length)return;
const observer=('IntersectionObserver'in window&&!reduce)?new IntersectionObserver(entries=>{for(const e of entries){if(e.isIntersecting){e.target.classList.add('v29-in');observer.unobserve(e.target)}}},{rootMargin:'0px 0px -35px 0px',threshold:.06}):null;
for(const section of galleries){
  const caption=section.querySelector('.v9-current-caption');
  const title=section.querySelector('[data-v9-title]');
  const description=section.querySelector('[data-v9-description]');
  const controls=section.querySelector('.v9-phone-controls');
  if(!title||!description||!controls)continue;
  // Text is sourced from existing gallery state; never invent numerical claims.
  const note=document.createElement('div');note.className='v29-stage-note';note.setAttribute('aria-live','polite');
  const inner=document.createElement('span');note.append(inner);controls.insertAdjacentElement('afterend',note);
  let raf=0,last='';
  function refresh(){cancelAnimationFrame(raf);raf=requestAnimationFrame(()=>{
    const name=title.textContent.trim();const summary=description.textContent.trim();
    const fingerprint=name+'|'+summary;
    if(fingerprint===last)return;
    last=fingerprint;
    inner.replaceChildren();const strong=document.createElement('strong');strong.textContent=name+' — ';inner.append(strong,document.createTextNode(summary));
    if(!reduce){note.classList.remove('v29-change');void note.offsetWidth;note.classList.add('v29-change');requestAnimationFrame(()=>note.classList.remove('v29-change'));
      for(const node of [title,description]){node.classList.remove('v29-caption-change');void node.offsetWidth;node.classList.add('v29-caption-change')}}
  })}
  refresh();
  // The existing gallery script updates textContent. Watch only two short nodes.
  const mo=new MutationObserver(refresh);mo.observe(title,{childList:true,characterData:true,subtree:true});mo.observe(description,{childList:true,characterData:true,subtree:true});
  for(const el of [caption,section.querySelector('.v9-section-heading')]){if(!el)continue;el.classList.add('v29-story-reveal');if(observer)observer.observe(el);else el.classList.add('v29-in')}
}
})();