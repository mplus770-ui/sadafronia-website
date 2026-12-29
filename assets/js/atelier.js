(() => {
  'use strict';
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine=matchMedia('(pointer: fine)').matches;
  const trackEvent=(name,detail={})=>{window.dispatchEvent(new CustomEvent('sadafronia:activity',{detail:{event:name,page:location.pathname,...detail}}));if(Array.isArray(window.dataLayer))window.dataLayer.push({event:'sadafronia_'+name,...detail});};
  document.querySelectorAll('.product-card').forEach(card=>{if(card.querySelector('.availability-tag'))return;const tag=document.createElement('span');tag.className='availability-tag';tag.textContent='בהזמנה ובתיאום זמינות';card.querySelector('.product-image')?.append(tag);});
  document.querySelectorAll('[data-shop-search]').forEach(search=>{const cards=[...document.querySelectorAll('.shop-grid .product-card')];let category='all';const run=()=>{const q=search.value.trim().toLowerCase();let count=0;cards.forEach(card=>{const name=card.textContent.toLowerCase(),wine=!!card.querySelector('[data-id*="merlot"],[data-id*="syrah"],[data-id*="chardonnay"],[data-id*="reserve"],[data-id*="muscat"],[data-id*="rose"],[data-id*="sauvignon"],[data-id*="case"]');const match=name.includes(q)&&(category==='all'||(category==='wine'?wine:!wine));card.hidden=!match;if(match)count++;});const result=document.querySelector('[data-shop-result]');if(result)result.textContent=count?`${count} פריטים`:'לא נמצאו פריטים מתאימים';};search.addEventListener('input',run);document.querySelectorAll('[data-shop-category]').forEach(b=>b.addEventListener('click',()=>{category=b.dataset.shopCategory;document.querySelectorAll('[data-shop-category]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));run();}));});
  document.querySelectorAll('[data-share]').forEach(button=>button.addEventListener('click',async()=>{const url=button.dataset.shareUrl||'https://sadafronia.co.il/';const data={title:'SADAFRONIA · יסודות היין',text:'יין. ידע. אירוח. תרבות.',url};try{if(navigator.share)await navigator.share(data);else{await navigator.clipboard.writeText(url);button.textContent='הקישור הועתק';}trackEvent('share',{channel:'native'});}catch(e){if(e.name!=='AbortError')button.textContent='אפשר לשתף: sadafronia.co.il';}}));
  document.querySelectorAll('a[href*="wa.me"],a[href*="facebook"],a[href*="youtube"]').forEach(a=>a.addEventListener('click',()=>trackEvent('social_click',{channel:a.href.includes('wa.me')?'whatsapp':a.href.includes('facebook')?'facebook':'youtube'})));
  document.querySelectorAll('[data-product-open]').forEach(b=>b.addEventListener('click',()=>trackEvent('product_view',{product_id:b.dataset.id})));
  const modal=document.querySelector('[data-product-modal]');let origin=null;
  document.addEventListener('click',e=>{const b=e.target.closest('[data-product-open]');if(!b)return;origin=b;requestAnimationFrame(()=>modal?.querySelector('[data-product-close]')?.focus());});
  document.querySelector('[data-product-close]')?.addEventListener('click',()=>origin?.focus());
  document.addEventListener('keydown',e=>{if(e.key==='Escape')origin?.focus();if(e.key!=='Tab')return;const panel=document.querySelector('.product-modal.is-open,.cart-drawer.is-open,.mobile-menu.is-open');if(!panel)return;const nodes=[...panel.querySelectorAll('a[href],button,input,textarea,select,[tabindex="0"]')].filter(el=>!el.hidden&&el.getClientRects().length);if(!nodes.length)return;const first=nodes[0],last=nodes.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}});
})();
(() => {
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 document.querySelector('[data-podcast-play]')?.addEventListener('click',e=>{
   const button=e.currentTarget;
   const player=document.createElement('iframe');
   player.src='https://www.youtube-nocookie.com/embed/_el3UUXzIg8?start=21&autoplay=1&rel=0&playsinline=1';
   player.title='SADAFRONIA Podcast — שיחה מקצועית עם ד״ר ארקדי פפיקיאן';
   player.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';player.allowFullscreen=true;
   button.replaceWith(player);
 });
})();

/* Native scrolling, independent controllers. No long-running animations off screen. */
(() => {
 'use strict';
 const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const io='IntersectionObserver' in window;
 const hero=document.querySelector('[data-hero-video]');
 if(hero){
  const control=document.querySelector('[data-sound]'),label=document.querySelector('[data-sound-label]');
  const saveData=!!navigator.connection?.saveData;
  const section=hero.closest('.hero');
  const posterHold=4000, fadeOut=1200;
  let visible=true,manualPause=false,started=false,enabled=false,holding=false,restartTimer=0;
  const selectSource=()=>matchMedia('(max-width:850px)').matches?hero.dataset.mobileSrc:hero.dataset.desktopSrc;
  const setLabel=()=>{if(label)label.textContent=hero.paused?'הפעלת הסרט':'עצירת הסרט';control?.setAttribute('aria-pressed',String(!hero.paused));};
  const prepare=()=>{
    if(started)return;
    started=true;hero.muted=true;hero.preload='auto';hero.src=selectSource();
  };
  const start=()=>{
    if(!visible||document.hidden||manualPause||holding)return;
    prepare();
    if(hero.error)hero.load();
    if(hero.ended)hero.currentTime=0;
    hero.play().catch(setLabel);
  };
  const introLight=()=>section.classList.toggle('hero-intro-light',hero.currentTime<6.1);
  hero.addEventListener('playing',()=>{section.classList.add('video-ready');introLight();setLabel();});hero.addEventListener('timeupdate',introLight);hero.addEventListener('seeked',introLight);
  hero.addEventListener('pause',setLabel);
  hero.addEventListener('error',()=>{section.classList.remove('video-ready');setLabel();});
  hero.addEventListener('ended',()=>{
    section.classList.remove('video-ready','hero-intro-light');
    setLabel();holding=true;clearTimeout(restartTimer);
    if(enabled&&!reduce&&!saveData){
      // Allow the existing 1.2s crossfade, then hold the original poster for 4s.
      restartTimer=setTimeout(()=>{holding=false;start();},fadeOut+posterHold);
    }
  });
  control?.addEventListener('click',()=>{if(!hero.paused){manualPause=true;hero.pause();}else{manualPause=false;visible=true;if(holding){clearTimeout(restartTimer);holding=false;}start();}});
  if(io)new IntersectionObserver(e=>{visible=e[0].isIntersecting;if(!visible){hero.pause();}else if(!reduce&&!saveData&&!manualPause&&enabled)start();},{threshold:.18}).observe(hero);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)hero.pause();else if(visible&&!manualPause&&enabled&&!reduce&&!saveData)start();});
  const schedule=()=>{
    if(reduce||saveData)return;
    // The first screen is already loaded. Buffer the correct local video
    // behind the poster so the transition need not wait for a download.
    if(visible&&!document.hidden)prepare();
    setTimeout(()=>{enabled=true;start();},posterHold);
  };
  if(document.readyState==='complete')schedule();else window.addEventListener('load',schedule,{once:true});
 }
 const ribbon=document.querySelector('[data-typing]');
 if(ribbon&&!reduce){
  const messages=['ה־Masterclass המקצועי לייצור יין — במחיר השקה','YAYIN · טעימה מהגיליון החדש','סדנאות טעימה וימי חברה — להזמנת חוויה','הצטרפו לעדכוני הבציר והקמת בית היין'];
  const hrefs=['academy.html#masterclass','magazine.html','workshops.html','contact.html'];
  let i=0,timer=0;
  const advance=()=>{if(document.hidden)return;i=(i+1)%messages.length;ribbon.textContent=messages[i];ribbon.closest('a').href=hrefs[i];ribbon.classList.remove('ribbon-change');requestAnimationFrame(()=>ribbon.classList.add('ribbon-change'));};
  if(io)new IntersectionObserver(e=>{clearInterval(timer);if(e[0].isIntersecting)timer=setInterval(advance,5500);},{threshold:.3}).observe(ribbon);
 }
 const ads=document.querySelector('[data-ad-rotator]');
 if(ads){
  const slides=[...ads.querySelectorAll('.ad-slide')],dots=ads.querySelector('[data-ad-dots]'),pauseButton=ads.querySelector('[data-ad-pause]');
  let i=0,timer=0,visible=false,auto=!reduce,adHold=0;
  const show=n=>{i=(n+slides.length)%slides.length;slides.forEach((s,j)=>{s.classList.toggle('is-active',j===i);s.classList.toggle('is-next',j===(i+1)%slides.length);s.classList.toggle('is-prev',j===(i-1+slides.length)%slides.length);s.setAttribute('aria-hidden',String(i!==j));});[...dots.children].forEach((b,j)=>{b.classList.toggle('is-active',i===j);b.setAttribute('aria-pressed',String(i===j));});};
  const schedule=()=>{clearInterval(timer);if(auto&&visible)timer=setInterval(()=>{if(!document.hidden&&Date.now()>adHold)show(i+1);},3600);};
  const setPause=()=>{auto=false;pauseButton.textContent='▶';pauseButton.setAttribute('aria-label','הפעלת תנועה');pauseButton.setAttribute('aria-pressed','true');schedule();};
  const go=n=>{adHold=Date.now()+2200;show(n);};
  let swipeStart=null;ads.addEventListener('pointerdown',e=>{if(e.target.closest('button,a'))return;swipeStart={x:e.clientX,y:e.clientY};},{passive:true});ads.addEventListener('pointerup',e=>{if(!swipeStart)return;const dx=e.clientX-swipeStart.x,dy=e.clientY-swipeStart.y;swipeStart=null;if(Math.abs(dx)>35&&Math.abs(dx)>Math.abs(dy))go(i+(dx<0?1:-1));});ads.addEventListener('pointercancel',()=>swipeStart=null);
  slides.forEach((s,j)=>{const b=document.createElement('button');b.type='button';b.setAttribute('aria-label','באנר '+(j+1));b.addEventListener('click',()=>go(j));dots.append(b);});
  ads.querySelector('[data-ad-prev]').onclick=()=>go(i-1);ads.querySelector('[data-ad-next]').onclick=()=>go(i+1);
  pauseButton.onclick=()=>{if(auto)setPause();else{auto=true;pauseButton.textContent='Ⅱ';pauseButton.setAttribute('aria-label','עצירת תנועה');pauseButton.setAttribute('aria-pressed','false');schedule();}};
  if(reduce)setPause();if(io)new IntersectionObserver(e=>{visible=e[0].isIntersecting;schedule();},{threshold:.15}).observe(ads);show(0);
 }
 document.querySelectorAll('.yayin-cover,.magazine-manifesto figure').forEach(fig=>{
  const book=fig.querySelector('.journal-cover');if(!book)return;
  const controls=document.createElement('div');controls.className='book-controls';
  controls.innerHTML='<button type="button" data-book-turn aria-pressed="false">סיבוב השער בתלת־ממד</button><button type="button" data-book-pause aria-pressed="true">עצירת תנועה</button>';
  fig.append(controls);let turn=false,auto=!reduce,visible=false,timer=0;
  const rotate=()=>{turn=!turn;book.style.setProperty('--book-turn',turn?'23deg':'-14deg');book.style.setProperty('--book-pitch',turn?'-3deg':'3deg');book.style.setProperty('--book-roll',turn?'1.6deg':'-1.6deg');controls.querySelector('[data-book-turn]').setAttribute('aria-pressed',String(turn));};
  const schedule=()=>{clearInterval(timer);if(visible&&auto)timer=setInterval(()=>{if(!document.hidden)rotate();},3400);};
  const setAuto=value=>{auto=value;const b=controls.querySelector('[data-book-pause]');b.textContent=auto?'עצירת תנועה':'תנועה אוטומטית';b.setAttribute('aria-pressed',String(auto));schedule();};
  controls.querySelector('[data-book-turn]').onclick=()=>{setAuto(false);rotate();};
  controls.querySelector('[data-book-pause]').onclick=()=>setAuto(!auto);
  if(io)new IntersectionObserver(e=>{visible=e[0].isIntersecting;schedule();},{threshold:.2}).observe(fig);
  setAuto(!reduce);
 });
})();

(() => {
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 if(reduced||!('IntersectionObserver' in window))return;
 const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{
  if(entry.isIntersecting){entry.target.classList.add('section-arrived');observer.unobserve(entry.target);}
 }),{threshold:.15});
 document.querySelectorAll('main .section-heading,main .split-copy,main .media-copy,main .yayin-copy').forEach(e=>observer.observe(e));
 const cta=document.querySelector('.hero-actions a[href="#worlds"]');
 cta?.addEventListener('click',e=>{const t=document.getElementById('worlds');if(!t)return;e.preventDefault();t.scrollIntoView({behavior:'smooth',block:'start'});});
})();

// Private design comparison: the approved photograph remains the default.
(()=>{if(new URLSearchParams(location.search).get('scene')!=='alternate')return;
 const image=document.querySelector('[data-alt-scene]');if(!image)return;
 image.src=image.dataset.altScene;image.alt='כוס יין על חבית עץ ביקב';image.closest('.brand-scene').dataset.scene='alternate';
})();
