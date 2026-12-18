const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine=matchMedia('(hover:hover) and (pointer:fine)').matches;

/* menu fullscreen */
const nav=$('nav'),menuBtn=$('.menu-btn');
menuBtn?.addEventListener('click',()=>{const open=nav.classList.toggle('open');
 menuBtn.setAttribute('aria-expanded',open);menuBtn.textContent=open?'×':'☰';menuBtn.setAttribute('aria-label',open?'Fechar menu':'Abrir menu');
 document.body.style.overflow=open?'hidden':''});
nav?.addEventListener('click',e=>{if(e.target.closest('a')){nav.classList.remove('open');
 menuBtn?.setAttribute('aria-expanded','false');if(menuBtn){menuBtn.textContent='☰';menuBtn.setAttribute('aria-label','Abrir menu')};document.body.style.overflow=''}});

/* tema claro/escuro lembrado */
const savedTheme=localStorage.getItem('tema');if(savedTheme)document.documentElement.dataset.theme=savedTheme;
const themeBtn=$('#theme');
const atualizarTema=()=>{const escuro=document.documentElement.dataset.theme==='dark';
 if(!themeBtn)return;
 themeBtn.querySelector('.theme-icon').textContent=escuro?'☾':'☀';
 themeBtn.querySelector('.theme-label').textContent=escuro?'Escuro':'Claro';
 themeBtn.setAttribute('aria-pressed',escuro);
 themeBtn.setAttribute('aria-label',escuro?'Tema atual: escuro. Toque para usar o tema claro':'Tema atual: claro. Toque para usar o tema escuro')};
atualizarTema();
themeBtn?.addEventListener('click',()=>{const d=document.documentElement.dataset.theme==='dark'?'light':'dark';
 document.documentElement.dataset.theme=d;localStorage.setItem('tema',d);atualizarTema()});
/* nome reativo: cursor no desktop, toque e rolagem no celular, respiro sempre visível */
const letras=$$('h1 .letra');const readout=$('.readout b');
let pointer={x:-9999,y:-9999,ativo:false},scrollK=0,lastScrollY=scrollY;
addEventListener('pointermove',e=>{pointer={x:e.clientX,y:e.clientY,ativo:true}},{passive:true});
addEventListener('pointerdown',e=>{pointer={x:e.clientX,y:e.clientY,ativo:true}},{passive:true});
addEventListener('touchmove',e=>{const t=e.touches[0];if(t)pointer={x:t.clientX,y:t.clientY,ativo:true}},{passive:true});
function pintarNome(tempo){
 if(letras.length&&!document.hidden){
  const hero=$('.hero');const hr=hero?hero.getBoundingClientRect():null;if(hr&&(hr.bottom<0||hr.top>innerHeight)){requestAnimationFrame(pintarNome);return}
  const progresso=hr?Math.min(1,Math.max(0,-hr.top/Math.max(1,hr.height*.7))):0;
  let maior=0;
  letras.forEach((l,i)=>{
   const r=l.getBoundingClientRect();
   const d=Math.hypot(pointer.x-(r.left+r.width/2),pointer.y-(r.top+r.height/2));
   const perto=pointer.ativo?Math.max(0,1-d/240):0;
   const onda=.5+.5*Math.sin(progresso*Math.PI*2.2-i*.55);
   const respiro=reduced?0:.5+.5*Math.sin(tempo/900-i*.45);
   const k=Math.min(1,Math.max(perto,progresso*.85*onda+.28*respiro*(1-progresso)));
   maior=Math.max(maior,k);
   l.style.transform=`translateY(${(-12*k).toFixed(1)}px) scale(${(1+.14*k).toFixed(3)}) rotate(${(-2.5*k).toFixed(2)}deg)`;
   /* Vanelli itálica tem peso fixo: variar o eixo nela alarga a palavra e quebra a linha do hero (CLS) */
   if(!l.parentElement.matches('.palavra:nth-child(2)'))l.style.fontVariationSettings=`"wght" ${Math.round(480+440*k)}, "opsz" ${Math.round(40+104*k)}`;
   l.style.color=k>.55?(document.documentElement.dataset.theme==='dark'?'var(--blush)':'var(--roseprof)'):'';
  });
  if(readout)readout.textContent=`peso ${Math.round(480+440*maior)} · respiro ${Math.round(40+104*maior)}`;
 }
 requestAnimationFrame(pintarNome)}
requestAnimationFrame(pintarNome);

/* parallax fantasma, marquee entorta com velocidade, floats somem perto de controles */
let lastY=scrollY,vel=0;
addEventListener('scroll',()=>{vel=scrollY-lastY;lastY=scrollY;document.body.classList.toggle('scrolled',scrollY>600);
 $$('.ghost').forEach(g=>g.style.transform=`translateX(${-Math.min(36,scrollY*.04)}px)`);
 $$('.marquee .mq-track').forEach(m=>m.style.setProperty('--mq-skew',`${Math.max(-6,Math.min(6,-vel*.3))}deg`));
 const perto=$$('.testdrive,.demo-id,form,.biz-card,.demo-controles').some(el=>{const r=el.getBoundingClientRect();
  return r.top<innerHeight&&r.bottom>innerHeight-140});
 document.body.classList.toggle('hide-floats',perto);
},{passive:true});

/* reveals com trava de segurança */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('on');io.unobserve(e.target)}}),{threshold:0,rootMargin:'0px 0px -8% 0px'});
$$('.reveal').forEach(el=>{io.observe(el);setTimeout(()=>el.classList.add('on'),1400)});

/* manifesto acende palavra a palavra */
$$('.manifesto').forEach(m=>{const palavras=$$('.w',m);if(!palavras.length)return;
 const pintar=()=>{const r=m.getBoundingClientRect();
  const p=Math.min(1,Math.max(0,(innerHeight*.85-r.top)/(r.height*.9)));
  palavras.forEach((w,i)=>w.classList.toggle('on',i/palavras.length<=p))};
 addEventListener('scroll',pintar,{passive:true});addEventListener('resize',pintar);pintar();
 setTimeout(()=>palavras.forEach(w=>w.classList.add('on')),6000)});

/* galeria arrastar com inércia e progresso */
$$('.drag-wrap').forEach(wrap=>{const drag=$('.drag',wrap),bar=$('.drag-bar i',wrap);if(!drag)return;
 const progresso=()=>{const max=drag.scrollWidth-drag.clientWidth;
  if(bar)bar.style.width=(max>0?18+82*(drag.scrollLeft/max):100)+'%'};
 drag.addEventListener('scroll',progresso,{passive:true});progresso();
 addEventListener('resize',progresso);addEventListener('rota',progresso);
 let down=false,startX=0,startL=0,moved=0,lastX=0,vx=0;
 drag.addEventListener('pointerdown',e=>{if(e.pointerType==='touch')return;
  down=true;moved=0;startX=lastX=e.clientX;startL=drag.scrollLeft;drag.classList.add('grabbing')});
 addEventListener('pointermove',e=>{if(!down)return;const dx=e.clientX-startX;moved=Math.max(moved,Math.abs(dx));
  vx=e.clientX-lastX;lastX=e.clientX;drag.scrollLeft=startL-dx});
 addEventListener('pointerup',()=>{if(!down)return;down=false;drag.classList.remove('grabbing');
  let v=-vx*2.2;const desliza=()=>{if(Math.abs(v)<.4)return;drag.scrollLeft+=v;v*=.94;requestAnimationFrame(desliza)};desliza()});
 drag.addEventListener('click',e=>{if(moved>8){e.preventDefault();e.stopPropagation()}},true)});

/* filtros de projetos */
$$('.filters').forEach(f=>{$$('button',f).forEach(b=>b.addEventListener('click',()=>{
 $$('button',f).forEach(x=>x.setAttribute('aria-pressed','false'));
 b.setAttribute('aria-pressed','true');const alvo=b.dataset.f;
 const escopo=f.closest('main')||document;
 $$('[data-area]',escopo).forEach(c=>c.style.display=alvo==='Todos'||c.dataset.area===alvo?'':'none')}))});

/* test drive de tons */
const TONS={rose:['#B76E79','#161312'],blush:['#E8C4C4','#161312'],vinho:['#7A3B47','#F3E9DC'],
 preto:['#161312','#F3E9DC'],bege:['#F3E9DC','#161312']};
$$('.testdrive').forEach(td=>{const card=$('.biz-card',td),nome=$('.bc-nome',td),
 input=$('.td-nome',td),slider=$('.td-intensidade',td);if(!card)return;
 $$('.tons button',td).forEach(b=>b.addEventListener('click',()=>{
  $$('.tons button',td).forEach(x=>x.setAttribute('aria-pressed','false'));
  b.setAttribute('aria-pressed','true');const[bg,fg]=TONS[b.dataset.tom]||TONS.rose;
  card.style.setProperty('--td-bg',bg);card.style.setProperty('--td-fg',fg)}));
 input?.addEventListener('input',()=>{nome.textContent=input.value.trim()||'Seu negócio aqui'});
 slider?.addEventListener('input',()=>{card.style.filter=`saturate(${slider.value}%)`});
 const inclina=e=>{const r=card.getBoundingClientRect();
  const x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;
  card.style.setProperty('--mx',(x*100)+'%');card.style.setProperty('--my',(y*100)+'%');
  if(!reduced&&fine)card.style.transform=`perspective(800px) rotateY(${(x-.5)*10}deg) rotateX(${(.5-y)*8}deg)`};
 card.addEventListener('pointermove',inclina);
 card.addEventListener('pointerleave',()=>card.style.transform='')});

/* Café Livraria fictício: muda só o palco da demonstração */
$$('.demo-id').forEach(demo=>{const palco=$('.demo-palco',demo),descricao=$('.demo-legenda p',demo),
 botoes=$$('[data-demo-estilo]',demo);if(!palco||!descricao||!botoes.length)return;
 const textos={
  editorial:'<strong>Editorial rosé.</strong> Bege clarinho, rosé, preto em detalhe e letra serifada.',
  neutro:'<strong>Neutro.</strong> Bege, marrom e preto, letra limpa e logo minimalista. Sóbrio e atemporal.',
  preto:'<strong>Preto.</strong> Preto e branco, letra forte e logo geométrica. Direto, marcante, sem enfeite.',
  vermelho:'<strong>Vermelho.</strong> Vermelho com bege e marrom, serifada clássica e logo em anel. Presença e tradição.',
  musgo:'<strong>Verde musgo.</strong> Fundo verde musgo, letra verde clarinha e logo orgânica com folha. Natureza e permanência.',
  azul:'<strong>Azul clarinho.</strong> Azul claro com branco, letra leve e logo com onda. Calma, ar e respiro.',
  colorido:'<strong>Coloridão.</strong> Laranja com roxo, letra vibrante e logo em explosão de cor. Energia e vontade de entrar.',
  kawaii:'<strong>Rosé kawaii.</strong> Rosa clarinho, branco, letra arredondada e logo fofa com coração. Doce, próximo e acolhedor.'};
 botoes.forEach(botao=>botao.addEventListener('click',()=>{
  const estilo=botao.dataset.demoEstilo;palco.dataset.estilo=estilo;
  descricao.innerHTML=textos[estilo]||textos.editorial;
  botoes.forEach(item=>item.setAttribute('aria-pressed',item===botao?'true':'false'))}))});

/* foto interativa: cor onde o dedo passa, pétalas */
$$('.foto-wrap').forEach(wrap=>{const cor=$('.foto-cor',wrap);if(!cor)return;
 let pontos=[],petalas=0,ultimo=0;
 const pintar=()=>{const grads=pontos.map(p=>`radial-gradient(circle 64px at ${p.x}% ${p.y}%, #161312 55%, transparent 72%)`);
  cor.style.webkitMaskImage=grads.join(',');cor.style.maskImage=grads.join(',')};
 const mexer=e=>{const r=wrap.getBoundingClientRect();
  const x=((e.clientX-r.left)/r.width)*100,y=((e.clientY-r.top)/r.height)*100;
  if(x<0||x>100||y<0||y>100)return;
  pontos.push({x,y});if(pontos.length>90)pontos=pontos.slice(-90);pintar();
  const agora=performance.now();
  if(!reduced&&agora-ultimo>260&&petalas<8){ultimo=agora;petalas++;
   const s=document.createElement('span');s.className='petala';s.textContent='✿';s.setAttribute('aria-hidden','true');
   s.style.left=x+'%';s.style.top=y+'%';wrap.appendChild(s);
   setTimeout(()=>{s.remove();petalas--},1650)}};
 wrap.addEventListener('pointermove',mexer);
 wrap.addEventListener('pointerdown',mexer);
 wrap.addEventListener('touchmove',e=>{const t=e.touches[0];if(t)mexer(t)},{passive:true})});

/* botões magnéticos e tilt da colagem, só desktop */
if(fine&&!reduced){
 $$('.btn').forEach(b=>{b.addEventListener('pointermove',e=>{const r=b.getBoundingClientRect();
   b.style.transform=`translate(${(e.clientX-r.left-r.width/2)*.18}px,${(e.clientY-r.top-r.height/2)*.28}px)`});
  b.addEventListener('pointerleave',()=>b.style.transform='')});
 $$('.collage figure,.hero-img').forEach(f=>{f.addEventListener('pointermove',e=>{const r=f.getBoundingClientRect();
   const x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
   f.style.transform=`perspective(800px) rotateY(${x*7}deg) rotateX(${-y*7}deg)`});
  f.addEventListener('pointerleave',()=>f.style.transform='')});
}

/* voltar ao topo */
$('.to-top')?.addEventListener('click',()=>scrollTo({top:0,behavior:reduced?'auto':'smooth'}));

/* formulário monta mensagem do WhatsApp */
$('#msgForm')?.addEventListener('submit',e=>{e.preventDefault();const f=new FormData(e.target);
 const t=`Olá, Eduarda! Sou ${f.get('nome')}. Preciso de ${f.get('servico')}. ${f.get('detalhes')}`;
 location.href='https://wa.me/5541995949369?text='+encodeURIComponent(t)});

/* popup WhatsApp discreto */
(()=>{const popup=$('#waPopup');if(!popup||sessionStorage.getItem('wa-popup-fechado'))return;
 let mostrado=false;const mostrar=()=>{if(mostrado||scrollY<900)return;mostrado=true;popup.hidden=false;document.body.classList.add('wa-aberto')};
 addEventListener('scroll',mostrar,{passive:true});
 $('.wa-fechar',popup)?.addEventListener('click',()=>{popup.hidden=true;document.body.classList.remove('wa-aberto');sessionStorage.setItem('wa-popup-fechado','1')})})();

/* roteador da prévia em arquivo único (só age se houver .page) */
const paginas=$$('.page');
if(paginas.length){
 const mostrar=()=>{const rota=(location.hash.replace(/^#\/?/,'')||'').replace(/\/$/,'');
  const alvo=paginas.find(p=>p.dataset.rota===rota)||paginas.find(p=>p.dataset.rota==='404')||paginas[0];
  paginas.forEach(p=>p.classList.toggle('ativa',p===alvo));
  document.title=alvo.dataset.titulo||document.title;
  scrollTo(0,0);dispatchEvent(new Event('rota'));
  $$('.reveal',alvo).forEach(el=>setTimeout(()=>el.classList.add('on'),1200))};
 addEventListener('hashchange',mostrar);mostrar();
}
