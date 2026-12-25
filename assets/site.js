
/* Campaign totals are published manually, never inferred from earlier reports. */
(() => {
 const fund=document.querySelector('#campaign .fund');
 if(!fund)return;
 function amount(raw){
  const digits=(raw??'').trim().replace(/[۰-۹٠-٩]/g,d=>d.charCodeAt(0)%16);
  if(!/^(?:\d+|\d{1,3}(?:[٬,]\d{3})+)$/.test(digits))return null;
  const n=Number(digits.replace(/[٬,]/g,''));
  return Number.isSafeInteger(n)?n:null;
 }
 const raised=amount(fund.dataset.raised),goal=amount(fund.dataset.goal);
 if(raised===null||!goal)return;
 const fa=n=>n.toLocaleString('fa-IR');
 const percent=Math.floor(100*raised/goal);
 const label=raised>=goal?'هدف تأمین شد':raised>0&&percent===0?'کمتر از ۱٪':fa(Math.min(99,percent))+'٪';
 const totals=`${fa(raised)} تومان از هدف ${fa(goal)} تومانی`;
 const bar=fund.querySelector('progress');
 bar.max=goal;
 bar.value=Math.min(raised,goal);
 bar.setAttribute('aria-valuetext',label+'، '+totals);
 fund.querySelector('strong').textContent=label;
 fund.querySelector('.fund-amounts').textContent=totals;
 fund.closest('.appeal').classList.add('with-fund');
 fund.hidden=false;
})();

(() => {
 const albums=document.querySelectorAll('.album');
 document.querySelectorAll('[data-album]').forEach(btn=>btn.onclick=()=>albums[Number(btn.dataset.album)].click());
 const openReport=hash=>{
  const target=document.getElementById(hash.slice(1));
  if(!target?.matches('#reports details, #news details'))return;
  target.open=true;
  target.querySelector('summary').focus({preventScroll:true});
  target.scrollIntoView({block:'start'});
 };
 document.querySelectorAll('a[href^="#"]').forEach(a=>a.addEventListener('click',e=>{
  if(!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey&&location.hash===a.hash)openReport(a.hash);
 }));
 window.addEventListener('hashchange',()=>openReport(location.hash));
 window.addEventListener('load',()=>openReport(location.hash));
})();
(() => {
 const albums=[{"title":"سینما در مهرآمن","photos":[{"text":"لوازم‌التحریر رنگارنگ برای کودکان مهرآمن","src":"gallery/pic-45.webp"},{"text":"هدیه‌های روز نمایش فیلم","src":"gallery/pic-44.webp"}]},{"title":"پناه کوچولوها","photos":[{"text":"عروسک‌ها کنار پنجرهٔ شیرخوارگاه آمنه","src":"gallery/pic-24.webp"},{"text":"خرید اقلام موردنیاز شیرخوارگاه","src":"gallery/pic-28.webp"},{"text":"بسته‌های آمادهٔ تحویل","src":"gallery/pic-25.webp"},{"text":"ورودی شیرخوارگاه آمنه","src":"gallery/pic-23.webp"}]},{"title":"افتتاحیهٔ کانون","photos":[{"text":"گفت‌وگو دربارهٔ برنامه‌های کانون","src":"gallery/pic-16.webp"},{"text":"نشست افتتاحیه با حضور دانشجویان","src":"gallery/pic-19.webp"},{"text":"روی میز افتتاحیه","src":"gallery/pic-18.webp"}]}];
 const $=id=>document.getElementById(id), viewer=$('viewer'), frame=$('frame'), pic=$('fullpic'), zoom=$('zoom');
 const fa=n=>n.toLocaleString('fa-IR');
 let album,index,start,ignoreClick=false;
 function magnify(on){
  if(on&&(!pic.naturalWidth||!pic.complete))return;
  frame.classList.toggle('enlarged',on);zoom.setAttribute('aria-pressed',String(on));
  if(on){
   const factor=2.2*Math.min(frame.clientWidth/pic.naturalWidth,frame.clientHeight/pic.naturalHeight);
   frame.style.setProperty('--zw',pic.naturalWidth*factor+'px');frame.style.setProperty('--zh',pic.naturalHeight*factor+'px');
  }
  frame.scrollLeft=(frame.scrollWidth-frame.clientWidth)/2; frame.scrollTop=(frame.scrollHeight-frame.clientHeight)/2;
 }
 function show(n){
  index=(n+album.photos.length)%album.photos.length;
  magnify(false);
  const photo=album.photos[index];
  pic.alt=photo.text;pic.src=photo.src;$('pic-caption').textContent=photo.text;
  $('counter').textContent=fa(index+1)+' از '+fa(album.photos.length);
 }
 document.querySelectorAll('.album').forEach((btn,i)=>btn.onclick=()=>{
  album=albums[i];$('album-name').textContent=album.title;
  viewer.showModal();show(0);
 });
 $('prev-pic').onclick=()=>show(index-1);$('next-pic').onclick=()=>show(index+1);
 zoom.onclick=()=>magnify(!frame.classList.contains('enlarged'));
 $('dismiss').onclick=()=>viewer.close();
 viewer.addEventListener('click',e=>{if(e.target===viewer && !viewer.matches(':hover'))viewer.close()});
 viewer.onkeydown=e=>{
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();show(index+(e.key==='ArrowLeft'?1:-1))}
 };
 frame.onpointerdown=e=>{start=[e.clientX,e.clientY];ignoreClick=false};
 frame.onpointercancel=()=>{start=null;ignoreClick=true};
 frame.onpointerup=e=>{
  if(!start)return;
  const dx=e.clientX-start[0],dy=e.clientY-start[1];start=null;
  ignoreClick=Math.hypot(dx,dy)>10;
  if(!frame.classList.contains('enlarged')&&Math.abs(dx)>48&&Math.abs(dx)>Math.abs(dy)*1.4)show(index+(dx>0?1:-1));
 };
 frame.onclick=()=>{if(!ignoreClick)zoom.click()};
 viewer.onclose=()=>{pic.removeAttribute('src');start=null};
})();

(() => {
 const units=document.querySelectorAll('.units button');
 const rows=document.querySelectorAll('#amounts li');
 const arcs=document.querySelectorAll('.donut circle');
 units.forEach((button,index)=>button.onclick=()=>{
   units.forEach((unit,i)=>unit.setAttribute('aria-pressed',String(i===index)));
   for(const value of document.querySelectorAll('#amounts b'))value.textContent=index?value.dataset.percent:value.dataset.amount;
 });
 rows.forEach((row,i)=>{
   for(const el of [row,arcs[i]]){
     for(const event of ['pointerenter','pointerleave']) el.addEventListener(event,()=>{
       row.classList.toggle('lit',event==='pointerenter');
       arcs[i].classList.toggle('lit',event==='pointerenter');
     });
   }
 });
})();
(() => {
 const tracks=[{"title":"حاج حسین‌آقا ملک","duration":223.891625,"bars":[16,73,76,60,59,67,88,80,76,66,71,73,87,53,68,58,62,80,63,73,86,58,94,68,86,47,73,41,73,70,75,89,71,79,59,48,51,84,55,93,96,79,82,93,77,33,60,65,75,60,53,47,61,70,50,61,52,57,59,57,72,47,43,65,58,55,64,71,57,53,66,54,56,42,66,52,33,62,54,35,50,55,73,69,54,56,20,19,22,35,18],"url":"audio/mehr-1.mp3","key":"1"},{"title":"محمود افشار یزدی","duration":261.61925,"bars":[11,76,70,47,92,89,86,64,76,66,81,63,93,50,79,35,80,75,82,74,66,77,62,79,75,64,85,58,43,75,65,79,83,78,62,89,64,73,62,93,61,95,56,76,79,77,47,74,10,73,70,73,81,51,77,74,58,63,84,66,24,58,85,70,80,62,87,59,86,66,47,75,79,69,67,49,78,79,33,89,58,44,75,53,61,23,97,76,85,72,18],"url":"audio/mehr-2.mp3","key":"2"},{"title":"حاج محمد نمازی","duration":268.2075,"bars":[18,17,24,88,55,93,53,84,68,85,64,72,64,61,62,52,82,77,74,63,82,62,85,53,82,82,70,68,97,74,76,54,83,78,56,69,69,87,70,72,95,65,75,80,83,71,84,66,80,69,79,75,82,60,61,74,65,56,38,71,48,93,67,81,72,55,64,79,71,72,64,61,65,64,41,32,80,75,71,71,85,52,60,46,67,56,53,91,78,87,21],"url":"audio/mehr-3.mp3","key":"3"},{"title":"حسینعلی البرز","duration":321.657375,"bars":[15,78,62,63,86,64,76,64,74,74,77,71,48,79,55,66,87,73,68,63,64,73,78,59,82,75,70,69,78,73,72,57,74,70,66,68,62,88,70,79,76,83,70,65,55,73,89,62,63,64,86,84,85,91,80,75,62,50,98,75,80,71,87,71,85,85,84,80,79,76,71,81,78,65,73,79,90,68,65,89,57,78,80,65,74,68,64,98,76,78,69],"url":"audio/mehr-4.mp3","key":"4"}];
 const get=id=>document.getElementById(id), sound=get('sound'), seek=get('seek'), play=get('play'), speed=get('speed');
 const rows=[...document.querySelectorAll('.episode')], wave=document.querySelector('.wave');
 const fa=v=>String(v).replace(/\d/g,n=>'۰۱۲۳۴۵۶۷۸۹'[n]).replace('.', '٫');
 const time=s=>fa([Math.floor(s/60),Math.floor(s%60)].map(n=>String(n).padStart(2,'0')).join(':'));
 const rates=[1,1.25,1.5,2,.75];
 let current=0, rate=0, pending=null;
 function position(){
  const t=pending??sound.currentTime;
  seek.value=t;
  get('elapsed').textContent=time(t);
  seek.setAttribute('aria-valuetext',time(t)+' از '+time(seek.max));
  const count=Math.ceil(t/seek.max*wave.children.length);
  for(let j=0;j<wave.children.length;j++)wave.children[j].classList.toggle('past',j<count);
 }
 function status(){
  const on=!sound.paused&&!sound.ended;
  play.classList.toggle('running',on);
  play.setAttribute('aria-label',on?'مکث':'پخش');
  rows.forEach((row,n)=>{
   const active=on&&current===n;
   row.classList.toggle('running',active);
   row.setAttribute('aria-label',(active?'مکث':'پخش')+' قسمت '+fa(n+1)+'، '+tracks[n].title);
  });
 }
 function select(n){
  sound.pause();current=n;pending=0;
  const item=tracks[n];
  rows.forEach((row,i)=>i===n?row.setAttribute('aria-current','true'):row.removeAttribute('aria-current'));
  get('part').textContent='قسمت '+(['اول','دوم','سوم','چهارم'][n]||fa(n+1));
  get('track').textContent=item.title;
  get('audio-note').textContent='';
  wave.replaceChildren(...item.bars.map(h=>{const el=document.createElement('i');el.style.height=h+'%';return el}));
  seek.max=item.duration;get('length').textContent=time(item.duration);
  sound.src=item.url;
  position();status();
 }
 function jump(t){
  pending=Math.min(+seek.max,Math.max(0,t));
  if(sound.readyState>=1){sound.currentTime=pending;pending=null}
  position();
 }
 function failed(){get('audio-note').textContent='پخش این قسمت ممکن نشد. لطفاً دوباره تلاش کنید.';status()}
 function toggleSound(){
  if(!sound.paused){sound.pause();return}
  get('audio-note').textContent='';
  if(sound.error)sound.load();
  sound.playbackRate=rates[rate];
  sound.play().catch(e=>{if(e.name!=='AbortError')failed()});
 }
 sound.onloadedmetadata=()=>{seek.max=sound.duration;get('length').textContent=time(sound.duration);jump(pending??0)};
 sound.ontimeupdate=position;sound.onplay=sound.onpause=sound.onended=status;sound.onerror=failed;
 play.onclick=toggleSound;
 rows.forEach((row,n)=>row.onclick=()=>{if(n!==current)select(n);toggleSound()});
 seek.oninput=()=>jump(+seek.value);
 get('back').onclick=()=>jump((pending??sound.currentTime)-15);
 get('forward').onclick=()=>jump((pending??sound.currentTime)+15);
 speed.onclick=()=>{
  rate=(rate+1)%rates.length;sound.defaultPlaybackRate=sound.playbackRate=rates[rate];
  speed.textContent=fa(rates[rate])+'×';speed.setAttribute('aria-label','سرعت پخش: '+fa(rates[rate])+' برابر');
 };
 get('choose-four')?.addEventListener('click',e=>{
   if(!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey&&current!==3)select(3);
 });
 get('podcast').addEventListener('pickepisode',ev=>{const n=ev.detail;if(Number.isInteger(n)&&tracks[n]&&current!==n)select(n)});
 select(0);
})();

for(const panel of document.querySelectorAll('dialog:not(#viewer):not(#finder)')){
 const close=document.createElement('button');close.className='close';close.ariaLabel='بستن';close.textContent='×';panel.prepend(close);close.onclick=()=>panel.close();
 panel.onclick=e=>{if(e.target===panel&&!panel.matches(':hover'))panel.close()};
}
for(const b of document.querySelectorAll('[data-panel]'))b.onclick=()=>{b.closest('dialog')?.close();document.getElementById(b.dataset.panel).showModal()};

(() => {
 const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
 const box=$('#finder'),guide=$('#guide'),input=$('#find-query'),found=$('#found'),results=$('#matches'),clear=$('#clear-query');
 const fa=n=>n.toLocaleString('fa-IR');
 const normal=s=>s.normalize('NFKC').toLowerCase().replace(/[يىئ]/g,'ی').replace(/ك/g,'ک').replace(/[إأآ]/g,'ا').replace(/ؤ/g,'و').replace(/[۰-۹٠-٩]/g,n=>n.charCodeAt(0)%16).replace(/[\u064b-\u065f\u0670\u0640]/g,'').replace(/[^\p{L}\p{N}]+/gu,'');
 const art=['.stories svg','.village','.notice-head svg','.pod-art','.paper-art','.camera',null,'.letter'];
 const tiles=all('.guide-grid>*');
 tiles.forEach((el,i)=>{if(!art[i])return;const pic=$(art[i]).cloneNode(true);pic.removeAttribute('class');el.prepend(pic)});
 const index=[];
 function add(kind,title,meta,extra,href,icon,select){
  index.push({kind,title,meta,href,icon,select,label:normal(title),text:normal([title,meta,extra].join(' '))});
 }
 tiles.forEach((el,i)=>{if(el.hash)add('section',el.textContent,'بخش‌های سایت',['فعالیت‌های کانون',$('.appeal h3').textContent+' '+$('.appeal p').textContent,'اطلاعیه‌ها','میراث مهر صوت','عملکرد مالی کمک‌ها','عکس تصاویر قاب‌ها','گزارش‌های کانون','عضویت همکاری ثبت نام'][i],el.hash,i)});
 for(const el of all('#news details,#reports details')){
  const report=!!el.closest('#reports'),date=report?el.querySelector('summary small').textContent:el.querySelector('time').textContent;
  const card=report&&all('.campaigns a').find(a=>a.getAttribute('href')==='#'+el.id);
  const amount=card?' · '+card.querySelector('strong').textContent:'';
  const extra=card?card.textContent+' گزارش مالی':report?'':el.querySelector('time').title;
  add(report?'report':'news',el.querySelector('summary span').textContent,(report?'گزارش':'خبر')+' · '+date+amount,extra+' '+[...el.querySelectorAll('p')].map(p=>p.textContent).join(' '),'#'+el.id,report?6:2);
 }
 all('.episode').forEach((el,n)=>add('podcast',el.querySelector('.ep-no').nextSibling.textContent.trim(),'میراث مهر · قسمت '+fa(n+1),'پادکست صوت','#podcast',3,()=>$('#podcast').dispatchEvent(new CustomEvent('pickepisode',{detail:n}))));
 all('.album').forEach(el=>add('album',el.querySelector('.album-line').textContent,'آلبوم · '+el.querySelector('.photo-count').textContent,'عکس گالری تصاویر','#gallery',5,()=>el.click()));
 all('.campaigns a').forEach(el=>{if(el.hash&&el.getAttribute('href').startsWith('#')&&!index.some(x=>x.kind==='report'&&x.href===el.hash))add('finance',el.querySelector('h3').textContent,el.querySelector('small').textContent+' · '+el.querySelector('strong').textContent,'گزارش مالی',el.hash,4)});
 const seasonal=$('#autumn-total');
 if(seasonal)add('finance',$('#autumn-total h3').textContent,'گزارش مالی · '+$('#fall-value').textContent+' تومان',seasonal.textContent+' جمع‌سپاری جمع کل','#autumn-total',4);
 all('#amounts li').forEach(el=>add('finance',el.querySelector('span').textContent,'گزارش مالی · '+el.querySelector('b').dataset.amount+' تومان',$('#chart h3').textContent,'#chart',4));
 let reportsOnly=false;
 const resetScroll=()=>{results.scrollTop=0;box.scrollTop=0};
 function render(){
  const words=input.value.trim().split(/\s+/).map(normal).filter(Boolean),q=words.join('');
  clear.hidden=!input.value;guide.hidden=!!input.value.trim()||reportsOnly;found.hidden=!guide.hidden;
  $('#find-heading').textContent=reportsOnly?'جست‌وجو در گزارش‌ها':guide.hidden?'جست‌وجو در کانون':'فهرست کانون';
  input.placeholder=reportsOnly?'نام پویش، ماه یا موضوع گزارش…':'جست‌وجوی خبر، گزارش، پادکست و…';
  results.replaceChildren();resetScroll();if(!guide.hidden)return;
  const rows=index.filter(x=>(!reportsOnly||x.kind==='report')&&(!input.value.trim()||(q&&(x.text.includes(q)||words.every(w=>x.text.includes(w))))));
  const score=x=>!q?0:x.label===q?3:x.label.startsWith(q)?2:x.label.includes(q)?1:0;
  rows.sort((a,b)=>score(b)-score(a));
  $('#hits').textContent=rows.length?fa(rows.length)+(reportsOnly?' گزارش':' نتیجه'):'نتیجه‌ای پیدا نشد';
  if(!rows.length){const empty=document.createElement('p');empty.textContent='با یک واژهٔ دیگر یا بخشی از نام جست‌وجو کنید.';results.append(empty)}
  for(const item of rows){
   const a=document.createElement('a'),body=document.createElement('span'),sub=document.createElement('small'),arrow=document.createElement('b');a.href=item.href;
   body.textContent=item.title;sub.textContent=item.meta;arrow.textContent='←';arrow.setAttribute('aria-hidden','true');body.append(sub);
   a.append(tiles[item.icon].querySelector('svg').cloneNode(true),body,arrow);
   if(item.select)a.onclick=ev=>{if(ev.ctrlKey||ev.metaKey||ev.shiftKey||ev.altKey)return;box.close();if(item.kind==='album')ev.preventDefault();item.select()};
   results.append(a);
  }
 }
 function open(reports){reportsOnly=reports;input.value='';render();box.showModal();if(reports||matchMedia('(min-width:1051px)').matches)input.focus({preventScroll:true});resetScroll()}
 $('.menu').onclick=()=>open(false);$('.search-here').onclick=()=>open(true);
 input.oninput=render;clear.onclick=()=>{input.value='';render();input.focus()};
 $('#show-guide').onclick=()=>{reportsOnly=false;input.value='';render();box.querySelector('.close').focus({preventScroll:true})};
 box.querySelector('.close').onclick=()=>box.close();
 box.addEventListener('click',ev=>{
  const a=ev.target.closest('a');if(a&&box.open&&!ev.ctrlKey&&!ev.metaKey&&!ev.altKey&&!ev.shiftKey){box.close();const target=document.getElementById(a.getAttribute('href').slice(1));if(target?.matches('details')){target.open=true;target.querySelector('summary').focus({preventScroll:true})}}
  if(ev.target===box){const b=box.getBoundingClientRect();if(ev.clientX<b.left||ev.clientX>b.right||ev.clientY<b.top||ev.clientY>b.bottom)box.close()}
 });
 input.onkeydown=ev=>{if(ev.key==='Enter'&&!ev.isComposing){ev.preventDefault();results.querySelector('a')?.click()}};
 const hero=$('.photo');let start=null;
 hero.addEventListener('pointerdown',e=>{if(e.isPrimary&&e.pointerType!=='mouse')start=[e.clientX,e.clientY]});
 hero.addEventListener('pointercancel',()=>start=null);
 hero.addEventListener('pointerup',e=>{if(!start||!e.isPrimary)return;const dx=e.clientX-start[0],dy=e.clientY-start[1];start=null;if(Math.abs(dx)>42&&Math.abs(dx)>Math.abs(dy)*1.5)all('.round')[dx>0?1:0].click()});
})();

(() => {
 const draft=document.getElementById('draft'), copy=document.getElementById('copy-message');
 const send=document.getElementById('send-message'), note=document.getElementById('copied');
 const choices=document.querySelectorAll('.interests button'), base=send.href, hint=note.textContent;
 function choose(button){
  for(const choice of choices)choice.setAttribute('aria-pressed',String(choice===button));
  draft.textContent=`سلام، دوست دارم در ${button.textContent.trim()} با کانون همکاری کنم. برای عضویت از کجا شروع کنم؟`;
  send.href=base+'?text='+encodeURIComponent(draft.textContent);
  note.textContent=hint;
 }
 choices.forEach(button=>button.onclick=()=>choose(button));
 choose(choices[0]);
 copy.hidden=false;
 copy.onclick=async()=>{
  try{await navigator.clipboard.writeText(draft.textContent);note.textContent='پیام کپی شد. آن را در تلگرام بفرست.'}
  catch{
   const range=document.createRange();range.selectNodeContents(draft);
   const selection=window.getSelection();selection.removeAllRanges();selection.addRange(range);
   note.textContent='متن را انتخاب کردیم؛ گزینهٔ کپی را بزن.';
  }
 };
})();

/* Motion is progressive: no element needs JS to become visible. */
(() => {
 const $=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s));
 const reduce=matchMedia('(prefers-reduced-motion: reduce)'),root=document.documentElement;
 const figure=$('.hero figure'),control=$('.motion-switch'),title=$('#title'),photos=all('.photo img'),bars=all('.meter i');
 const labels=['پناه کوچولوها','دیدار با کودکان مهرآمن'];
 let current=0,auto=true,visible=false,timer=null,disabled=false;
 const active=new Set();
 try{disabled=localStorage.getItem('charity-motion')==='off'}catch{}
 const quiet=()=>disabled||reduce.matches;
 function animate(el,frames,options){
  if(quiet()||!el?.animate)return;
  const a=el.animate(frames,options);active.add(a);
  a.onfinish=a.oncancel=()=>active.delete(a);
 }
 function refresh(){
  const playing=auto&&!quiet();
  control.toggleAttribute('data-off',!playing);
  const label=playing?'توقف حرکت‌ها و نمایش خودکار عکس‌ها':quiet()?'فعال کردن حرکت‌ها و نمایش خودکار عکس‌ها':'ادامهٔ نمایش خودکار عکس‌ها';
  control.title=label;control.setAttribute('aria-label',label);
  title.parentElement.setAttribute('aria-live',playing?'off':'polite');
  const run=playing&&visible&&!document.hidden&&!$('dialog[open]');
  figure.classList.toggle('cycling',playing);
  figure.classList.toggle('frozen',playing&&!run);
  if(!playing){timer?.cancel();timer=null;return}
  if(!run){timer?.pause();return}
  if(timer){timer.play();return}
  const bar=bars[current].firstElementChild;
  timer=bar.animate([{transform:'scaleX(0)'},{transform:'scaleX(1)'}],{duration:6800,easing:'linear'});
  timer.onfinish=e=>{if(e.target!==timer)return;timer=null;change(1)};
 }
 function change(delta){
  photos[current].setAttribute('aria-hidden','true');bars[current].classList.remove('now');
  current=(current+delta+photos.length)%photos.length;
  photos[current].removeAttribute('aria-hidden');bars[current].classList.add('now');
  title.textContent=labels[current];animate(title,[{opacity:.2,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:350,easing:'ease-out'});refresh();
 }
 function apply(){
  root.classList.toggle('still',disabled);
  if(quiet())for(const a of active)a.cancel();
  refresh();
 }
 all('.round').forEach((b,n)=>b.onclick=()=>{auto=false;refresh();change(n?1:-1)});
 control.onclick=()=>{
  disabled=auto&&!disabled;auto=!disabled;
  try{localStorage.setItem('charity-motion',disabled?'off':'on')}catch{}
  apply();
 };
 if(!window.IntersectionObserver||!control.animate){auto=false;apply();return}
 control.hidden=false;
 reduce.addEventListener?.('change',apply);
 document.addEventListener('visibilitychange',refresh);
 const dialogs=new MutationObserver(refresh);
 all('dialog').forEach(el=>dialogs.observe(el,{attributes:true,attributeFilter:['open']}));
 new IntersectionObserver(([e])=>{visible=e.intersectionRatio>=.28;refresh()},{threshold:[0,.28]}).observe(figure);
 apply();
 all('.guide-grid>*').forEach((tile,i)=>tile.style.setProperty('--lag',45+i*38+'ms'));
 function chart(){
  for(const c of all('.donut circle')){
   const size=parseFloat(c.getAttribute('stroke-dasharray')),start=Math.abs(parseFloat(c.getAttribute('stroke-dashoffset')));
   if(Number.isFinite(size+start))animate(c,[{strokeDasharray:'0 100'},{strokeDasharray:size+' 100'}],{duration:size*12,delay:start*12,fill:'backwards'});
  }
 }
 const entries=new IntersectionObserver(items=>{
  const batches=new Map();
  for(const item of items){
   if(!item.isIntersecting||item.intersectionRatio<.08)continue;
   const el=item.target;entries.unobserve(el);
   if(quiet())continue;
   const count=batches.get(el.parentElement)||0;
   el.style.setProperty('--lag',Math.min(count,3)*70+'ms');batches.set(el.parentElement,count+1);
   el.classList.add('reveal');if(el.matches('.donut'))chart();
  }
 },{threshold:[.08]});
 all('.stories a,.notice-head,.appeal,#news details,.pod-head,.player,.episode,.report-head,.campaigns a,.donut,.gallery-head,.album,#reports details,.join-intro,.join-write').forEach(el=>entries.observe(el));
 const bounce=[{transform:'scale(.96)',opacity:.58},{transform:'scale(1.015)',opacity:1},{transform:'none'}];
 all('.units button').forEach(btn=>btn.addEventListener('click',()=>all('#amounts b').forEach((el,i)=>animate(el,bounce,{duration:270,delay:i*24}))));
 all('.interests button').forEach(btn=>btn.addEventListener('click',()=>{
  animate($('.message-box'),bounce,{duration:340});
  animate($('.letter'),[{transform:'rotate(0)'},{transform:'rotate(9deg) translateY(-5px)'},{transform:'rotate(0)'}],{duration:480});
 }));
 $('#fullpic').addEventListener('load',e=>{if($('#viewer').open)animate(e.target,[{opacity:.45,transform:'scale(.98)'},{opacity:1,transform:'none'}],{duration:260,easing:'ease-out'})});
})();
