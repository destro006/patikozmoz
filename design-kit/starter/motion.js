(() => {
 'use strict';
 const scene=document.getElementById('pet-scene');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const fine=matchMedia('(hover: hover) and (pointer: fine)');
 let visible=true,frame=0,targetX=0,targetY=0,x=0,y=0;
 const clamp=(v,min,max)=>Math.min(max,Math.max(min,v));
 function update(){
  frame=0;
  if(reduced.matches||document.hidden||!visible)return;
  x+=(targetX-x)*.13;y+=(targetY-y)*.13;
  const r=scene.getBoundingClientRect();const progress=clamp(-r.top/(r.height+innerHeight),-.2,1);
  scene.style.setProperty('--pointer-x',x.toFixed(2)+'px');scene.style.setProperty('--pointer-y',y.toFixed(2)+'px');scene.style.setProperty('--back-y',(progress*20).toFixed(2)+'px');scene.style.setProperty('--front-y',(-progress*12).toFixed(2)+'px');
  if(Math.abs(x-targetX)+Math.abs(y-targetY)>.08)schedule();
 }
 function schedule(){if(!frame)frame=requestAnimationFrame(update);}
 function reset(){targetX=targetY=x=y=0;['--pointer-x','--pointer-y','--back-y','--front-y'].forEach(p=>scene.style.removeProperty(p));document.documentElement.classList.toggle('has-motion',!reduced.matches);schedule();}
 scene.addEventListener('pointermove',e=>{if(!fine.matches||reduced.matches)return;const r=scene.getBoundingClientRect();targetX=clamp((e.clientX-r.left)/r.width-.5,-.5,.5)*12;targetY=clamp((e.clientY-r.top)/r.height-.5,-.5,.5)*8;schedule();});
 scene.addEventListener('pointerleave',()=>{targetX=targetY=0;schedule();});
 addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule,{passive:true});
 reduced.addEventListener('change',reset);fine.addEventListener('change',reset);
 document.addEventListener('visibilitychange',()=>{document.documentElement.classList.toggle('page-hidden',document.hidden);schedule();});
 const observer=new IntersectionObserver(entries=>{entries.forEach(e=>{if(e.target===scene){visible=e.isIntersecting;scene.dataset.active=String(visible);schedule();}else if(e.isIntersecting){e.target.classList.add('is-visible');observer.unobserve(e.target);}});},{threshold:.08});
 observer.observe(scene);document.querySelectorAll('[data-reveal]').forEach(e=>observer.observe(e));
 document.querySelectorAll('.product').forEach(card=>{card.addEventListener('pointermove',e=>{if(reduced.matches||!fine.matches)return;const r=card.getBoundingClientRect();card.style.setProperty('--rx',(-(e.clientY-r.top-r.height/2)/r.height*3).toFixed(2)+'deg');card.style.setProperty('--ry',((e.clientX-r.left-r.width/2)/r.width*3).toFixed(2)+'deg');});card.addEventListener('pointerleave',()=>{card.style.removeProperty('--rx');card.style.removeProperty('--ry');});});
 reset();
 const products=[{id:'bowl',name:'Seramik Mama Kabı',image:'../assets/product-bowl.png'},{id:'toy',name:'Tüylü Kedi Oyuncağı',image:'../assets/product-feather-wand.png'},{id:'bed',name:'Konforlu Evcil Hayvan Yatağı',image:'../assets/product-bed.png'},{id:'collar',name:'Mint Yürüyüş Tasması',image:'../assets/product-collar.png'}];
 const cart=new Map();const status=document.getElementById('status');let toastTimer;
 function toast(text){status.textContent=text;status.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>status.classList.remove('show'),2300);}
 function renderCart(){const host=document.getElementById('cart-items');host.replaceChildren();let count=0;cart.forEach((qty,id)=>{count+=qty;const p=products.find(item=>item.id===id);const row=document.createElement('div');row.className='cart-row';const image=document.createElement('img');image.src=p.image;image.alt='';const text=document.createElement('span');text.textContent=p.name+' × '+qty;const remove=document.createElement('button');remove.type='button';remove.textContent='Kaldır';remove.setAttribute('aria-label',p.name+' örnek sepetten kaldır');remove.addEventListener('click',()=>{cart.delete(id);renderCart();document.querySelector('#cart-dialog [data-close]').focus();});row.append(image,text,remove);host.append(row);});if(!count){const p=document.createElement('p');p.textContent='Örnek sepetiniz boş.';host.append(p);}document.getElementById('count').textContent=String(count);}
 document.querySelectorAll('.add').forEach(button=>button.addEventListener('click',()=>{const id=button.dataset.product;cart.set(id,(cart.get(id)||0)+1);renderCart();toast('Örnek sepete eklendi.');}));
 document.querySelectorAll('.cart-open').forEach(button=>button.addEventListener('click',()=>{renderCart();document.getElementById('cart-dialog').showModal();}));
 document.querySelectorAll('[data-close]').forEach(button=>button.addEventListener('click',()=>button.closest('dialog').close()));
 document.getElementById('favorite').addEventListener('click',e=>{const b=e.currentTarget;const on=b.getAttribute('aria-pressed')!=='true';b.setAttribute('aria-pressed',String(on));toast(on?'Tasarım beğenildi.':'Beğeni kaldırıldı.');});
 const search=document.getElementById('search-input');function searchResults(){const results=document.getElementById('search-results');results.replaceChildren();const value=search.value.trim().toLocaleLowerCase('tr');const matches=products.filter(p=>p.name.toLocaleLowerCase('tr').includes(value));matches.forEach(p=>{const link=document.createElement('a');link.className='result';link.href='#'+(p.id==='collar'?'routine':p.id);link.textContent=p.name;link.addEventListener('click',()=>document.getElementById('search-dialog').close());results.append(link);});if(!matches.length)results.textContent='Bu örnekte eşleşen ürün bulunamadı.';}
 document.getElementById('search-open').addEventListener('click',()=>{searchResults();document.getElementById('search-dialog').showModal();search.focus();});search.addEventListener('input',searchResults);
 function routineResult(){const kind=document.getElementById('pet-kind').value;const rhythm=document.getElementById('pet-rhythm').selectedOptions[0].textContent.toLocaleLowerCase('tr');const priority=document.getElementById('pet-priority').value;const host=document.getElementById('routine-result');host.replaceChildren();if((kind==='dog'&&priority==='play')||(kind==='cat'&&priority==='walk')){host.textContent='Bu tür ve öncelik için pakette uygun bir görsel örneği yok. Diğer önceliklere bakabilirsiniz.';return;}const id={feeding:'bowl',play:'toy',walk:'collar',rest:'bed'}[priority];const p=products.find(item=>item.id===id);const image=document.createElement('img');image.src=p.image;image.alt='';const copy=document.createElement('p');copy.textContent=p.name+' — '+rhythm+' günlük ritminiz için seçtiğiniz kategorinin görsel örneği.';const add=document.createElement('button');add.type='button';add.className='pill ivory';add.textContent='Örnek sepete ekle';add.addEventListener('click',()=>{cart.set(id,(cart.get(id)||0)+1);renderCart();toast('Örnek sepete eklendi.');});host.append(image,copy,add);}
 ['pet-kind','pet-rhythm','pet-priority'].forEach(id=>document.getElementById(id).addEventListener('change',routineResult));routineResult();renderCart();
})();
