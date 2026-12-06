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
