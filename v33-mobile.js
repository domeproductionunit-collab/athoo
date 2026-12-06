(()=>{'use strict';
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const gallerySections=[...document.querySelectorAll('.v9-gallery-section')];
const isSmall=()=>matchMedia('(max-width:900px)').matches;
const alignPreview=(section)=>{
 if(!isSmall())return;
 const scene=section.querySelector('.v9-phone-scene');if(!scene)return;
 const rect=scene.getBoundingClientRect();const h=window.innerHeight;
 if(rect.top>=105&&rect.top<Math.min(h*.58,440))return;
 const y=window.scrollY+rect.top-110;
 window.scrollTo({top:Math.max(0,y),behavior:reduced?'instant':'smooth'});
};
for(const section of gallerySections){
 const tabs=[...section.querySelectorAll('[data-v9-tab]')];
 const controls=section.querySelectorAll('[data-v9-prev],[data-v9-next]');
 let syncId=0;
 const sync=()=>{clearTimeout(syncId);syncId=setTimeout(()=>alignPreview(section),110)};
 tabs.forEach(tab=>tab.addEventListener('click',sync));
 controls.forEach(btn=>btn.addEventListener('click',()=>{if(isSmall()){const scene=section.querySelector('.v9-phone-scene');if(scene){const r=scene.getBoundingClientRect();if(r.top>innerHeight-110||r.bottom<100)sync()}}}));
}
})();