/* A native, accessible wraparound rail with real touch scrolling and desktop grab.
   The middle set contains the original interactive elements. Copies have no IDs,
   are excluded from the sequential tab order, but remain pointer-interactive. */
(() => {
  "use strict";
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const modulo=(n,m)=>(n%m+m)%m;
  function init(rail,track,cards,opts={}){
    if(cards.length<2)return;
    const n=cards.length;
    rail.classList.add('infinite-rail',opts.kind||'plain-loop');
    track.classList.add('infinite-track');
    rail.tabIndex=0;rail.setAttribute('aria-roledescription','קרוסלה');
    const copy=(card,i)=>{
      const node=card.cloneNode(true);node.removeAttribute('id');
      node.querySelectorAll('[id]').forEach(x=>x.removeAttribute('id'));
      node.setAttribute('aria-hidden','true');node.dataset.loopCopy='true';
      if(node.matches('a,button,[tabindex]'))node.tabIndex=-1;
      node.querySelectorAll('a,button,input,[tabindex]').forEach(x=>x.tabIndex=-1);
      return node;
    };
    const first=cards.map(copy),last=cards.map(copy);
    track.replaceChildren(...first,...cards,...last);
    const all=[...track.children];
    all.forEach((x,i)=>{x.classList.add('loop-item');x.dataset.loopIndex=String(modulo(i,n));x.classList.remove('reveal');});
    let controls=opts.controls;
    if(!controls){
      controls=document.createElement('div');controls.className='atelier-carousel-controls loop-controls';
      controls.innerHTML='<div><button type="button" data-loop-prev aria-label="הקודם">‹</button><button type="button" data-loop-next aria-label="הבא">›</button><button type="button" data-loop-play aria-pressed="true">עצירת תנועה</button></div><output aria-label="מיקום בקרוסלה"></output>';
      rail.after(controls);
    }
    const prev=controls.querySelector('[data-loop-prev],[data-world-prev]'),next=controls.querySelector('[data-loop-next],[data-world-next]'),play=controls.querySelector('[data-loop-play],[data-world-play]'),out=controls.querySelector('output,[data-world-count]');
    const nav=opts.nav||[];
    let active=n,auto=!reduce,visible=false,pointer=null,hold=0,timer=0,settle=0,dragged=false,initialized=false;
    const single=()=>opts.depth&&matchMedia('(max-width:900px)').matches;
    const offsets=()=>all.map(x=>x.offsetLeft-all[0].offsetLeft);
    const nearest=()=>{const a=offsets();return a.reduce((best,x,i)=>Math.abs(x-rail.scrollLeft)<Math.abs(a[best]-rail.scrollLeft)?i:best,0)};
    function render(i){
      active=i;const logical=modulo(i,n);rail.dataset.activeIndex=String(logical);
      if(out)out.textContent=(logical+1)+' / '+n;
      nav.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===logical)));
      if(opts.depth){all.forEach((x,j)=>{const relative=j-i;x.style.setProperty('--loop-turn',relative===0?'0deg':relative<0?'11deg':'-11deg');x.style.setProperty('--loop-scale',relative===0?'1':'.955');x.classList.toggle('loop-active',j===i);});}
    }
    function jump(i,behavior='auto'){
      const a=offsets();if(single()&&behavior==='smooth')rail.classList.add('is-shifting');rail.scrollTo({left:a[i],behavior});render(i);
    }
    function normalize(){
      const i=nearest(),logical=modulo(i,n);
      if(single()){const a=offsets(),target=n+logical;if(Math.abs(rail.scrollLeft-a[target])>1)rail.scrollTo({left:a[target],behavior:'instant'});render(target);rail.classList.remove('is-shifting');return;}
      if(i<n||i>=2*n){const a=offsets();const remainder=rail.scrollLeft-a[i];rail.scrollTo({left:a[n+logical]+remainder,behavior:'instant'});render(n+logical);}
      else render(i);
    }
    function advance(d){normalize();jump(Math.max(0,Math.min(all.length-1,active+d)),reduce?'instant':'smooth');}
    function touchHold(){hold=Date.now()+2600;}
    function setAuto(v){auto=v;if(play){play.setAttribute('aria-pressed',String(auto));play.textContent=auto?'עצירת תנועה':'תנועה אוטומטית';}schedule();}
    function schedule(){clearInterval(timer);if(auto&&visible)timer=setInterval(()=>{if(!document.hidden&&!pointer&&Date.now()>hold)advance(1);},opts.interval||3200);}
    prev?.addEventListener('click',()=>{touchHold();advance(-1)});next?.addEventListener('click',()=>{touchHold();advance(1)});
    play?.addEventListener('click',()=>setAuto(!auto));
    nav.forEach((b,i)=>b.addEventListener('click',()=>{touchHold();normalize();const delta=modulo(i-modulo(active,n),n);jump(active+(delta>n/2?delta-n:delta),reduce?'instant':'smooth');}));
    rail.addEventListener('scroll',()=>{if(!initialized)return;if(single())rail.classList.add('is-shifting');clearTimeout(settle);settle=setTimeout(()=>{if(!pointer)normalize()},160);},{passive:true});
    rail.addEventListener('pointerdown',e=>{touchHold();if(e.pointerType!=='mouse'||e.button!==0)return;rail.scrollTo({left:rail.scrollLeft,behavior:'instant'});pointer={id:e.pointerId,x:e.clientX,start:rail.scrollLeft,drag:false};dragged=false;});
    rail.addEventListener('pointermove',e=>{if(!pointer||e.pointerId!==pointer.id)return;const dx=e.clientX-pointer.x;if(Math.abs(dx)>6&&!pointer.drag){pointer.drag=true;rail.classList.add('is-dragging');rail.setPointerCapture(e.pointerId);}if(pointer.drag){e.preventDefault();rail.scrollLeft=pointer.start-dx;}});
    const end=e=>{if(!pointer||e.pointerId!==pointer.id)return;dragged=pointer.drag;pointer=null;rail.classList.remove('is-dragging');touchHold();if(dragged){clearTimeout(settle);settle=setTimeout(()=>{normalize();dragged=false;},150);}};
    rail.addEventListener('pointerup',end);rail.addEventListener('pointercancel',end);rail.addEventListener('lostpointercapture',end);
    rail.addEventListener('click',e=>{if(dragged){e.stopImmediatePropagation();e.preventDefault();dragged=false;}},true);
    rail.addEventListener('dragstart',e=>e.preventDefault());
    rail.addEventListener('touchend',touchHold,{passive:true});rail.addEventListener('wheel',touchHold,{passive:true});
    rail.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();touchHold();advance(e.key==='ArrowRight'?1:-1);}});
    rail.addEventListener('focusin',e=>{touchHold();const card=e.target.closest('.loop-item');if(!pointer&&e.target.matches(':focus-visible')&&card&&!card.dataset.loopCopy)jump(n+Number(card.dataset.loopIndex),'instant');});
    const syncCardWidth=()=>{if(opts.depth)rail.style.setProperty('--loop-card-width',rail.clientWidth+'px');};
    const initialize=()=>{if(!rail.clientWidth)return;syncCardWidth();jump(n,'instant');initialized=true;};
    requestAnimationFrame(initialize);
    // Width changes preserve the item, not raw scroll pixels.
    let oldWidth=0;if('ResizeObserver'in window)new ResizeObserver(()=>{if(!rail.clientWidth||oldWidth===rail.clientWidth)return;oldWidth=rail.clientWidth;syncCardWidth();clearTimeout(settle);jump(n+modulo(active,n),'instant');initialized=true;}).observe(rail);
    if('IntersectionObserver'in window)new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(visible&&!initialized)initialize();schedule();},{threshold:.08}).observe(rail);else{visible=true;schedule();}
    setAuto(!reduce);render(n);
  }
  document.querySelectorAll('.product-marquee').forEach(rail=>{
    const track=rail.querySelector('.product-marquee-track'),group=track?.querySelector('.product-marquee-group');
    if(!track||!group)return;
    init(rail,track,[...group.querySelectorAll('.product-card')],{kind:'product-loop',interval:3000,depth:document.body.classList.contains('home-page')});
  });
  const quote=document.querySelector('.testimonial-marquee'),qtrack=quote?.querySelector('.testimonial-track');
  if(quote&&qtrack)init(quote,qtrack,[...qtrack.querySelectorAll('article')],{kind:'testimonial-loop',interval:3700});
  const world=document.querySelector('[data-world-rail]');
  if(world){const panels=[...world.querySelectorAll('.world-tile')],track=document.createElement('div');world.replaceChildren(track);init(world,track,panels,{kind:'world-loop',interval:3500,controls:document.querySelector('[data-world-controls]'),nav:[...document.querySelectorAll('[data-world]')]});}
})();
