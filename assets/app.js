(() => {
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const API=(window.WEBMASTER_CONFIG&&window.WEBMASTER_CONFIG.apiBase||'').replace(/\/$/,'');
const fa=document.documentElement.lang==='fa';
const content=window.CONTENT||{videos:[],gallery:[],links:[]};
// Responsive navigation
const menu=$('.menu-toggle'),nav=$('#main-nav');if(menu&&nav){menu.addEventListener('click',()=>{const open=nav.classList.toggle('open');menu.setAttribute('aria-expanded',String(open));});$$('a',nav).forEach(a=>a.addEventListener('click',()=>{nav.classList.remove('open');menu.setAttribute('aria-expanded','false')}));}
// Theme preference
const theme=$('.theme-toggle');if(theme){try{if(localStorage.getItem('wm-theme')==='dark')document.body.classList.add('dark')}catch{}theme.addEventListener('click',()=>{document.body.classList.toggle('dark');try{localStorage.setItem('wm-theme',document.body.classList.contains('dark')?'dark':'light')}catch{}})}
// Scroll progress and back-to-top
const bar=$('#bar'),up=$('#up');function scrollUI(){const max=document.documentElement.scrollHeight-innerHeight;if(bar)bar.style.width=(max>0?scrollY/max*100:0)+'%';if(up)up.classList.toggle('visible',scrollY>450)}addEventListener('scroll',scrollUI,{passive:true});scrollUI();
// Videos and gallery are rendered from content.js using safe DOM APIs
const videoBox=$('[data-list="videos"]');if(videoBox&&content.videos?.length){videoBox.replaceChildren();content.videos.forEach(v=>{if(!/^[a-zA-Z0-9_-]{5,30}$/.test(v.id||''))return;const card=document.createElement('article');card.className='media-card';const frame=document.createElement('iframe');frame.src='https://www.aparat.com/video/video/embed/videohash/'+encodeURIComponent(v.id)+'/vt/frame';frame.title=v.fa||v.name||'ویدیوی آموزشی Web Master';frame.loading='lazy';frame.allowFullscreen=true;frame.referrerPolicy='strict-origin-when-cross-origin';const h=document.createElement('h3');h.textContent=v.fa||v.name||'آموزش Web Master';card.append(frame,h);videoBox.append(card)})}
const gallery=$('[data-list="gallery"]');if(gallery&&content.gallery?.length){gallery.replaceChildren();content.gallery.forEach(item=>{if(!/^images\/[\w./-]+$/.test(item.img||''))return;const fig=document.createElement('figure');fig.className='gallery-card';const img=document.createElement('img');img.src=item.img;img.alt=item.fa||'تصویر آموزشی Web Master';img.loading='lazy';img.decoding='async';const cap=document.createElement('figcaption');cap.textContent=item.fa||'';fig.append(img,cap);gallery.append(fig)})}
// Search and category filtering
const search=$('#article-search'),cards=$$('.article-card'),chips=$$('.filter-chip');let filter='all';function filterArticles(){const q=(search?.value||'').trim().toLocaleLowerCase('fa');let shown=0;cards.forEach(c=>{const matchText=!q||c.textContent.toLocaleLowerCase('fa').includes(q);const matchCat=filter==='all'||c.dataset.category===filter;c.hidden=!(matchText&&matchCat);if(!c.hidden)shown++});const empty=$('.no-results');if(empty)empty.hidden=shown!==0}search?.addEventListener('input',filterArticles);chips.forEach(b=>b.addEventListener('click',()=>{filter=b.dataset.filter;chips.forEach(x=>x.classList.toggle('active',x===b));filterArticles()}));
// Active section indicator
if('IntersectionObserver'in window){const sections=$$('main section[id]'),links=$$('#main-nav a[href^="#"]');const io=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting)links.forEach(a=>a.classList.toggle('active',a.hash==='#'+e.target.id))}),{rootMargin:'-35% 0px -58%'});sections.forEach(s=>io.observe(s))}
async function submitApi(form,statusId,path){const status=$('#'+statusId);if(!API){status.textContent=fa?'این بخش هنوز به سرور متصل نشده است. برای فعال‌سازی، آدرس API را در assets/config.js وارد و بک‌اند را روی سرویس ایرانی منتشر کن.':'The backend is not connected yet.';status.dataset.state='error';return}const button=$('button[type="submit"]',form);button.disabled=true;const old=button.textContent;button.textContent=fa?'در حال ارسال...':'Sending...';status.textContent='';try{const payload=Object.fromEntries(new FormData(form).entries());const res=await fetch(API+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});const data=await res.json().catch(()=>({}));if(!res.ok)throw new Error(data.message||'درخواست انجام نشد');status.textContent=data.message||(fa?'درخواست با موفقیت ثبت شد.':'Submitted successfully.');status.dataset.state='success';form.reset()}catch(err){status.textContent=err.message|| (fa?'ارتباط با سرور برقرار نشد.':'Could not reach the server.');status.dataset.state='error'}finally{button.disabled=false;button.textContent=old}}
const reg=$('#register-form');
reg?.addEventListener('submit',async e=>{
 e.preventDefault(); if(!reg.reportValidity())return;
 if(API){await submitApi(reg,'register-status','/api/membership/request');return;}
 const cfg=window.WEBMASTER_CONFIG?.registrationForm, status=$('#register-status');
 if(!cfg?.actionUrl||!cfg?.fields?.name||!cfg?.fields?.email||!cfg?.fields?.interest){
  status.textContent=fa?'فرم درخواست عضویت هنوز به Google Forms متصل نشده است.':'Membership form is not configured yet.';
  status.dataset.state='error'; return;
 }
 const data=new FormData(reg), body=new URLSearchParams();
 for(const key of ['name','email','interest']) body.set(cfg.fields[key],String(data.get(key)||''));
 const btn=$('button[type=submit]',reg), old=btn.textContent; btn.disabled=true; btn.textContent=fa?'در حال ارسال...':'Sending...';
 try{await fetch(cfg.actionUrl,{method:'POST',mode:'no-cors',body});status.textContent=fa?'درخواست ارسال شد؛ برای اطمینان، ثبت پاسخ را در Google Forms بررسی کن.':'Request sent; verify it in Google Forms.';status.dataset.state='success';reg.reset();}
 catch{status.textContent=fa?'ارسال انجام نشد؛ اتصال اینترنت را بررسی کن.':'Could not submit the request.';status.dataset.state='error';}
 finally{btn.disabled=false;btn.textContent=old;}
});
const comment=$('#comment-form');
comment?.addEventListener('submit',async e=>{
 e.preventDefault(); if(!comment.reportValidity())return;
 const cfg=window.WEBMASTER_CONFIG?.googleForm; const status=$('#comment-status');
 if(API){await submitApi(comment,'comment-status','/api/comments');return;}
 if(!cfg?.actionUrl||!cfg?.fields?.name||!cfg?.fields?.email||!cfg?.fields?.type||!cfg?.fields?.message){
  status.textContent=fa?'فرم گوگل هنوز به سایت متصل نشده است. پس از دریافت لینک و شناسه فیلدها، اتصال را کامل می‌کنیم.':'Google Forms is not configured yet.';
  status.dataset.state='error'; return;
 }
 const data=new FormData(comment), body=new URLSearchParams();
 for(const key of ['name','email','type','message']) body.set(cfg.fields[key],String(data.get(key)||''));
 const btn=$('button[type=submit]',comment), old=btn.textContent; btn.disabled=true; btn.textContent=fa?'در حال ارسال...':'Sending...';
 try{await fetch(cfg.actionUrl,{method:'POST',mode:'no-cors',body});status.textContent=fa?'درخواست ارسال شد؛ برای اطمینان، ثبت پاسخ را در Google Forms بررسی کن.':'Submission sent; verify it in Google Forms.';status.dataset.state='success';comment.reset();}
 catch{status.textContent=fa?'ارسال انجام نشد؛ اتصال اینترنت را بررسی کن.':'Could not submit the form.';status.dataset.state='error';}
 finally{btn.disabled=false;btn.textContent=old;}
});
// Load only approved public comments
async function loadComments(){const box=$('#published-comments');if(!box||!API)return;try{const res=await fetch(API+'/api/comments',{headers:{Accept:'application/json'}});if(!res.ok)return;const data=await res.json();(data.comments||[]).slice(0,8).forEach(c=>{const item=document.createElement('article');item.className='published-comment';const name=document.createElement('b');name.textContent=c.name;const p=document.createElement('p');p.textContent=c.message;item.append(name,p);box.append(item)})}catch{}}loadComments();
})();
