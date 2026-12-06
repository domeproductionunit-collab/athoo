
(()=>{
  'use strict';
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isMobile = ()=> window.innerWidth <= 900;
  const sections=[...document.querySelectorAll('.v9-gallery-section')];
  if(!sections.length) return;

  const scrollPhoneIntoView = (section)=>{
    if(!isMobile()) return;
    const phoneWrap = section.querySelector('.v9-phone-wrap');
    if(!phoneWrap) return;
    const rect = phoneWrap.getBoundingClientRect();
    const vh = window.innerHeight || document.documentElement.clientHeight;
    if(rect.top >= 88 && rect.top <= Math.min(vh*0.48,380)) return;
    const top = window.scrollY + rect.top - 92;
    window.scrollTo({top: Math.max(0, top), behavior: reduced ? 'auto' : 'smooth'});
  };

  const buildSupport = (section, key, items)=>{
    const wrap = section.querySelector('.v9-phone-wrap');
    if(!wrap) return null;
    let support = wrap.querySelector('.v31-gallery-support');
    if(!support){
      support = document.createElement('div');
      support.className='v31-gallery-support';
      support.innerHTML = `
        <span class="v31-kicker">SCREEN CONTEXT</span>
        <h4 data-v31-title></h4>
        <p data-v31-desc></p>
        <ul data-v31-list></ul>
        <div class="v31-meta">
          <span class="v31-pill" data-v31-step></span>
          <span class="v31-pill" data-v31-group></span>
        </div>`;
      wrap.appendChild(support);
    }
    return support;
  };

  fetch('assets/v9-data.json').then(r=>r.json()).then(data=>{
    sections.forEach(section=>{
      const key=section.id;
      const items=data[key] || [];
      if(!items.length) return;
      const tabs=[...section.querySelectorAll('[data-v9-tab]')];
      const prev=section.querySelector('[data-v9-prev]');
      const next=section.querySelector('[data-v9-next]');
      const support = buildSupport(section,key,items);
      const supportTitle = support?.querySelector('[data-v31-title]');
      const supportDesc = support?.querySelector('[data-v31-desc]');
      const supportList = support?.querySelector('[data-v31-list]');
      const supportStep = support?.querySelector('[data-v31-step]');
      const supportGroup = support?.querySelector('[data-v31-group]');

      const updateSupport = (index)=>{
        const item=items[index];
        if(!item || !support) return;
        if(supportTitle) supportTitle.textContent = item.title;
        if(supportDesc) supportDesc.textContent = item.description || '';
        if(supportList){
          supportList.innerHTML='';
          (item.bullets || []).slice(0,3).forEach(text=>{
            const li=document.createElement('li');
            li.textContent=text;
            supportList.appendChild(li);
          });
        }
        if(supportStep) supportStep.textContent = 'Step ' + String(index+1).padStart(2,'0');
        if(supportGroup) supportGroup.textContent = key.replace(/-/g,' ');
      };

      const currentIndex = ()=> {
        const i = tabs.findIndex(t=>t.classList.contains('is-active'));
        return i<0?0:i;
      };
      updateSupport(currentIndex());

      tabs.forEach((tab, index)=> tab.addEventListener('click', ()=>{
        window.setTimeout(()=>{ updateSupport(index); scrollPhoneIntoView(section); }, reduced ? 20 : 220);
      }));
      prev?.addEventListener('click', ()=> window.setTimeout(()=>{ updateSupport(currentIndex()); scrollPhoneIntoView(section); }, reduced ? 20 : 220));
      next?.addEventListener('click', ()=> window.setTimeout(()=>{ updateSupport(currentIndex()); scrollPhoneIntoView(section); }, reduced ? 20 : 220));
    });
  }).catch(()=>{});
})();
