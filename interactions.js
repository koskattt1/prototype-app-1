/* The host always commits the new state first. No game logic waits for an animation. */
(() => {
  const lib = window.anime;
  if (!lib) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const active = new Set();
  const app = () => document.querySelector('.stage .app');
  function run(el, options) {
    if (!el || reduced.matches) return;
    const animation = lib.animate(el, {
      duration: 250, ease: 'outCubic', ...options,
      onComplete(self) {
        active.delete(self);
        if (el.classList.contains('departing')) el.remove();
        else lib.utils.cleanInlineStyles(self);
      }
    });
    active.add(animation);
  }
  function finish() {
    for (const animation of [...active]) animation.complete();
    active.clear();
  }
  reduced.addEventListener?.('change', finish);
  const isDeal = action => ['start','next','skip'].includes(action) || action.startsWith('draw');
  function capture(action) {
    if (reduced.matches) return;
    const root = app();
    if (!root) return;
    const tab = root.querySelector('.feedHeader [aria-pressed=true]');
    const state = {tab:tab && [tab.offsetLeft,tab.offsetWidth]};
    if (action==='undo'||action==='next'||action==='skip'||action==='shuffle') {
      const previous = root.querySelector('.scroll > .card,.scroll > .letter');
      if (previous) {
        const box=previous.getBoundingClientRect(), frame=root.getBoundingClientRect();
        const scale=frame.width/root.offsetWidth;
        const clone=previous.cloneNode(true);
        clone.style.translate='';clone.classList.add('departing');
        clone.inert=true;
        clone.setAttribute('aria-hidden','true');
        Object.assign(clone.style, {
          position:'absolute',left:(box.x-frame.x)/scale+'px',top:(box.y-frame.y)/scale+'px',
          width:box.width/scale+'px',height:box.height/scale+'px',margin:'0',
          pointerEvents:'none',zIndex:3,transformOrigin:'50% 95%'
        });
        state.clone=clone;
      }
    }
    return state;
  }
  function play(action, previous) {
    if (!previous || reduced.matches) return;
    const root = app(), find = selector => root.querySelector(selector);
    if (action.startsWith('filter') && previous.tab) {
      const tab=find('.feedHeader [aria-pressed=true]');
      const line=document.createElement('span');
      line.className='movingLine';
      tab.append(line);
      run(line,{x:[previous.tab[0]-tab.offsetLeft,0],scaleX:[previous.tab[1]/tab.offsetWidth,1],duration:290,ease:'outQuart'});
      run(find('.reel'),{opacity:[.55,1],duration:200});
    }
    if(action==='undo'){
      if(previous.clone){
        root.append(previous.clone);
        run(previous.clone,{x:root.clientWidth,rotate:9,opacity:[1,0],duration:235,ease:'outQuad'});
      }
      run(find('.scroll > .card'),{x:[-root.clientWidth*.68,0],rotate:[-7,0],opacity:[.55,1],duration:330,ease:'outQuart'});
      run(find('.progress>div'),{scaleX:[1+100/Number(find('.progress').dataset.count)/parseFloat(find('.progress>div').style.width),1],duration:300});
    }
    if (isDeal(action)||action==='shuffle') {
      const card=find('.card,.letter'),choices=root.querySelectorAll('.choice');
      if (previous.clone && (card||choices.length)) {
        const dir=action==='skip'?-1:1;
        root.append(previous.clone);
        run(previous.clone,{x:dir*root.clientWidth*.86,y:-32,rotate:dir*13,opacity:[1,0],duration:205,ease:'inQuad'});
      }
      if (card) {
        const dir=action==='draw1'?-1:1;
        run(card,{scale:[.934,1],y:[22,0],rotate:[dir*2.7,0],opacity:[.45,1],duration:315,ease:'outQuart'});
      }
      choices.forEach((choice,i)=>run(choice,{scale:[.965,1],y:[18,0],delay:i*42,duration:280}));
      const fill=find('.scroll>.progress>div');
      if (fill && !action.startsWith('draw')) {
        const progress=parseFloat(fill.style.width);
        run(fill,{scaleX:[Math.max(0,1-100/Number(fill.parentElement.dataset.count)/progress),1],duration:300});
      }
    }
    if(action==='fav'){
      const heart=find('[data-a=fav]');
      if(heart)run(heart.querySelector('svg'),{scale:[.62,1],ease:heart.classList.contains('on')?'outBack(3.2)':'outCubic',duration:340});
    }
    if(action.startsWith('tab')) run(find('nav .on img'),{scale:[.75,1],duration:280,ease:'outBack(2.4)'});
    if(action.startsWith('tier')) run(find('.offers [aria-pressed=true] i'),{scale:[.48,1],duration:280,ease:'outBack(2)'});
    if(action.startsWith('medal')) run(find('.focusGem img'),{scale:[.84,1],rotate:[-7,0],ease:'outBack(1.6)',duration:400});
    if(root.classList.contains('page-pay')&&!action.startsWith('tier')){
      root.querySelectorAll('.offers button').forEach((el,i)=>run(el,{y:[14,0],opacity:[.45,1],delay:45*i}));
    }
    if(action==='send'||action==='purchase')run(find('.receipt>span'),{scale:[.6,1],duration:380,ease:'outBack(1.8)'});
  }
  function expand(root) {
    if (reduced.matches) return;
    const preview=root.querySelector('.peek');
    if(preview)run(preview,{opacity:[0,1],y:[8,0],duration:250});
  }
  function reward(box){
    if(reduced.matches)return;

    run(box.querySelector('.jewel'),{scale:[.5,1],rotate:[-18,0],ease:'outBack(2)',duration:410});

  }
  // Drive the depth and the indicator from native snap scrolling, including reversals.
  function tour(track,position){
    const steps=track.nextElementSibling;
    const phase=Math.sin(Math.PI*(position%1));
    steps.classList.toggle('tracking',!reduced.matches);
    steps.style.setProperty('--offset',position*40+'px');
    steps.style.setProperty('--stretch',1+.6*phase);
    Array.from(track.children).forEach((page,i)=>{
      const d=reduced.matches?0:Math.max(-1,Math.min(1,i-position));
      const t=Math.abs(d);
      const phone=page.querySelector('.device');
      phone.style.transform=d?'perspective(720px) translateX('+(-d*24)+'%) rotateY('+(-36*d)+'deg) rotate('+((i===1?4:-5)+d*13)+'deg) scale('+(1-.24*t)+')':'';
      phone.style.opacity=1-.77*t;
      page.querySelectorAll('.previewArt span').forEach((label,j)=>{
        const lift=Math.sin(t*Math.PI)*(j?24:-20);
        label.style.translate=d?(d*(j?42:66))+'px '+lift+'px':'';
        label.style.opacity=Math.max(0,1-t*1.65);
      });
      page.querySelectorAll('h1,p').forEach((text,j)=>{
        text.style.transform=d?'translateX('+(-d*(j?18:10))+'%)':'';
        text.style.opacity=Math.max(0,1-t*1.4);
      });
    });
  }
  window.iskraMotion={capture,play,reward,expand,tour};
})();
