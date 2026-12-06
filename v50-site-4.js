/* Athoo V46: existing defer scripts merged in ORIGINAL execution order; sources retained. */
;

(()=>{
  'use strict';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const body = document.body;
  body.classList.remove('nav-lock');
  addEventListener('pageshow', ()=> { if(!document.getElementById('mobileMenu')?.classList.contains('open')) body.classList.remove('nav-lock'); });
  const header = document.querySelector('.site-header');
  const menuTrigger = document.getElementById('menuTrigger');
  const mobileMenu = document.getElementById('mobileMenu');
  // Portal the mobile menu outside the animated header to prevent clipping/stacking.
  if(mobileMenu && mobileMenu.parentElement !== document.body) document.body.appendChild(mobileMenu);
  const more = document.querySelector('.nav-more');
  const moreToggle = document.getElementById('moreToggle');

  // page load entrance
  requestAnimationFrame(()=> body.classList.add('page-ready'));

  // lightweight page transitions for internal page changes
  document.querySelectorAll('a[href]').forEach(link=>{
    const href = link.getAttribute('href') || '';
    if(!href || href.startsWith('#') || link.target === '_blank' || link.hasAttribute('download')) return;
    if(/^https?:/i.test(href) || href.startsWith('mailto:') || href.startsWith('tel:')) return;
    link.addEventListener('click', e=>{
      const url = new URL(href, location.href);
      if(url.origin !== location.origin) return;
      e.preventDefault();
      body.classList.add('page-exit');
      setTimeout(()=>{ location.href = url.href; }, reduced ? 0 : 260);
    });
  });

  const onScroll = ()=>{
    if(header) header.classList.toggle('scrolled', window.scrollY > 16);
  };
  addEventListener('scroll', onScroll, {passive:true});
  onScroll();

  function closeMenu(){
    mobileMenu?.classList.remove('open');
    menuTrigger?.setAttribute('aria-expanded', 'false');
    menuTrigger?.setAttribute('aria-label', 'Open navigation');
    document.body.classList.remove('nav-lock');
  }
  menuTrigger?.addEventListener('click', ()=>{
    const open = mobileMenu.classList.toggle('open');
    menuTrigger.setAttribute('aria-expanded', String(open));
    menuTrigger.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
    document.body.classList.toggle('nav-lock', open);
  });
  mobileMenu?.querySelectorAll('a').forEach(a=>a.addEventListener('click', closeMenu));

  document.addEventListener('keydown', e=>{
    if(e.key === 'Escape'){
      closeMenu();
      more?.classList.remove('open');
      moreToggle?.setAttribute('aria-expanded','false');
    }
  });

  moreToggle?.addEventListener('click', ()=>{
    const open = more.classList.toggle('open');
    moreToggle.setAttribute('aria-expanded', String(open));
  });
  document.addEventListener('click', e=>{
    if(more && !more.contains(e.target)){
      more.classList.remove('open');
      moreToggle?.setAttribute('aria-expanded', 'false');
    }
  });

  // reveal system
  const revealNodes = [...document.querySelectorAll('.reveal')];
  if('IntersectionObserver' in window && !reduced){
    const io = new IntersectionObserver(entries=>{
      entries.forEach(entry=>{
        if(entry.isIntersecting){
          entry.target.classList.add('visible');
          io.unobserve(entry.target);
        }
      });
    }, {threshold:.16, rootMargin:'0px 0px -7% 0px'});
    revealNodes.forEach(node=>io.observe(node));
  } else {
    revealNodes.forEach(node=>node.classList.add('visible'));
  }

  // hero composition tilt, softened and stable
  const composition = document.getElementById('heroComposition');
  const phone = document.getElementById('heroDevice');
  if(composition && phone && matchMedia('(pointer:fine)').matches && !reduced){
    composition.addEventListener('pointermove', e=>{
      const r = composition.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - .5;
      const y = (e.clientY - r.top) / r.height - .5;
      phone.style.transform = `rotate(${7 + x*4}deg) rotateY(${-10 + x*11}deg) rotateX(${(-y*7).toFixed(2)}deg)`;
    });
    composition.addEventListener('pointerleave', ()=>{
      phone.style.transform = 'rotate(7deg) rotateY(-10deg) rotateX(0deg)';
    });
  }

  const search = document.getElementById('serviceSearch');
  search?.addEventListener('input', ()=>{
    let count = 0;
    document.querySelectorAll('[data-service]').forEach(el=>{
      const ok = el.dataset.service.includes(search.value.toLowerCase().trim());
      el.hidden = !ok;
      if(ok) count++;
    });
    const countNode = document.getElementById('serviceCount');
    const empty = document.getElementById('serviceEmpty');
    if(countNode) countNode.textContent = count + ' categories';
    if(empty) empty.hidden = count > 0;
  });

  const audienceBtns = document.querySelectorAll('[data-audience]');
  audienceBtns.forEach(btn=>btn.addEventListener('click', ()=>{
    audienceBtns.forEach(x=>{
      const active = x === btn;
      x.classList.toggle('selected', active);
      x.setAttribute('aria-selected', String(active));
    });
    const pro = btn.dataset.audience === 'professional';
    const copy = document.getElementById('audienceCopy');
    const headline = document.getElementById('screenHeadline');
    if(copy){
      copy.innerHTML = pro
        ? '<span class="eyebrow">PROFESSIONAL EXPERIENCE</span><h2>Your skills.<br><em>Your next chapter.</em></h2><p>Set up a professional profile, review coverage, manage availability and understand the planned verification process.</p>'
        : '<span class="eyebrow">CUSTOMER EXPERIENCE</span><h2>The small things,<br>made <em>simpler.</em></h2><p>Find the category that fits, describe what you need and explore the intended request process — all from one considered interface.</p>';
    }
    if(headline) headline.innerHTML = pro ? 'Your skills.<br>Your opportunities.' : 'What needs<br>doing today?';
  }));

  const formRoles = document.querySelectorAll('[data-formrole]');
  formRoles.forEach(btn=>btn.addEventListener('click', ()=>{
    formRoles.forEach(x=>{
      const active = x === btn;
      x.classList.toggle('selected', active);
      x.setAttribute('aria-selected', String(active));
    });
    const pro = btn.dataset.formrole === 'professional';
    const extra = document.getElementById('professionalFields');
    const primaryService = document.getElementById('primaryService');
    const heading = document.getElementById('waitlistHeading');
    const message = document.getElementById('formMessage');
    if(extra) extra.hidden = !pro;
    if(primaryService) primaryService.required = pro;
    if(heading) heading.textContent = pro ? 'Professional waitlist preview' : 'Customer waitlist preview';
    if(message) message.textContent = '';
  }));

  const waitlistForm = document.getElementById('waitlistForm');
  waitlistForm?.addEventListener('submit', e=>{
    e.preventDefault();
    const form = e.currentTarget;
    const output = document.getElementById('formMessage');
    if(!form.reportValidity()){
      if(output) output.textContent = 'Please complete the required fields first.';
      return;
    }
    if(output) output.textContent = 'Form preview validated. No registration was submitted or saved — a secure backend must be connected before launch.';
  });
})();

;
document.addEventListener('DOMContentLoaded',()=>{
const esc=s=>String(s||'').trim();
const faqSearch=document.querySelector('#faqSearch'), filters=[...document.querySelectorAll('[data-faq-filter]')];let current='all';
function apply(){if(!faqSearch)return;const q=faqSearch.value.toLowerCase().trim();let shown=0;document.querySelectorAll('.faq-group').forEach(group=>{let cat=current==='all'||group.dataset.faqGroup===current;let n=0;group.querySelectorAll('.faq-indexed').forEach(d=>{let yes=cat&&d.textContent.toLowerCase().includes(q);d.hidden=!yes;if(yes){n++;shown++}});group.hidden=!n});let empty=document.querySelector('#faqEmpty');if(empty)empty.hidden=!!shown}
filters.forEach(b=>b.addEventListener('click',()=>{current=b.dataset.faqFilter;filters.forEach(x=>x.classList.toggle('active',x===b));apply()}));faqSearch?.addEventListener('input',apply);
const contact=document.querySelector('#contactHandoff');contact?.querySelectorAll('button[data-channel]').forEach(b=>b.addEventListener('click',()=>{contact.dataset.channel=b.dataset.channel}));
contact?.addEventListener('submit',e=>{e.preventDefault();if(!contact.reportValidity())return;const f=new FormData(contact),name=esc(f.get('name')),email=esc(f.get('email')),topic=esc(f.get('topic')),message=esc(f.get('message'));const msg=`Athoo website inquiry\nName: ${name}\nEmail: ${email}\nMobile: ${esc(f.get('phone'))}\nTopic: ${topic}\nMessage: ${message}`;const url=contact.dataset.channel==='whatsapp'?'https://wa.me/923390051068?text='+encodeURIComponent(msg):'mailto:official@athoo.pk?subject='+encodeURIComponent('Athoo inquiry — '+topic)+'&body='+encodeURIComponent(msg);contact.querySelector('.handoff-status').textContent='Your message will open in the chosen app. Confirm Send there; this website has not submitted or stored it.';window.location.href=url});
const w=document.querySelector('#waitlistForm');if(w){w.addEventListener('submit',e=>{e.preventDefault();e.stopImmediatePropagation();const pro=!document.querySelector('#professionalFields')?.hidden;const field=id=>esc(document.getElementById(id)?.value);const out=document.querySelector('#formMessage');if(!w.reportValidity())return;if(!/^(?:\+92|0)3[0-9]{9}$/.test(field('phone').replace(/[\s-]/g,''))){out.textContent='Enter a valid Pakistani mobile number (03XXXXXXXXX).';return}if(pro&&!field('primaryService')){out.textContent='Please select a primary service.';return}const msg=`Athoo ${pro?'Professional':'Customer'} interest\nName: ${field('fullName')}\nEmail: ${field('email')}\nMobile: ${field('phone')}\nCity: ${field('city')}`+(pro?`\nPrimary service: ${field('primaryService')}\nYears of experience: ${field('experience')}\nOther services: ${field('extraServices')}`:'')+'\nI consent to being contacted about Athoo.';out.textContent='Prepared WhatsApp message. Please press Send in WhatsApp to contact Athoo; no database signup has occurred.';window.open('https://wa.me/923390051068?text='+encodeURIComponent(msg),'_blank','noopener');},true)}
if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
const hoverOK=window.matchMedia('(hover:hover) and (pointer:fine)').matches;
if(hoverOK){document.querySelectorAll('.btn').forEach(b=>{b.addEventListener('pointermove',e=>{const r=b.getBoundingClientRect(),x=(e.clientX-r.left-r.width/2)*.08,y=(e.clientY-r.top-r.height/2)*.08;b.style.transform=`translate3d(${x}px,${y}px,0)`});b.addEventListener('pointerleave',()=>b.style.transform='')})}
let scheduled=false;addEventListener('scroll',()=>{if(scheduled)return;scheduled=true;requestAnimationFrame(()=>{let y=window.scrollY;let photo=document.querySelector('.hero-photograph');if(photo&&y<window.innerHeight*1.25)photo.style.transform=`scale(1.05) translate3d(0,${Math.min(35,y*.06)}px,0)`;scheduled=false})},{passive:true});
});
;

(()=>{
  'use strict';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const gallerySections = [...document.querySelectorAll('.v9-gallery-section')];
  if(!gallerySections.length) return;

  fetch('assets/v9-data.json').then(r=>r.json()).then(data=>{
    gallerySections.forEach(section=>{
      const key = section.id;
      const items = data[key] || [];
      if(!items.length) return;

      const photo = section.querySelector('[data-v9-image]');
      const title = section.querySelector('[data-v9-title]');
      const desc = section.querySelector('[data-v9-description]');
      const counter = section.querySelector('[data-v9-counter]');
      const tabs = [...section.querySelectorAll('[data-v9-tab]')];
      const prev = section.querySelector('[data-v9-prev]');
      const next = section.querySelector('[data-v9-next]');
      let pos = tabs.findIndex(tab => tab.classList.contains('is-active'));
      if(pos < 0) pos = 0;
      let programmatic = false;

      let swapToken = 0;
      const render = (nextPos)=>{
        const newPos = ((nextPos % items.length) + items.length) % items.length;
        if(newPos === pos && photo?.dataset.initialized === 'true') return;
        pos = newPos;
        const item = items[pos];
        if(photo){
          const token = ++swapToken;
          const update = ()=>{
            if(token !== swapToken) return;
            photo.src = item.image;
            photo.alt = 'Athoo app screenshot: ' + item.title;
            photo.dataset.initialized = 'true';
            requestAnimationFrame(()=>{
              if(token !== swapToken) return;
              photo.parentElement?.classList.remove('is-swapping');
            });
          };
          if(photo.getAttribute('src') !== item.image){
            photo.parentElement?.classList.add('is-swapping');
            const preload = new Image();
            preload.onload = ()=>setTimeout(update, reduced ? 0 : 130);
            preload.onerror = update;
            preload.src = item.image;
          } else update();
        }
        if(title) title.textContent = item.title;
        if(desc) desc.textContent = item.description;
        if(counter) counter.textContent = String(pos+1).padStart(2,'0') + ' / ' + String(items.length).padStart(2,'0');
        tabs.forEach((tab, index)=>{
          const active = index === pos;
          tab.classList.toggle('is-active', active);
          tab.setAttribute('aria-pressed', String(active));
        });
      };

      tabs.forEach((tab, index)=>tab.addEventListener('click', ()=>{
        programmatic = true;
        render(index);
        setTimeout(()=>{ programmatic = false; }, 900);
      }));
      prev?.addEventListener('click', ()=>{ programmatic = true; render(pos-1); setTimeout(()=>{ programmatic=false; }, 900); });
      next?.addEventListener('click', ()=>{ programmatic = true; render(pos+1); setTimeout(()=>{ programmatic=false; }, 900); });

      // scroll-based syncing for sections with the same frame
      const syncOnScroll = ()=>{
        if(programmatic || !section.matches('[data-scroll-sync="true"]')) return;
        const rect = section.getBoundingClientRect();
        const vh = window.innerHeight || document.documentElement.clientHeight;
        if(rect.bottom < vh * 0.25 || rect.top > vh * 0.75) return;
        const travel = Math.max(1, rect.height + vh * 0.2);
        const progress = Math.min(1, Math.max(0, (vh * 0.52 - rect.top) / travel));
        const index = Math.round(progress * (items.length - 1));
        render(index);
      };
      // Manual navigation intentionally takes precedence; avoid unwanted switching while scrolling. 


      // subtle auto entrance if visible on load
      render(pos);

    });

    // in-view helper classes for gallery support blocks
    const targets = document.querySelectorAll('.v9-editorial-image,.v9-editorial-copy,.v9-path-card,.v9-gallery,.v9-mini-story,.v9-step-track>a');
    if(!('IntersectionObserver' in window) || reduced){
      targets.forEach(el=>el.classList.add('v9-in-view'));
    } else {
      const io = new IntersectionObserver(entries=>entries.forEach(entry=>{
        if(entry.isIntersecting){
          entry.target.classList.add('v9-in-view');
          io.unobserve(entry.target);
        }
      }), {threshold:.08, rootMargin:'0px 0px -35px 0px'});
      targets.forEach(el=>io.observe(el));
    }

    document.querySelectorAll('.v9-phone-scene').forEach(scene=>{
      scene.addEventListener('pointermove', e=>{
        if(e.pointerType === 'touch' || reduced) return;
        const box = scene.getBoundingClientRect();
        const x = (e.clientX - box.left) / box.width - .5;
        const y = (e.clientY - box.top) / box.height - .5;
        scene.style.setProperty('--rx', (-y*3.5) + 'deg');
        scene.style.setProperty('--ry', (x*5.5) + 'deg');
      });
      scene.addEventListener('pointerleave', ()=>{
        scene.style.setProperty('--rx','0deg');
        scene.style.setProperty('--ry','0deg');
      });
    });
  }).catch(()=>{});
})();

;
(()=>{'use strict';
const root=document.documentElement, reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const visible=(el)=>el.classList.add('athoo-visible');
const heroSelectors=['.hero-copy > *','.interior-layout > *','.hero-photo-frame','.hero-composition'];
const regularSelectors=['.section-intro','.service-tile','.service-detail','.story-photo','.story-text','.curated-copy','.curated-media','.v9-section-heading','.v9-gallery','.v11-flow-step','.v11-feature','.v9-mini-story','.v9-editorial-image','.v9-editorial-copy','.contact-feature','.faq','.closing-inner','.feature-line','.waitlist-panel','.roadmap-card','.footer-top'];
const hero=new Set(heroSelectors.flatMap(s=>Array.from(document.querySelectorAll(s))));
const regular=new Set(regularSelectors.flatMap(s=>Array.from(document.querySelectorAll(s))));
hero.forEach((el,i)=>{el.classList.add('athoo-hero-in');el.style.setProperty('--athoo-delay', Math.min(480,(i%7)*85)+'ms')});
regular.forEach((el,i)=>{if(hero.has(el))return;el.classList.add('athoo-reveal');el.style.setProperty('--athoo-delay',Math.min(180,(i%4)*55)+'ms')});
const all=[...hero,...regular];
if(reduced||!('IntersectionObserver' in window)){all.forEach(visible)}else{
  const io=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){visible(e.target);io.unobserve(e.target)}}),{threshold:.08,rootMargin:'0px 0px -35px 0px'});
  all.forEach(el=>io.observe(el));
}
// initialize only after targets and observer are attached; off-screen content has a 3-second fail-safe
root.classList.add('athoo-motion-on');
requestAnimationFrame(()=>{setTimeout(()=>hero.forEach(visible),90)});
// Visibility remains safe without JS; viewport reveal continues throughout scrolling.
// prevent stutter on restored tabs
addEventListener('pageshow',()=>{document.body.classList.remove('page-exit');if(!document.querySelector('.mobile-menu.open'))document.body.classList.remove('nav-lock')});
// consistent image frame transition on image changes (click or scroll)
document.querySelectorAll('.v9-phone').forEach(el=>el.classList.add('athoo-image-reveal'));
// v28: image swap animations are exclusively handled by the gallery controller.
})();
;
(()=>{'use strict';
const mq=window.matchMedia('(prefers-reduced-motion: reduce)');
if(mq.matches)return;
const $=(q)=>Array.from(document.querySelectorAll(q));
// Staggered word reveal: preserve inline emphasis and accessible complete text.
function wordify(el){if(el.dataset.wordMotion)return;el.dataset.wordMotion='1';const walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);const nodes=[];while(walker.nextNode())nodes.push(walker.currentNode);let index=0;for(const n of nodes){const text=n.textContent;if(!text.trim())continue;const frag=document.createDocumentFragment();for(const part of text.match(/\S+|\s+/g)||[]){if(/^\s+$/.test(part)){frag.append(document.createTextNode(part));continue;}const s=document.createElement('span');s.className='athoo-word';s.textContent=part;s.style.setProperty('--word-i',Math.min(index++,15));frag.append(s);}n.replaceWith(frag);}el.classList.add('athoo-word-title');}
const titles=$('main h1, main .section-intro h2, main .v9-section-heading h2, main .closing-inner h2');titles.forEach(wordify);
// Type-in effect on hero/intro overline only, not long paragraphs.
const intro=document.querySelector('main .kicker-line,main .interior-layout .eyebrow,main .hero-copy .eyebrow,main .hero-content .eyebrow,main .hero-inner .eyebrow,main .interior-hero .eyebrow,main .eyebrow.light');
if(intro && intro.textContent.trim() && intro.textContent.trim().length<75){const walker=document.createTreeWalker(intro,NodeFilter.SHOW_TEXT);let n;while((n=walker.nextNode())){if(n.textContent.trim().length>5){const val=n.textContent;const wrap=document.createElement('span');wrap.className='athoo-type-line';wrap.setAttribute('aria-label',val.trim());const content=document.createElement('span');content.className='athoo-type-chars';content.setAttribute('aria-hidden','true');Array.from(val).forEach((ch,i)=>{const c=document.createElement('span');c.className='athoo-type-char';c.textContent=ch===' '?'\u00a0':ch;c.style.setProperty('--char-i',i);content.append(c)});wrap.append(content);n.replaceWith(wrap);break;}}}
// Reveal words when viewport comes into view; never hide them without an active observer.
if('IntersectionObserver' in window){const io=new IntersectionObserver(es=>{es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('athoo-words-visible');io.unobserve(e.target)}})},{threshold:.08,rootMargin:'0px 0px -15px 0px'});titles.forEach(t=>io.observe(t));}else titles.forEach(t=>t.classList.add('athoo-words-visible'));
// In/out media entrance: reversible only for explicit media containers, no layout shifts.
const media=$('.story-photo,.hero-photo-frame,.curated-media,.v9-editorial-image,.v9-phone-scene,.service-photo-img');
if('IntersectionObserver' in window){const obs=new IntersectionObserver(entries=>entries.forEach(e=>e.target.classList.toggle('athoo-media-active',e.isIntersecting)),{rootMargin:'-4% 0px -4% 0px',threshold:0});media.forEach(el=>{el.classList.add('athoo-media-cycle');obs.observe(el)})}else media.forEach(el=>el.classList.add('athoo-media-active'));
// Small, non-blocking load cue. Does not freeze page or interrupt browser back/forward.
const cue=document.createElement('div');cue.className='athoo-load-cue';cue.setAttribute('aria-hidden','true');document.body.append(cue);requestAnimationFrame(()=>cue.classList.add('athoo-load-done'));cue.addEventListener('transitionend',()=>cue.remove(),{once:true});setTimeout(()=>cue.remove(),1400);
})();

;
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
;
(()=>{'use strict';document.documentElement.classList.add('js');window.addEventListener('DOMContentLoaded',()=>{document.body.classList.add('v30-ready')},{once:true});})();
;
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
;
(()=>{'use strict';
const form=document.getElementById('waitlistForm');if(!form)return;
const roles=[...document.querySelectorAll('[data-formrole]')],extras=document.getElementById('professionalFields'),status=document.getElementById('formMessage'),submit=document.getElementById('waitlistSubmit');
const city=document.getElementById('pakistanCityOptions'),service=document.getElementById('athooServiceOptions');
const services=['Electrician','Plumber','AC Repair & Maintenance','Carpenter','Painter','Home Cleaning','Appliance Repair','Home Maintenance','Mason & Construction','Solar & UPS','Pest Control','Water Tank & Pump'];
for(const name of services){const opt=document.createElement('option');opt.value=name;service.append(opt)}
fetch('assets/pakistan-locations.json').then(r=>r.ok?r.json():Promise.reject()).then(data=>{
for(const name of data.cities || []){const opt=document.createElement('option');opt.value=name;city.append(opt)}
}).catch(()=>{});
let role='customer';
function setRole(next){role=next;roles.forEach(b=>{const active=b.dataset.formrole===role;b.classList.toggle('selected',active);b.setAttribute('aria-selected',String(active))});
extras.hidden=role!=='professional';for(const id of ['primaryService','education','experience'])document.getElementById(id).required=role==='professional';
document.getElementById('waitlistHeading').textContent=role==='professional'?'Professional early-access waitlist':'Customer early-access waitlist';
status.textContent='';delete status.dataset.kind}
roles.forEach(b=>b.addEventListener('click',()=>setRole(b.dataset.formrole)));
function show(t,kind){status.textContent=t;status.dataset.kind=kind||'error'}
// Athoo verification confirmation: presentation only; backend and SMTP remain unchanged.
let verificationModal=null, modalReturnFocus=null, resendBusy=false;
function openVerificationModal(email,registrationRole,emailSent){
 if(!verificationModal){
  const style=document.createElement('style');style.textContent=`
  .athoo-verify-overlay[hidden]{display:none!important}
  .athoo-verify-overlay{position:fixed;inset:0;z-index:2147483000;background:rgba(13,25,39,.72);backdrop-filter:blur(9px);display:flex;align-items:center;justify-content:center;padding:18px;overflow-y:auto}
  .athoo-verify-card{position:relative;width:min(100%,510px);max-height:calc(100dvh - 36px);overflow-y:auto;background:#fffdf9;color:#17263b;border-radius:26px;padding:clamp(24px,5vw,42px);text-align:center;box-shadow:0 30px 90px rgba(5,15,30,.35);font-family:Manrope,'DM Sans',sans-serif}
  .athoo-verify-icon{width:78px;height:78px;margin:0 auto 18px;display:grid;place-items:center;background:linear-gradient(135deg,#fff2d7,#ffe0a0);border-radius:24px;font-size:38px}
  .athoo-verify-kicker{font-size:11px;font-weight:800;letter-spacing:.16em;color:#a16a14;text-transform:uppercase}
  .athoo-verify-card h2{font-size:clamp(25px,5vw,34px);line-height:1.2;margin:10px 0 12px;color:#17263b}
  .athoo-verify-card p{font-size:14px;line-height:1.7;color:#536275;margin:8px 0}
  .athoo-verify-address{font-weight:800;color:#17263b;overflow-wrap:anywhere}
  .athoo-verify-actions{display:grid;gap:11px;margin:23px 0 17px}
  .athoo-verify-action{appearance:none;border:1px solid #d8dfe7;border-radius:14px;min-height:49px;display:flex;align-items:center;justify-content:center;padding:12px 18px;font:700 14px Manrope,'DM Sans',sans-serif;cursor:pointer;text-decoration:none;background:#fff;color:#18263c}
  .athoo-verify-action.primary{background:#eeaa37;border-color:#eeaa37;color:#17263b}
  .athoo-verify-action:disabled{opacity:.55;cursor:wait}
  .athoo-verify-action:focus-visible,.athoo-verify-close:focus-visible{outline:3px solid #276ecb;outline-offset:3px}
  .athoo-verify-close{position:absolute;top:14px;right:16px;border:0;background:#f2f4f7;color:#283648;border-radius:50%;width:35px;height:35px;font-size:23px;cursor:pointer}
  .athoo-verify-note{background:#f3f6f9;border-radius:13px;padding:12px;font-size:12px!important}
  .athoo-verify-feedback{min-height:20px;font-size:12px!important;font-weight:700}
  @media(prefers-reduced-motion:no-preference){.athoo-verify-card{animation:athooVerifyIn .28s ease-out}@keyframes athooVerifyIn{from{opacity:0;transform:translateY(16px) scale(.97)}to{opacity:1;transform:none}}}
  `;document.head.append(style);
  verificationModal=document.createElement('div');verificationModal.className='athoo-verify-overlay';verificationModal.hidden=true;
  verificationModal.setAttribute('role','presentation');verificationModal.innerHTML=`<section class="athoo-verify-card" role="dialog" aria-modal="true" aria-labelledby="athooVerifyTitle" aria-describedby="athooVerifyDescription"><button type="button" class="athoo-verify-close" aria-label="Close dialog">×</button><div class="athoo-verify-icon" aria-hidden="true">✉</div><div class="athoo-verify-kicker">ATHOO · EARLY ACCESS</div><h2 id="athooVerifyTitle">You're almost there!</h2><p id="athooVerifyDescription">Your waitlist registration has been saved.</p><p>We sent a verification link to <span class="athoo-verify-address"></span>. Please verify within <strong>48 hours</strong>.</p><div class="athoo-verify-actions"><a class="athoo-verify-action primary" id="athooOpenInbox" href="https://mail.google.com/mail/u/0/#inbox" target="_blank" rel="noopener noreferrer">Open my email ↗</a><button class="athoo-verify-action" type="button" id="athooResendEmail">Resend verification email</button></div><p class="athoo-verify-feedback" role="status" aria-live="polite"></p><p class="athoo-verify-note">Need a fresh link later? <a href="/resend-verification">Verify an existing registration</a> without signing up again.</p><p class="athoo-verify-note">Can't find the message? Check Spam or Junk and mark it as <strong>Not junk</strong>. Verification is required to complete your registration.</p></section>`;
  document.body.append(verificationModal);
  const close=()=>{verificationModal.hidden=true;document.body.style.overflow='';modalReturnFocus?.focus?.()};
  verificationModal.querySelector('.athoo-verify-close').addEventListener('click',close);
  verificationModal.addEventListener('click',e=>{if(e.target===verificationModal)close()});
  document.addEventListener('keydown',e=>{if(verificationModal.hidden)return;if(e.key==='Escape')close();if(e.key==='Tab'){const focusable=[...verificationModal.querySelectorAll('button:not(:disabled),a[href]')];const first=focusable[0],last=focusable[focusable.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}}});
 }
 modalReturnFocus=document.activeElement;
 verificationModal.dataset.email=email;verificationModal.dataset.role=registrationRole;
 verificationModal.querySelector('.athoo-verify-address').textContent=email;
 const domain=(email.split('@')[1]||'').toLowerCase();
 const inbox=/^(gmail\.com|googlemail\.com)$/.test(domain)?'https://mail.google.com/mail/u/0/#inbox':/^(outlook\.com|hotmail\.com|live\.com|msn\.com)$/.test(domain)?'https://outlook.live.com/mail/0/inbox':/^(yahoo\.|ymail\.com)/.test(domain)?'https://mail.yahoo.com/':'https://mail.google.com/mail/u/0/#inbox';
 const open=verificationModal.querySelector('#athooOpenInbox');open.href=inbox;open.textContent=/^(gmail\.com|googlemail\.com|outlook\.com|hotmail\.com|live\.com|msn\.com|yahoo\.|ymail\.com)/.test(domain)?'Open my inbox ↗':'Open email inbox ↗';
 const feedback=verificationModal.querySelector('.athoo-verify-feedback');feedback.textContent=emailSent?'':'Your registration was saved, but email sending was not confirmed. You can try resending below.';
 const button=verificationModal.querySelector('#athooResendEmail');
  if(window.AthooResendUI) window.AthooResendUI.attach(button,feedback,email,registrationRole,{initialSent:emailSent});
  else button.onclick=()=>{location.href='/resend-verification?email='+encodeURIComponent(email)+'&role='+encodeURIComponent(registrationRole)};
 verificationModal.hidden=false;document.body.style.overflow='hidden';verificationModal.querySelector('.athoo-verify-close').focus();
}

function normalizedPhone(v){return v.replace(/[\s()\-]/g,'')}
form.addEventListener('submit',async e=>{
e.preventDefault();e.stopImmediatePropagation();
const p=normalizedPhone(document.getElementById('phone').value);
if(!/^(?:\+92|0092|0)?3\d{9}$/.test(p))return show('Enter a valid Pakistani mobile number, e.g. 03001234567.');
if(role==='professional'&&!services.includes(document.getElementById('primaryService').value.trim()))return show('Please choose one of the 12 Athoo service categories.');
if(!form.reportValidity())return show('Please complete all required fields.');
const value=id=>(document.getElementById(id)?.value||'').trim();
const data={role,full_name:value('fullName'),email:value('email'),phone:p,city:value('city'),primary_service:role==='professional'?value('primaryService'):'',education:role==='professional'?value('education'):'',experience_years:role==='professional'?value('experience'):'',additional_services:role==='professional'?value('extraServices'):'',notes:role==='professional'?value('professionalNotes'):'',website:value('websiteField'),consent:document.getElementById('consent').checked};
submit.disabled=true;show('Submitting your registration…','info');
try{
 const response=await fetch('api/submit.php',{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},body:JSON.stringify(data),credentials:'same-origin'});
 const result=await response.json();if(!response.ok||!result.ok)throw new Error(result.message||'Unable to complete your registration.');
 form.reset();setRole(role);status.textContent='';delete status.dataset.kind;openVerificationModal(data.email,data.role,Boolean(result.email_sent));
}catch(err){show(err.message==='Failed to fetch'?'Registration is not available on this preview. The secure backend must be deployed on TezHost.':err.message);}
finally{submit.disabled=false}
},true);
setRole('customer');
})();



/* Athoo V50: top-link reliability + predictable page starts. */
;(()=>{'use strict';
  try{if('scrollRestoration' in history)history.scrollRestoration='manual';}catch(e){}
  const isDeepLink=()=>!!(location.hash && location.hash!=='#top');
  const reset=()=>{if(!isDeepLink()){
    // Override CSS smooth scrolling during a document navigation restore.
    const root=document.documentElement;
    const prior=root.style.scrollBehavior;
    root.style.scrollBehavior='auto';window.scrollTo(0,0);
    root.style.scrollBehavior=prior;
  }};
  addEventListener('pageshow',()=>{reset();requestAnimationFrame(reset);});
  document.addEventListener('click',event=>{
    const link=event.target.closest&&event.target.closest('a[href="#top"]');
    if(!link)return;
    event.preventDefault();
    const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.body.classList.remove('nav-lock');
    window.scrollTo({top:0,left:0,behavior:reduced?'auto':'smooth'});
  },true);
})();
