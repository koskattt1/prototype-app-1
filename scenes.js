(() => {
  // Coordinates use the original artwork, normalized to 100 x 100.
  const scenes = {
    0: ['snow', [77,39,7],[79,23,4],[89,29,4]],
    1: ['fire', [55,38,14],[26,31,6]],
    2: ['glint', [85,38,10],[55,51,10]],
    3: ['motes', [67,28,8],[50,46,16]],
    4: ['stars', [80,19,7],[44,39,9]],
    6: ['cafe', [34,18,8],[84,20,5],[49,40,6]],
    7: ['stage', [50,3,7],[50,47,19]],
    8: ['glint', [37,39,15],[70,48,4]],
    9: ['music', [32,19,6],[76,33,6]],
    10:['lake', [57,15,7],[50,49,10]],
    11:['snow', [31,19,7],[70,27,6],[88,32,5]],
    12:['stars', [48,30,17],[87,15,7]],
    13:['snow', [80,48,10],[57,54,9]],
    14:['snow', [17,41,9],[79,19,17]],
    15:['magic', [66,20,7],[74,26,4],[78,48,5]]
  };
  const tau=Math.PI*2, period=12000, {sin,cos}=Math;
  const frac=n=>n-Math.floor(n);
  function paint(c,id,w,h,time){
    const [kind,...lights]=scenes[id], t=frac(time/period), a=t*tau;
    const ratio=id<5 ? .5 : 9/16, stretch=w/h>=.45&&w/h<=.55;
    const W=stretch?w:Math.max(w,h*ratio), H=stretch?h:W/ratio;
    c.clearRect(0,0,w,h);
    c.save();
    c.translate((w-W)/2,(h-H)/2);
    c.scale(W/100,W/100);
    const y=v=>v*H/W;
    function glow(x,b,r,alpha,color='255,173,66',scale=1){
      c.save(); c.translate(x,y(b)); c.scale(1,scale);
      const g=c.createRadialGradient(0,0,0,0,0,r);
      g.addColorStop(0,'rgba('+color+','+alpha+')');g.addColorStop(1,'rgba('+color+',0)');
      c.fillStyle=g;c.fillRect(-r,-r,r*2,r*2);c.restore();
    }
    function point(x,b,r,alpha,star=false,warm=false){
      c.globalAlpha=alpha;c.fillStyle=warm?'#ffde90':'#eff8ff';c.beginPath();
      if(star){
        for(let i=0;i<8;i++){
          const d=i%2?r*.24:r;
          c.lineTo(x+d*cos(i*tau/8),y(b)+1.4*d*sin(i*tau/8));
        }
      }else c.arc(x,y(b),r,0,tau);
      c.fill();c.globalAlpha=1;
    }
    c.globalCompositeOperation='lighter';
    lights.forEach(([x,b,r],i)=>{
      const pulse=kind==='fire'&&!i ? .12*sin(23*a)+.06*cos(39*a):0;
      glow(x,b,r,.23+.08*sin(3*a+2*i+(kind==="motes" ? 1.29 : 0))+.045*cos(5*a-i+(kind==="motes" ? 1.29 : 0))+pulse);
    });
    // Distance layers have integer travel counts. Wrap only when invisible.
    const snowy=['snow','cafe','lake','fire'].includes(kind);
    for(let i=0;i<(snowy?48:24);i++){
      const depth=i%3, seed=i*17.23+id*3.71;
      const p=frac(t*(1+depth)+seed*.173), fade=sin(Math.PI*p)**2;
      const x=frac(seed)*100+sin(a*(depth+1)+seed)*2.5;
      if(snowy){
        const b=65*p;
        const veil=1-.8*Math.exp(-(((x-50)/20)**2+((b-35)/12)**2));
        point(x,b,.16+depth*.12,veil*fade*(.35+.1*depth));
      }else{
        const b=frac(seed*3.67)*49+sin(a+seed)*1.3;
        point(x,b,kind==='stars'&&i%4===0?1.05:.24,fade*.65,kind==='stars'&&i%4===0,kind!=='stars');
      }
    }
    if(kind==='fire'||kind==='magic'){
      for(let i=0;i<15;i++){
        const p=frac(t*(4+i%3)+i*.618), f=sin(Math.PI*p)**2;
        const x=(id===1?55:47)+sin(i*41+p*5)*(2+p*9), b=(id===1?39:31)-p*22;
        glow(x,b,1.3,.28*f);point(x,b,id===1?.28:.93,f,id===15,true);
      }
    }
    if(kind==='cafe'){
      for(let i=0;i<18;i++){
        const p=frac(t*4+i/18),x=49+1.6*sin(8*p-a*2);
        glow(x,38-10*p,.7+p*1.6,.105*sin(Math.PI*p)**2,'255,226,194');
      }
    }
    if(id===0||kind==='lake'||kind==='cafe'){
      for(let i=0;i<18;i++){
        const x=(id===0?77:50)+sin(i*78)*10+cos(a*2+i)*1.4;
        glow(x,(id===0?46:51)+i*.52,1.9+i%3,.29*(.5+.5*sin(a*4+i*8))**2,'255,196,118',.085);
      }
    }
    if(kind==='glint'||kind==='music'||kind==='magic'){
      const highlights=({2:[[41,19],[58,30],[63,41]],8:[[33,24],[25,34],[66,46]],9:[[33,17],[56,20],[78,30]],15:[[66,19],[74,25],[79,47]]})[id];
      highlights.forEach(([x,b],i)=>{
        const f=(.5+.5*cos(a*2+i*tau/3))**10;
        glow(x,b,4,.34*f);point(x,b,2.1*f,f,true);
      });
    }
    if(kind==='stage'||kind==='music'){
      const x=50+sin(a*2)*16;
      glow(x,46,22,.15,'255,188,126',.16);
      const beam=c.createLinearGradient(0,0,0,y(46));
      beam.addColorStop(0,'rgba(255,214,155,.14)');beam.addColorStop(1,'rgba(255,214,155,0)');
      c.fillStyle=beam;c.beginPath();c.moveTo(48,0);c.lineTo(52,0);
      c.lineTo(x+19,y(46));c.lineTo(x-19,y(46));c.fill();
    }
    c.restore();
  }
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const active=new Map();
  let frame=0,last=-Infinity;
  function tick(now){
    frame=0;
    if(document.hidden||motion.matches||!active.size)return;
    if(now-last>=32){
      last=now;
      for(const [el,c] of active){
        const w=el.clientWidth,h=el.clientHeight;
        if(!w||!h)continue;
        const d=Math.min(devicePixelRatio,1.5);
        if(c.canvas.width!==Math.round(w*d)||c.canvas.height!==Math.round(h*d)){
          c.canvas.width=Math.round(w*d);c.canvas.height=Math.round(h*d);
        }
        c.setTransform(d,0,0,d,0,0);
        paint(c,+el.dataset.reel,w,h,now);
      }
    }
    frame=requestAnimationFrame(tick);
  }
  function wake(){if(!frame)frame=requestAnimationFrame(tick)}
  function drop(el){active.get(el)?.canvas.remove();active.delete(el)}
  const observer=new IntersectionObserver(entries=>{
    for(const {target:el,isIntersecting} of entries){
      if(!isIntersecting||!el.isConnected||motion.matches){drop(el);continue}
      if(active.has(el))continue;
      const canvas=document.createElement('canvas'),c=canvas.getContext('2d');
      if(!c)continue;
      canvas.setAttribute('aria-hidden','true');
      canvas.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:-1';
      el.prepend(canvas);active.set(el,c);
    }
    wake();
  });
  function bind(){
    observer.disconnect();active.forEach((_,el)=>drop(el));
    if(!motion.matches)document.querySelectorAll('.stage .page-home .reel[data-reel]').forEach(el=>observer.observe(el));
  }
  window.bindScenes=bind;
  motion.addEventListener('change',bind);
  document.addEventListener('visibilitychange',wake);
  bind();
})();
