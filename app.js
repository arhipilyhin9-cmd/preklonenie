(()=>{'use strict';
/* цена участка: только цены из товаров группы, ничего не додумываем */
const rub=n=>String(n).replace(/\B(?=(\d{3})+$)/g,'\u00a0')+'\u00a0₽';
const calc=(c,{s,f,u})=>{
  const S=c.sites.find(x=>x.id===s)||c.sites[0],F=c.forms.find(x=>x.id===f)||c.forms[0],none=!F.p,low=!none&&F.h<=c.ust.h,rows=[];
  if(S.p)rows.push(['Площадка '+S.n+', гранитная плитка на бетоне',S.p,S.t+' 60 на 60 см, чёрный габбро-диабаз, бетон с арматурой, торцы облицованы']);
  if(!none)rows.push(['Памятник '+(/^[А-Я] \d/.test(F.n)?F.n:F.n[0].toLowerCase()+F.n.slice(1))+', '+F.r,F.p,'стела, тумба под ней, каменный цветник, портрет, имя и даты, доставка']);
  if(low&&u)rows.push(['Установка памятника',c.ust.p,'']);
  const sum=rows.reduce((a,r)=>a+r[1],0);
  return{S,F,none,low,rows,sum,text:'Расчёт участка с сайта:\n'+rows.map(r=>r[0]+': '+rub(r[1])).join('\n')+(none?'\nБез памятника':low?(u?'':'\nБез установки'):'\nУстановку посчитать отдельно')+'\nВместе: '+rub(sum)}
};

const D={"sites":[{"id":"n","n":"Без площадки","p":0,"k":"Без площадки"},{"id":"s","n":"1,2 на 0,6 м","p":50000,"vk":14983081,"w":"1,2 м","d":"0,6 м","t":"2 плитки","k":"1,2×0,6 м"},{"id":"m","n":"1,2 на 1,8 м","p":100000,"vk":14982944,"w":"1,2 м","d":"1,8 м","t":"6 плиток","k":"1,2×1,8 м"},{"id":"l","n":"1,8 на 2,4 м","p":200000,"vk":14982949,"w":"1,8 м","d":"2,4 м","t":"12 плиток","k":"1,8×2,4 м"}],"forms":[{"id":"v33","n":"В 33","b":"В 33","r":"120×60×7 см","h":120,"p":71600,"vk":10891444},{"id":"ps","n":"Прямой, серый гранит","b":"Серый","r":"100×50×5 см","h":100,"p":29600,"vk":10901002},{"id":"pr","n":"Прямой, чёрный гранит","b":"Чёрный","r":"100×50×5 см","h":100,"p":48600,"vk":10900995},{"id":"v8","n":"В 8","b":"В 8","r":"100×50×5 см","h":100,"p":52600,"vk":10889850},{"id":"v16","n":"В 16","b":"В 16","r":"100×50×5 см","h":100,"p":57800,"vk":10891255},{"id":"v21","n":"В 21","b":"В 21","r":"100×50×5 см","h":100,"p":57800,"vk":10891293},{"id":"v38","n":"В 38","b":"В 38","r":"110×50×7 см","h":110,"p":62700,"vk":10891502},{"id":"v52","n":"В 52","b":"В 52","r":"110×50×7 см","h":110,"p":64400,"vk":10891606},{"id":"none","n":"Без памятника","b":"Без памятника","p":0}],"ust":{"p":9000,"h":100,"vk":1574090},"start":{"s":"l","f":"v33"},"do":[{"id":"d1","t":"Участок под деревьями","l":["залили бетонное основание с арматурой","уложили керамогранит","поставили памятник с цветником и новую скамейку","покрасили ограду"]},{"id":"d2","t":"Большой участок в лесу","l":["залили бетонное основание с арматурой","оставили два места на будущее","уложили керамогранит","поставили памятник с цветником"]},{"id":"d3","t":"Семейный участок","l":["спилили дерево","убрали старую ограду, стол и скамейку","сняли два прежних памятника","залили основание и уложили керамогранит","поставили семейный памятник с цветниками"]}],"geo":{"pc":{"r":3.124491456468674,"q":[0.53663,0.15069,0.58637,0.51499],"fl":[0.51043,0.53148]},"mb":{"r":0.7206703910614525,"q":[0.41955,0.43057,0.58045,0.70234],"fl":[0.33467,0.71477]}},"alt":"Участок в сосновом лесу: чёрный памятник на гранитной площадке *, лампада, ваза, щебень и чёрная ограда","vk":"https://vk.me/club165057862"},$=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],root=document.documentElement;
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches,mouse=matchMedia('(hover:hover) and (pointer:fine)').matches;root.classList.remove('nojs');

/* обложка: площадка, имя на камне, сумма */
const st={s:D.start.s,f:D.start.f,u:true},sc=$('.sc'),box=$('#box'),km=$('#km'),nf=$('#nf'),hero=$('#sborka'),mob=matchMedia('(max-width:1000px)'),por=matchMedia('(max-width:1000px) and (max-aspect-ratio:1/1)');let shown=st.s,run=0;
const cap=t=>t.trim().replace(/\s+/g,' ').replace(/(^|[ -])([а-яёa-z])/g,(m,a,b)=>a+b.toUpperCase());
/* рамка поверх кадра повторяет object-fit: cover, в ней имя и отсвет свечи */
const lay=()=>{const h1=$('#h-top'),wd=$('b',h1);h1.style.fontSize='';wd.style.cssText='white-space:nowrap;max-width:none';const ww=wd.offsetWidth;wd.style.cssText='';if(ww>h1.clientWidth)h1.style.fontSize=`calc(9.85vw*${(h1.clientWidth/ww*.995).toFixed(3)})`;
  const m=por.matches,g=D.geo[m?'mb':'pc'],w=sc.clientWidth,h=sc.clientHeight,W=Math.max(w,h*g.r),H=W/g.r,q=g.q;box.style.cssText=`left:${(w-W)/2}px;top:${(h-H)*(m?.7:.35)}px;width:${W}px;height:${H}px`;
  const kw=(q[2]-q[0])*W;km.style.cssText=`left:${q[0]*100}%;top:${(q[1]+(q[3]-q[1])*.21)*100}%;width:${kw}px`;$('#og').style.cssText=`left:${g.fl[0]*100}%;top:${g.fl[1]*100}%;width:${m?9:6.75}%`;
  const v=cap(nf.value);km.classList.toggle('ob',!v);km.replaceChildren(...(v||'Фамилия Имя Отчество').split(' ').slice(0,4).map((t,i)=>{const e=document.createElement(i?'span':'b');e.textContent=t;e.style.fontSize=Math.min(kw*(i?.135:.17),kw*.86/(t.length*.56))+'px';if(!i)e.style.marginBottom=kw*.03+'px';return e}));
  /* при очень крупном шрифте заголовок доходит до камня, тогда образец надписи прячем */
  const k=km.getBoundingClientRect(),tw=document.createTreeWalker($('.tx'),4),rg=document.createRange();let hit=false;while(tw.nextNode()){rg.selectNodeContents(tw.currentNode);for(const r of rg.getClientRects())if(r.width&&r.right>k.left&&r.left<k.right&&r.bottom>k.top+2&&r.top<k.bottom)hit=true}km.style.visibility=hit?'hidden':''};
const li=x=>{const l=document.createElement('li'),a=document.createElement('div'),b=document.createElement('b'),c=document.createElement('span'),e=document.createElement('em');b.textContent=x[0].replace(', гранитная плитка на бетоне','');c.textContent=x[2];e.textContent=typeof x[1]==='number'?rub(x[1]):x[1];a.append(b,c);l.append(a,e);return l};
const draw=()=>{const r=calc(D,st);
  $$('[data-s]').forEach(b=>{const on=b.dataset.s===st.s;b.setAttribute('aria-checked',on);b.tabIndex=on?0:-1});
  $('#rows').replaceChildren(...r.rows.map(li),li(['Установка памятника','отдельно','памятник выше метра, считаем по месту']));
  for(const q of['#sum','#sum2','#sts'])$(q).textContent=rub(r.sum);$('#stt').textContent=r.S.k+' + '+r.F.b;
  if(st.s===shown)return;const was=shown,id=++run,old=$$('.sc picture').pop(),n=old.cloneNode(true),im=$('img',n);
  for(const e of[$('source',n),im])e.srcset=e.srcset.replaceAll(`-${was}-`,`-${st.s}-`);im.src=im.getAttribute('src').replace(`-${was}-`,`-${st.s}-`);im.alt=D.alt.replace('*',r.S.n);im.removeAttribute('fetchpriority');shown=st.s;n.style.opacity=0;old.after(n);
  const set=()=>{if(id!==run){n.remove();return}n.offsetWidth;n.style.opacity=1;setTimeout(()=>$$('.sc picture').forEach(p=>{if(p!==n&&p.compareDocumentPosition(n)&4)p.remove()}),520)};im.decode?im.decode().then(set,set):(im.onload=im.onerror=set)};
draw();lay();if(document.fonts)document.fonts.load('40px Pryamoy','Фамилия').then(lay,lay);
if('ResizeObserver'in window)new ResizeObserver(lay).observe(sc);else addEventListener('resize',lay);por.addEventListener('change',lay);
nf.addEventListener('input',lay);nf.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();nf.blur()}});
/* на телефоне, пока пишут имя, поле стоит сразу под кадром: камень виден над клавиатурой */
const vv=window.visualViewport;let ft=0;const near=()=>{if(!hero.classList.contains('pishet'))return;const r=nf.getBoundingClientRect(),h=vv?vv.height+vv.offsetTop:innerHeight;scrollTo({top:Math.max(0,scrollY+r.bottom+16-h),behavior:'auto'})};
nf.addEventListener('focus',()=>{clearTimeout(ft);if(mob.matches&&!mouse){hero.classList.add('pishet');setTimeout(near,320)}});nf.addEventListener('blur',()=>{ft=setTimeout(()=>hero.classList.remove('pishet'),260)});if(vv)vv.addEventListener('resize',()=>setTimeout(near,60));
$$('[role=radiogroup]').forEach(g=>g.addEventListener('keydown',e=>{const d={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[e.key];if(!d)return;const b=$$('[role=radio]',g),i=b.indexOf(document.activeElement);if(i<0)return;e.preventDefault();const n=b[(i+d+b.length)%b.length];n.focus();n.click()}));
/* два других размера грузим, когда страница уже открылась */
addEventListener('load',()=>setTimeout(()=>{const w=por.matches?(innerWidth*devicePixelRatio>780?1290:780):Math.max(innerWidth,sc.clientHeight*D.geo.pc.r)*devicePixelRatio>2560?3840:2560;for(const x of D.sites)if(x.p&&x.id!==st.s)(new Image).src=`img/n-${por.matches?'mb':'sh'}-${x.id}-${w}.webp`},1200));
/* строка снизу на телефоне: появляется после обложки, прячется, когда рядом своя кнопка */
if('IntersectionObserver'in window){const bar=$('#stroka'),on=new Set,o=new IntersectionObserver(e=>{e.forEach(x=>x.isIntersecting?on.add(x.target):on.delete(x.target));const h=on.size>0;bar.classList.toggle('on',!h);bar.setAttribute('aria-hidden',h);$('a',bar).tabIndex=h?-1:0});[$('#sborka'),...$$('main .btn,.end')].forEach(x=>o.observe(x))}

/* было и стало */
const sl=$('#sl'),rng=$('#rng'),pos=v=>{sl.style.setProperty('--x',v+'%');$('.tag.a').style.opacity=v<14?0:1;$('.tag.b').style.opacity=v>86?0:1};let cur=D.do[0],touched=false;
rng.addEventListener('input',()=>{touched=true;pos(rng.value)});
$$('#prs button').forEach((b,i)=>b.addEventListener('click',()=>{cur=D.do[i];$$('#prs button').forEach(x=>x.setAttribute('aria-pressed',x===b));for(const[id,k]of[['af','b'],['bf','a']]){const m=$('#'+id);m.srcset=`img/${cur.id}${k}-720.webp 720w, img/${cur.id}${k}-1180.webp 1180w`;m.src=`img/${cur.id}${k}-1180.webp`;m.alt=(k==='a'?'До работ: ':'После работ: ')+cur.t.toLowerCase()}
  $('#did').replaceChildren(...cur.l.map(t=>{const l=document.createElement('li');l.textContent=t;return l}));rng.value=50;pos(50)}));
if(!calm&&'IntersectionObserver'in window){const o=new IntersectionObserver(e=>{if(!e[0].isIntersecting)return;o.disconnect();const go=()=>{const t0=performance.now(),T=1700;const f=t=>{if(touched)return;const k=Math.min(1,(t-t0)/T),q=k<.5?2*k*k:1-(-2*k+2)**2/2;const v=88-q*42;pos(v);rng.value=v;if(k<1)requestAnimationFrame(f)};requestAnimationFrame(f)};const m=$('#bf');m.complete?go():m.addEventListener('load',go,{once:true})},{threshold:.45});o.observe(sl)}

/* каталог */
const rows=$$('#pamyatniki .row'),chips=$$('#chips button');const show=i=>{rows.forEach((r,k)=>r.hidden=k!==i);chips.forEach((c,k)=>c.setAttribute('aria-pressed',k===i))};chips.forEach((c,i)=>{c.addEventListener('click',()=>show(i));for(const e of['focus','click'])c.addEventListener(e,()=>c.scrollIntoView({block:'nearest',inline:'nearest',behavior:calm?'auto':'smooth'}))});show(0);

/* окна */
const open=d=>{if(d.open)return;const bar=innerWidth-root.clientWidth;d.showModal();root.style.overflowY='hidden';if(bar)document.body.style.paddingRight=bar+'px'};
$$('dialog').forEach(d=>{let out=false;const off=e=>{const r=d.getBoundingClientRect();return e.target===d&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)};
  d.addEventListener('pointerdown',e=>{out=off(e)});d.addEventListener('close',()=>{if($('dialog[open]'))return;root.style.overflowY='';document.body.style.paddingRight=''});
  d.addEventListener('click',e=>{if(out&&off(e)||e.target.closest('[data-close]')||e.target.closest('a[href^="#"]'))d.close()})});
const menu=$('#menu'),ask=$('#ask'),askf=$('#askf'),msg=$('#msg'),askn=$('#askn'),note0=askn.textContent,modal=!!menu.showModal;if(!modal)$('.burger').style.display='none';
let topic='',failed=false;
const text=()=>{const v=k=>askf[k].value.trim().replace(/\s+/g,' '),w=v('who'),a=v('where'),t=v('tel');return['Здравствуйте!'+(w?' Меня зовут '+w+'.':''),topic,a?'Участок: '+a:'',t?'Мой телефон: '+t:''].filter(Boolean).join('\n')},plain=t=>t.replace(/\u00a0/g,' ');
/* копируем до открытия ВК: после window.open страница теряет фокус и браузер запрещает запись в буфер */
const copy=t=>{const a=document.createElement('textarea'),f=document.activeElement;a.value=t;a.readOnly=true;a.style.cssText='position:fixed;top:0;left:0;opacity:0;font-size:16px';(ask.open?ask:document.body).append(a);a.select();a.setSelectionRange(0,t.length);let ok=false;try{ok=document.execCommand('copy')}catch{}a.remove();if(f)f.focus({preventScroll:true});return ok};
const order=(k,el)=>{topic=k==='calc'?calc(D,st).text+(nf.value.trim()?'\nНа камне: '+cap(nf.value):''):k==='do'?'Хочу обсудить участок, понравилась работа "'+cur.t+'".':k==='far'?'Хочу узнать про памятник и благоустройство.':k==='plitka'?'Хочу узнать про плитку или щебень на участок.':k==='ograda'?'Хочу узнать про ограду, стол или скамейку.':'Интересует '+k[0].toLowerCase()+k.slice(1);if(!modal){copy(plain(text()));location.href=D.vk;return}failed=false;const im=el&&el.matches('.card')&&$('img',el),ap=$('#askp');ap.hidden=!im;if(im){$('img',ap).src=im.currentSrc||im.src;$('p',ap).textContent=el.closest('#venki')?'Лента с надписью бесплатно. Текст надписи напишите в чате.':'В цене стела, тумба, цветник, оформление и доставка. Установка отдельно.'}msg.textContent=text();askn.textContent=note0;askn.classList.remove('ok');if(menu.open)menu.close();open(ask);if(mouse)askf.who.focus()};
askf.addEventListener('input',()=>{msg.textContent=text()});
askf.addEventListener('submit',async e=>{e.preventDefault();const t=plain(text());let ok=copy(t);if(!ok)try{await navigator.clipboard.writeText(t);ok=true}catch{}
  askn.classList.add('ok');if(!ok&&!failed){failed=true;getSelection().selectAllChildren(msg);askn.textContent='Скопировать не вышло. Скопируйте выделенный текст сами и нажмите кнопку ещё раз, откроется чат ВК.';return}
  askn.textContent=ok?'Текст скопирован. Вставьте его в чат ВК и нажмите отправить.':'Вставьте текст в чат ВК и нажмите отправить.';const w=window.open(D.vk,'_blank');if(w)w.opener=null;else location.href=D.vk});
if(modal)$$('[data-order]').forEach(a=>a.setAttribute('aria-haspopup','dialog'));
document.addEventListener('click',e=>{const t=e.target,o=t.closest('[data-order]');if(o){e.preventDefault();return order(o.dataset.order,o)}if(t.closest('[data-open]'))return open(menu);
  const s=t.closest('[data-s]');if(s){st.s=s.dataset.s;draw()}});
})();
