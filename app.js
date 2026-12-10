const escapeHTML=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const asset=id=>'assets/v2-'+id+(id.endsWith('.svg')?'':'.webp');
const picture=(id,alt,cls='')=>`<button class="picture image-zoom ${cls}" aria-label="放大圖片：${escapeHTML(alt)}" aria-haspopup="dialog" title="點擊放大"><img src="${asset(id)}" alt="${escapeHTML(alt)}" draggable="false"></button>`;
const figure=(id,label,cls='')=>`<figure class="${cls}">${picture(id,label)}<figcaption>${escapeHTML(label)}</figcaption></figure>`;
function body(s){const e=escapeHTML;if(s.layout==='cover')return `<img class="cover-image" src="${asset(s.image)}" alt="SpaceMe 圖書館入口擬真場景"><div class="cover-shade"></div><div class="cover-copy"><p class="eyebrow">${e(s.eyebrow)}</p><h1>${e(s.title).replace('到','<br>到')}</h1><p class="cover-sub">${e(s.subtitle)}</p><span class="cover-rule"></span><p class="cover-meta">${e(s.meta)}</p></div>`;
if(s.layout==='grid')return `<div class="grid-four">${s.images.map((im,i)=>figure(im,s.labels[i])).join('')}</div>`;
if(s.layout==='origin')return `<div class="origin-pair">${s.images.map((im,i)=>figure(im,s.labels[i])).join('')}</div>`;
if(['pair','compare','features'].includes(s.layout))return `<div class="wide-pair">${s.images.map((im,i)=>figure(im,s.labels[i])).join('')}</div>`;
if(s.layout==='early')return `<div class="early-grid"><figure class="early-big">${picture('early-overview','歷史 v1.1 配置重現鳥瞰')}<figcaption>${e(s.labels[0])}</figcaption></figure><div class="early-right">${figure('early-entrance',s.labels[1])}<div class="references">${figure('gate1',s.labels[2])}${figure('gate2',s.labels[3])}${figure('kiosk',s.labels[4])}</div><p class="ref-label">${e(s.referenceCaption)}</p></div></div>`;
if(s.layout==='plans')return `<div class="plans-pair">${s.images.map((im,i)=>figure(im,s.labels[i])).join('')}<div class="plan-message"><span>${e(s.prompt)}</span><p>${s.actions.map(e).join('<br>')}</p></div></div>`;
if(s.layout==='detail')return `<div class="detail-pair">${s.images.map((im,i)=>figure(im,s.labels[i])).join('')}</div><div class="detail-note">${s.detailNotes.map(x=>`<span>${e(x)}</span>`).join('')}</div>`;
if(s.layout==='ui')return `<div class="ui-layout"><div class="ui-main">${picture('current-ui','本機最新版白模操作介面，左側導覽，右側攝影機')}<div class="ui-label left">${e(s.leftBadge)}</div><div class="ui-label right">${e(s.rightBadge)}</div></div><div class="ui-copy"><div><b>${e(s.leftHeading)}</b><p>${s.leftLines.map(e).join('<br>')}</p></div><div><b>${e(s.rightHeading)}</b><p>${s.rightLines.map(e).join('<br>')}</p></div><a href="${e(s.url)}" target="_blank" rel="noopener">${e(s.linkLabel)}</a><small>${e(s.onlineNote)}</small></div></div><p class="site-url">${e(s.url)}</p>`;
if(s.layout==='tool-table')return `<table class="tool-comparison" aria-label="Three.js 與 Blender 四重點比較"><colgroup><col class="topic-col"><col><col></colgroup><thead><tr>${s.columns.map(x=>`<th scope="col">${e(x)}</th>`).join('')}</tr></thead><tbody>${s.rows.map(r=>`<tr><th scope="row">${e(r.label)}</th>${[r.three,r.blender].map(cell=>`<td><strong>${e(cell[0])}</strong><span>${e(cell[1])}</span></td>`).join('')}</tr>`).join('')}</tbody></table>`;
if(s.layout==='closing')return `<div class="closing-visual">${picture('aerial','從早期鳥瞰回看製作方法')}</div><div class="closing-steps">${s.items.map((x,i)=>`<div><span>0${i+1}</span><h3>${e(x)}</h3><p>${e(s.examples[i])}</p></div>`).join('')}</div>`;
return '';}
const deck=document.getElementById('deck');deck.innerHTML=SLIDES.map((s,i)=>`<section class="slide ${s.layout}" aria-label="第 ${i+1} 頁" ${i?'hidden':''}>${s.layout==='cover'?'':`<header><p class="eyebrow">${escapeHTML(s.eyebrow)}</p><h2>${escapeHTML(s.title)}</h2>${s.subtitle?`<p class="subtitle">${escapeHTML(s.subtitle)}</p>`:''}</header>`}<div class="body">${body(s)}</div>${s.takeaway?`<p class="takeaway">${escapeHTML(s.takeaway)}</p>`:''}${s.footnote?`<p class="footnote">${escapeHTML(s.footnote)}</p>`:''}<footer><span>${escapeHTML(s.chapter)}</span><button class="page-jump" aria-label="第 ${i+1} 頁，開啟跳頁選單" aria-haspopup="dialog" aria-expanded="false" aria-controls="slide-jump">${String(i+1).padStart(2,'0')}</button></footer></section>`).join('');
let current=0;const sections=[...document.querySelectorAll('.slide')];
const jumpPanel=document.getElementById('slide-jump'),counter=document.getElementById('counter');
const lightbox=document.getElementById('image-lightbox'),lightboxImage=document.getElementById('lightbox-image');
const lightboxPrev=document.getElementById('lightbox-prev'),lightboxNext=document.getElementById('lightbox-next');
let lightboxImages=[],lightboxIndex=0,lightboxOpener=null;
function showImage(index){
 lightboxIndex=(index+lightboxImages.length)%lightboxImages.length;
 const source=lightboxImages[lightboxIndex];
 lightboxImage.src=source.currentSrc||source.src;lightboxImage.alt=source.alt;
 document.getElementById('lightbox-caption').textContent=source.alt;
 document.getElementById('lightbox-count').textContent=`${lightboxIndex+1} / ${lightboxImages.length}`;
 lightboxPrev.hidden=lightboxNext.hidden=lightboxImages.length<2;
}
function closeLightbox(){if(lightbox.open)lightbox.close();}
lightbox.addEventListener('close',()=>{if(lightboxOpener?.getClientRects().length)lightboxOpener.focus({preventScroll:true});});
document.querySelectorAll('.image-zoom').forEach(button=>button.addEventListener('click',()=>{
 closeJump();lightboxOpener=button;
 lightboxImages=[...button.closest('.slide').querySelectorAll('.image-zoom img')];
 document.getElementById('lightbox-page').textContent=`第 ${current+1} 頁 · ${SLIDES[current].title}`;
 showImage(lightboxImages.indexOf(button.querySelector('img')));lightbox.showModal();
}));
document.getElementById('lightbox-close').onclick=closeLightbox;
lightboxPrev.onclick=()=>showImage(lightboxIndex-1);lightboxNext.onclick=()=>showImage(lightboxIndex+1);
lightbox.addEventListener('click',event=>{if(event.target===lightbox||event.target.classList.contains('lightbox-view'))closeLightbox();});

const jumpTriggers=[counter,...document.querySelectorAll('.page-jump')];
document.getElementById('jump-list').innerHTML=SLIDES.map((s,i)=>`<li><a href="#${i+1}" data-slide="${i}"><span class="jump-number">${String(i+1).padStart(2,'0')}</span><span>${escapeHTML(s.title)}</span></a></li>`).join('');
const jumpLinks=[...document.querySelectorAll('#jump-list a')];let jumpOpener=counter;
function closeJump(restoreFocus=false){jumpPanel.hidden=true;jumpTriggers.forEach(b=>b.setAttribute('aria-expanded','false'));if(restoreFocus)(jumpOpener.getClientRects().length?jumpOpener:counter).focus({preventScroll:true});}
function openJump(opener){if(!jumpPanel.hidden){closeJump(true);return;}jumpOpener=opener;jumpPanel.hidden=false;jumpTriggers.forEach(b=>b.setAttribute('aria-expanded','true'));jumpLinks[current].focus({preventScroll:true});jumpLinks[current].scrollIntoView({block:'nearest'});}
jumpTriggers.forEach(b=>b.addEventListener('click',()=>openJump(b)));
document.getElementById('jump-close').onclick=()=>closeJump(true);
jumpLinks.forEach((link,i)=>link.addEventListener('click',e=>{e.preventDefault();show(i);counter.focus({preventScroll:true});}));
document.addEventListener('pointerdown',e=>{if(!jumpPanel.hidden&&!jumpPanel.contains(e.target)&&!jumpTriggers.some(b=>b.contains(e.target)))closeJump();});
document.addEventListener('focusin',e=>{if(!jumpPanel.hidden&&!jumpPanel.contains(e.target)&&!jumpTriggers.includes(e.target))closeJump();});
function show(n){closeLightbox();closeJump();current=Math.max(0,Math.min(SLIDES.length-1,n));sections.forEach((s,i)=>{s.hidden=i!==current;s.classList.toggle('active',i===current);});document.getElementById('counter').textContent=`${String(current+1).padStart(2,'0')} / ${SLIDES.length}`;counter.setAttribute('aria-label',`第 ${current+1} 頁，共 ${SLIDES.length} 頁，開啟跳頁選單`);jumpLinks.forEach((link,i)=>{if(i===current)link.setAttribute('aria-current','page');else link.removeAttribute('aria-current');});document.getElementById('prev').disabled=current===0;document.getElementById('next').disabled=current===SLIDES.length-1;history.replaceState(null,'','#'+(current+1));document.title=`${current+1}. ${SLIDES[current].title}｜SpaceMe`;}
function resize(){const scale=Math.min(innerWidth/1600,(innerHeight-54)/900);deck.style.transform=`scale(${scale})`;document.getElementById('stage').style.height=`${900*scale}px`;document.getElementById('stage').style.width=`${1600*scale}px`;}
async function fullscreen(){try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();}catch{document.getElementById('fullscreen').textContent='請使用瀏覽器全螢幕';}}
document.getElementById('prev').onclick=()=>show(current-1);document.getElementById('next').onclick=()=>show(current+1);document.getElementById('fullscreen').onclick=fullscreen;
addEventListener('keydown',e=>{if(e.altKey||e.metaKey||e.ctrlKey)return;
if(lightbox.open){
 if(['ArrowRight','ArrowDown','PageDown'].includes(e.key)){e.preventDefault();showImage(lightboxIndex+1);}
 if(['ArrowLeft','ArrowUp','PageUp'].includes(e.key)){e.preventDefault();showImage(lightboxIndex-1);}
 if(e.key==='Home'){e.preventDefault();showImage(0);}
 if(e.key==='End'){e.preventDefault();showImage(lightboxImages.length-1);}
 if(e.key==='Escape'){e.preventDefault();closeLightbox();}
 return;
}
if(!jumpPanel.hidden){
 if(e.key==='Escape'){e.preventDefault();closeJump(true);return;}
 const index=jumpLinks.indexOf(document.activeElement);
 if(['ArrowDown','ArrowUp','ArrowRight','ArrowLeft','Home','End'].includes(e.key)){
  e.preventDefault();let next=index<0?current:index;
  if(e.key==='Home')next=0;else if(e.key==='End')next=jumpLinks.length-1;
  else next=(next+(['ArrowDown','ArrowRight'].includes(e.key)?1:-1)+jumpLinks.length)%jumpLinks.length;
  jumpLinks[next].focus({preventScroll:true});jumpLinks[next].scrollIntoView({block:'nearest'});return;
 }
 if(e.key===' '&&index>=0){e.preventDefault();jumpLinks[index].click();return;}
 return;
}
if(e.key===' '&&e.target.closest('button,a'))return;
if(['ArrowRight','ArrowDown','PageDown',' '].includes(e.key)){e.preventDefault();show(current+1);}if(['ArrowLeft','ArrowUp','PageUp'].includes(e.key)){e.preventDefault();show(current-1);}if(e.key==='Home')show(0);if(e.key==='End')show(SLIDES.length-1);if(e.key.toLowerCase()==='f')fullscreen();});
addEventListener('hashchange',()=>{const n=Number(location.hash.slice(1));if(Number.isInteger(n)&&n>=1&&n<=SLIDES.length)show(n-1);});addEventListener('resize',resize);
show(Math.max(0,(Number(location.hash.slice(1))||1)-1));resize();
window.deckControls={show,get current(){return current;},get seconds(){return SLIDES.reduce((n,s)=>n+s.seconds,0);}};
