// Seed businesses (fictional). Each one is a separate outlet with its own login, menu, orders and tokens.
const F={idli:['Idli Sambar',35,'Breakfast','🍘'],dosa:['Masala Dosa',50,'Breakfast','🌯'],poori:['Poori Masala',45,'Breakfast','🫓'],thali:['Veg Thali',80,'Meals','🍱'],rice:['Veg Fried Rice',70,'Meals','🍚'],meals:['Full Meals',100,'Meals','🍛'],samosa:['Samosa (2 pcs)',25,'Snacks','🥟'],sand:['Veg Sandwich',40,'Snacks','🥪'],pakoda:['Onion Pakoda',30,'Snacks','🧅'],puff:['Veg Puff',20,'Snacks','🥐'],chai:['Masala Chai',12,'Beverages','☕'],coffee:['Filter Coffee',20,'Beverages','☕'],lemon:['Lemon Juice',20,'Beverages','🍋'],mango:['Mango Juice',40,'Beverages','🥭']};
const ABC='ABC Engineering College',XYZ='XYZ Arts and Science College';
// [id (token prefix), college, name, area, city, email, dishes]
const SEED=[['AM',ABC,'Main Canteen','K.K. Nagar','Trichy','main@abc.demo','idli dosa thali rice samosa chai'],['AJ',ABC,'Juice Corner','K.K. Nagar','Trichy','juice@abc.demo','lemon mango sand'],['AS',ABC,'Snacks Corner','K.K. Nagar','Trichy','snacks@abc.demo','samosa puff pakoda chai'],
['XC',XYZ,'College Canteen','Thillai Nagar','Trichy','canteen@xyz.demo','poori meals sand lemon'],['XS',XYZ,'Coffee Shop','Thillai Nagar','Trichy','coffee@xyz.demo','coffee chai puff sand'],
['SM','','Sri Murugan Hotel','Mannachanallur','Trichy','murugan@hotel.demo','idli poori meals pakoda coffee'],['AB','','Anandha Bhavan','Srirangam','Trichy','anandha@hotel.demo','dosa thali rice samosa coffee'],['FB','','Fresh Bites Cafe','Cantonment','Trichy','fresh@hotel.demo','sand puff rice mango']]
.map(([id,college,name,area,city,email,d])=>({id,college,name,area,city,email,type:college?'college':'hotel',address:`${area}, ${city}, Tamil Nadu`,menu:d.split(' ').map(k=>{const[n,price,cat,icon]=F[k];return{id:k,name:n,price,cat,icon}})}));
const STEPS=['Order Received','Preparing','Ready','Completed'],TABS=['New','Preparing','Ready','Completed'];
const $=s=>document.querySelector(s),esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const read=(k,d,s=localStorage)=>{try{return JSON.parse(s.getItem(k))??d}catch{return d}};
const write=(k,v,s=localStorage)=>{try{s.setItem(k,JSON.stringify(v));return true}catch{toast('Could not save. Allow browser storage and retry.');return false}};
const db=()=>read('sc.db2',null)||{biz:structuredClone(SEED),orders:[],seq:{}};
const save=d=>write('sc.db2',d),biz=(id,d=db())=>d.biz.find(b=>b.id==id),me=()=>read('sc.staff',null,sessionStorage);
const hash=async p=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(p)))].map(x=>x.toString(16).padStart(2,'0')).join('');
const where=b=>esc(`${b.college?b.college+', ':''}${b.area}, ${b.city}`);
const pic=m=>`<div class="pic" role="img" aria-label="${esc(m.name)}">${m.img?`<img src="${esc(m.img)}" alt="" onerror="this.replaceWith('${m.icon}')">`:m.icon}</div>`;
let shop='',cat='All',query='',place_='',tab=0,cart=read('sc.cart2',{b:'',q:{}},sessionStorage),custName='',err='';
function toast(t){const e=$('#toast');e.textContent=t;e.style.display='block';clearTimeout(toast.t);toast.t=setTimeout(()=>e.style.display='none',3500)}
const items=()=>{const m=biz(cart.b)?.menu||[];return Object.entries(cart.q).map(([id,q])=>({...m.find(x=>x.id==id),q})).filter(i=>i.name)};
const total=l=>l.reduce((a,i)=>a+i.price*i.q,0);
const lines=l=>l.map(i=>`<div class="row"><span>${esc(i.name)} × ${i.q}</span><b>₹${i.price*i.q}</b></div>`).join('');
const empty=(t,href,l)=>`<div class="card narrow"><p>${t}</p><a class="btn" href="${href}">${l}</a></div>`;
const chips=(list,cur,a)=>`<div class="chips">${list.map(([v,l])=>`<button class="${v==cur?'':'alt'}" data-a="${a}" data-v="${v}">${l}</button>`).join('')}</div>`;

function cards(){const l=(biz(shop)?.menu||[]).filter(m=>(cat=='All'||m.cat==cat)&&m.name.toLowerCase().includes(query.toLowerCase()));
return l.map(m=>`<article class="card">${pic(m)}<h3>${esc(m.name)}</h3><div class="row"><b>₹${m.price}</b><span class="tag">${m.out?'Sold out':'Available'}</span></div><button data-a="add" data-v="${m.id}" ${m.out?'disabled':''}>Add to cart</button></article>`).join('')||'<p>No dishes to show. Try another search or category.</p>'}
function places(type){const q=place_.toLowerCase(),all=db().biz.filter(b=>b.type==type),match=b=>`${type=='college'?b.college:b.name} ${b.area} ${b.city}`.toLowerCase().includes(q),l=all.filter(match);
const card=(href,title,sub,extra)=>`<a class="card link" href="${href}"><h3>${esc(title)}</h3><p>${sub}</p><p>${extra}</p></a>`;
const out=type=='hotel'?l.map(b=>card('#menu/'+b.id,b.name,where(b),b.menu.slice(0,3).map(m=>`${m.icon} ${esc(m.name)} ₹${m.price}`).join('<br>')||'Menu coming soon'))
:[...new Set(l.map(b=>b.college))].map(c=>{const g=l.filter(b=>b.college==c);return card('#college/'+encodeURIComponent(c),c,esc(g[0].area+', '+g[0].city),g.length+' canteen(s)')});
return out.join('')||'<p>Nothing found. Check the spelling or try a city such as Trichy.</p>'}
const finder=(type,title,hint)=>`<h2>${title}</h2><input id="place" data-type="${type}" type="search" placeholder="${hint}" aria-label="${hint}" value="${esc(place_)}"><p>Manual search over sample locations. No GPS is used.</p><div class="grid" id="places">${places(type)}</div>`;
const field=(n,l,t='text',r='required')=>`<label>${l}<input name="${n}" type="${t}" ${r} maxlength="80"></label>`;
const views={
home:()=>`<section class="hero"><div><h1>Order First. Get Your Token. Skip the Queue.</h1><p>Pre-order from your college canteen or neighbourhood hotel, then collect when your token is ready.</p><a class="btn" href="#colleges">College Canteens</a> <a class="btn" href="#hotels">Small Hotels</a><p><a href="#register">Register your business</a></p></div><div class="ticket">Sample token<strong>A-101</strong>Ready for pickup</div></section><h2>How it works</h2><div class="grid">${[['1. Choose','Pick a canteen or hotel and add food.'],['2. Get a token','Confirm and receive a unique number.'],['3. Track','See when the kitchen is preparing it.'],['4. Collect','Show your token and pay at the counter.']].map(([h,t])=>`<div class="card"><h3>${h}</h3><p>${t}</p></div>`).join('')}</div>`,
colleges:()=>finder('college','Find your college','Search college, city or area'),
hotels:()=>finder('hotel','Find a small hotel','Search hotel, city or area'),
college:n=>{const c=decodeURIComponent(n||''),l=db().biz.filter(b=>b.college==c);return `<p><a href="#colleges">Back to colleges</a></p><h2>${esc(c)}</h2><div class="grid">${l.map(b=>`<a class="card link" href="#menu/${b.id}"><h3>${esc(b.name)}</h3><p>${b.menu.length} dishes</p></a>`).join('')}</div>`},
menu:id=>{const b=biz(id);if(!b)return empty('Choose a canteen or hotel first.','#home','Choose location');if(shop!=id){shop=id;cat='All';query=''}return `<h2>${esc(b.name)}</h2><p>${where(b)}</p><input id="search" type="search" placeholder="Search dishes" aria-label="Search dishes" value="${esc(query)}">${chips(['All','Breakfast','Meals','Snacks','Beverages'].map(c=>[c,c]),cat,'cat')}<div class="grid" id="list">${cards()}</div>`},
cart:()=>{const l=items();return l.length?`<div class="card narrow"><h2>Your cart</h2><p>${esc(biz(cart.b).name)}</p>${l.map(i=>`<div class="row"><span>${esc(i.name)}<br>₹${i.price*i.q}</span><span><button class="alt" data-a="dec" data-v="${i.id}" aria-label="Decrease">−</button> ${i.q} <button class="alt" data-a="inc" data-v="${i.id}" aria-label="Increase">+</button> <button class="alt" data-a="del" data-v="${i.id}">Remove</button></span></div>`).join('')}<h3>Total ₹${total(l)}</h3><a class="btn" href="#confirm">Proceed to confirmation</a></div>`:empty('Your cart is empty.','#home','Choose location')},
confirm:()=>{const l=items();return l.length?`<div class="card narrow"><h2>Confirm order</h2><p>${esc(biz(cart.b).name)}</p>${lines(l)}<h3>Total ₹${total(l)} (pay at counter)</h3><label for="name">Your name</label><input id="name" maxlength="30" value="${esc(custName)}"><p class="error" role="alert">${err}</p><button data-a="place">Confirm order</button></div>`:empty('There is nothing to confirm.','#home','Choose location')},
track:t=>{const o=db().orders.find(o=>o.token==t),mine=read('sc.mine',[],sessionStorage);
return `<div class="narrow"><h2>Track your order</h2><input id="tok" placeholder="Token, e.g. AM-101" aria-label="Token number"><button data-a="find">Track token</button><div class="chips">${mine.map(m=>`<a class="tag" href="#track/${m}">${m}</a>`).join('')}</div>${o?`<div class="ticket">${esc(biz(o.bid)?.name||'')}<strong>${o.token}</strong>${STEPS[o.status]}</div><div class="steps">${STEPS.map((s,i)=>`<div class="${i<=o.status?'done':''}">${s}</div>`).join('')}</div><div class="card">${lines(o.items)}<h3>Total ₹${o.total}</h3></div>`:t?'<p class="error">No order found for that token.</p>':''}</div>`},
register:()=>`<form class="card narrow" id="register"><h2>Register your business</h2><label>Business type<select name="type"><option value="college">College Canteen</option><option value="hotel">Small Hotel</option></select></label>${field('name','Business / hotel / canteen name')}${field('college','College name (canteens only)','text','')}${field('address','Full address')}${field('city','City')}${field('area','Area')}${field('phone','Contact number','tel')}${field('staffName','Staff name')}${field('email','Email','email')}${field('pass','Password (6+ characters, demo only)','password','required minlength="6"')}<p class="error" role="alert">${err}</p><button>Create account</button></form>`,
staff:()=>{const d=db(),b=biz(me(),d);if(!b)return `<form class="card narrow" id="login"><h2>Staff login</h2>${field('u','Email','email')}${field('p','Password','password')}<p class="error" role="alert">${err}</p><button>Log in</button> <a href="#register">Register business</a><p>Demo password for all sample accounts: demo123<br>${SEED.map(x=>`${x.email} (${x.name}${x.college?', '+x.college.split(' ')[0]:''})`).join('<br>')}</p></form>`;
const mine=d.orders.filter(o=>o.bid==b.id),l=mine.filter(o=>o.status==tab);
return `<div class="row"><div><h2>${esc(b.name)}</h2><p>${where(b)}</p></div><span><button class="alt" data-a="logout">Log out</button> <button class="alt" data-a="reset">${views.sure?'Tap again to erase your orders':'Clear my orders'}</button></span></div>${chips(TABS.map((n,i)=>[i,`${n} (${mine.filter(o=>o.status==i).length})`]),tab,'tab')}<div class="grid">${l.map(o=>`<article class="card"><div class="row"><h2>${o.token}</h2><span class="tag">${TABS[o.status]}</span></div><p>${esc(o.name)}<br>${o.time}</p>${lines(o.items)}<h3>₹${o.total}</h3>${o.status<3?`<button data-a="next" data-v="${o.token}">Mark ${STEPS[o.status+1]}</button>`:''}</article>`).join('')||`<p>No ${TABS[tab].toLowerCase()} orders.</p>`}</div>
<h2 style="margin-top:32px">Food menu</h2><div class="grid">${b.menu.map(m=>`<div class="card"><h3>${m.icon} ${esc(m.name)}</h3><label>Price ₹<input type="number" min="1" data-price="${m.id}" value="${m.price}"></label><div class="row"><button class="${m.out?'alt':''}" data-a="stock" data-v="${m.id}">${m.out?'Sold out':'Available'}</button><button class="alt" data-a="remove" data-v="${m.id}">Remove</button></div></div>`).join('')}
<form class="card" id="dish"><h3>Add a dish</h3>${field('name','Dish name')}${field('price','Price ₹','number','required min="1"')}<label>Category<select name="cat"><option>Breakfast</option><option>Meals</option><option>Snacks</option><option>Beverages</option></select></label>${field('img','Photo link (optional)','url','')}<button>Add dish</button></form></div>`}};

function render(){const[r,arg]=(location.hash.slice(1)||'home').split('/'),v=views[r]?r:'home';
$('#nav').innerHTML=[['home','Home'],['cart',`Cart (${items().reduce((a,i)=>a+i.q,0)})`],['track','Track'],['staff','Staff']].map(([h,l])=>`<a href="#${h}" class="${h==v?'on':''}">${l}</a>`).join('');
$('#app').innerHTML=views[v](arg)}

function place(btn){custName=$('#name').value.trim();if(!custName){err='Enter your name so staff can confirm your order.';return render()}
btn.disabled=true;btn.textContent='Placing order…';
setTimeout(()=>{const d=db(),b=biz(cart.b,d),l=items();if(!b||!l.length){err='Your cart changed. Add items again.';return render()}
if(l.some(i=>i.out)||l.length<Object.keys(cart.q).length){err='An item is no longer available. Remove it from your cart.';return render()}
d.seq[b.id]=(d.seq[b.id]||100)+1;const token=b.id+'-'+d.seq[b.id];
d.orders.push({token,bid:b.id,name:custName,items:l.map(({name,price,q})=>({name,price,q})),total:total(l),status:0,time:new Date().toLocaleTimeString()});
if(!save(d))return render();
cart={b:'',q:{}};write('sc.cart2',cart,sessionStorage);write('sc.mine',[...read('sc.mine',[],sessionStorage),token],sessionStorage);location.hash='track/'+token},600)}

document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b)return;const{a,v}=b.dataset,d=db(),sure=views.sure;views.sure=false;err='';
if(a=='place')return place(b);
if(a=='find'){const t=$('#tok').value.trim().toUpperCase();if(t)location.hash='track/'+t;return}
if(a=='cat')cat=v;if(a=='tab')tab=+v;
if(a=='add'){if(cart.b!=shop){if(items().length)toast('Cart restarted: one outlet per order.');cart={b:shop,q:{}}}else toast('Added to cart');cart.q[v]=(cart.q[v]||0)+1}
if(a=='inc')cart.q[v]++;if(a=='dec'&&cart.q[v]>1)cart.q[v]--;if(a=='del')delete cart.q[v];
// Staff actions only ever touch the logged-in business
const own=biz(me(),d);
if(own){if(a=='next'){const o=d.orders.find(o=>o.token==v&&o.bid==own.id);if(o&&o.status<3)o.status++;save(d)}
if(a=='stock'){const m=own.menu.find(m=>m.id==v);m.out=!m.out;save(d)}
if(a=='remove'){own.menu=own.menu.filter(m=>m.id!=v);save(d)}
if(a=='reset'){if(sure){d.orders=d.orders.filter(o=>o.bid!=own.id);save(d)}else views.sure=true}}
if(a=='logout'){write('sc.staff',null,sessionStorage);tab=0}
write('sc.cart2',cart,sessionStorage);render()});
document.addEventListener('input',e=>{const t=e.target;if(t.id=='search'){query=t.value;$('#list').innerHTML=cards()}if(t.id=='place'){place_=t.value;$('#places').innerHTML=places(t.dataset.type)}if(t.id=='name')custName=t.value});
document.addEventListener('change',e=>{const id=e.target.dataset.price;if(!id)return;const d=db(),m=biz(me(),d)?.menu.find(m=>m.id==id),p=Math.round(+e.target.value);if(m&&p>0){m.price=p;save(d);toast('Price saved')}else toast('Enter a price of ₹1 or more.')});
document.addEventListener('submit',async e=>{e.preventDefault();const f=e.target,x=Object.fromEntries([...new FormData(f)].map(([k,v])=>[k,v.trim()])),d=db();err='';
if(f.id=='login'){const h=await hash(x.p),b=d.biz.find(b=>b.email==x.u.toLowerCase());if(b&&h==(b.hash||await hash('demo123'))){write('sc.staff',b.id,sessionStorage);tab=0}else err='Wrong email or password.';render()}
if(f.id=='register'){x.email=x.email.toLowerCase();
if(x.type=='college'&&!x.college)err='Enter the college name.';else if(d.biz.some(b=>b.email==x.email))err='That email is already registered. Log in instead.';
if(err){f.querySelector('.error').textContent=err;return}
const{pass,...info}=x,id='R'+(d.biz.filter(b=>b.hash).length+1);if(x.type=='hotel')info.college='';
d.biz.push({...info,id,hash:await hash(pass),menu:[]});if(save(d)){write('sc.staff',id,sessionStorage);location.hash='staff';toast('Account created. Add your first dish.')}}
if(f.id=='dish'){const b=biz(me(),d);if(!b||!x.name||!(+x.price>0))return;b.menu.push({id:'d'+Date.now(),name:x.name,price:Math.round(+x.price),cat:x.cat,img:x.img,icon:'🍽️'});save(d);render()}});
addEventListener('hashchange',()=>{err='';place_='';render();scrollTo(0,0)});
addEventListener('storage',e=>{if(e.key!='sc.db2'||$('#login')||$('#register')||document.activeElement.tagName=='INPUT')return;const t=location.hash.split('/')[1],o=db().orders.find(o=>o.token==t);render();if(o&&o.status==2)toast(`Token ${t} is ready. Collect your food.`)});
render();
