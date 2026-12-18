const directions = [
  ['Gallery', 'White space, a quiet sidebar and three equal columns.'],
  ['Studio', 'Oversized photos, blue accents and a two-column layout.'],
  ['Index', 'A monochrome catalogue with a row for each piece.'],
  ['Folk', 'Woven borders, warm ivory and folk motifs in red and blue.'],
  ['Gazette', 'A newspaper masthead, fine rules and a featured piece.'],
  ['Cottage', 'An engraved farmhouse, pine green and framed photographs.']
];
const items = [
  ['Speckled stoneware mug',32,'Maarja Kask','Tartu','Ceramics','A wheel-thrown mug with a generous handle and a warm, speckled glaze. The unglazed base lets the natural colour of the clay show through.', 'os'],
  ['Moss wool throw',98,'Liina Tamm','Viljandi','Textiles','A handwoven wool throw with a deep moss colour and long, hand-knotted fringe. Fold it at the end of a bed or keep it close to a reading chair.', 'so'],
  ['Ash wood basket',65,'Jaan Saar','Saaremaa','Woodwork','Thin strips of ash are woven by hand around a sturdy oval base. A single bentwood handle makes it easy to carry to the market.', 'c'],
  ['Patterned wool mittens',46,'Kadi Mets','Muhu','Textiles','A pair of hand-knit mittens in brick red and natural wool, with ribbed cuffs and a repeating eight-point star.', 'o'],
  ['Turned walnut bowl',74,'Peeter Sepp','Võru','Woodwork','Turned from one piece of walnut, this shallow bowl shows the changing grain of the wood across its broad rim.', 's'],
  ['Baltic blue vase',54,'Maarja Kask','Tartu','Ceramics','A hand-thrown stoneware vase with a narrow neck. Pools of blue glaze settle along the rounded shoulders of each piece.', 'osc']
].map(([name,price,maker,town,category,description,shipping],id)=>({name,price,maker,town,category,description,shipping,id}));
const icons = {
  layers:'<path d="M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5"/>',
  grid:'<path d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z"/>',
  heart:'<path d="M20.7 5.7a5.55 5.55 0 0 0-7.9 0l-.8.85-.8-.85a5.55 5.55 0 0 0-7.9 7.8L12 22l8.7-8.5a5.55 5.55 0 0 0 0-7.8Z"/>',
  user:'<circle cx="12" cy="7" r="4"/><path d="M4.5 21c.1-9 14.9-9 15 0"/>',
  bag:'<path d="M4 7h16l1 14H3L4 7zm4 1V6a4 4 0 0 1 8 0v2"/>',
  search:'<circle cx="10.5" cy="10.5" r="7.5"/><path d="m16 16 6 6"/>',
  up:'<path d="M5 19 19 5M6 5h13v13"/>',
  down:'<path d="m6 9 6 6 6-6"/>',
  right:'<path d="m9 6 6 6-6 6"/>',
  back:'<path d="M21 12H3m7-7-7 7 7 7"/>',
  menu:'<path d="M2 6h20M2 12h20M2 18h20"/>',
  close:'<path d="m5 5 14 14M19 5 5 19"/>',
  picture:'<rect x="2" y="3" width="20" height="18" rx="2"/><circle cx="8" cy="9" r="2"/><path d="m3 18 5-5 3 3 5-6 6 7"/>',
  mail:'<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m2 5 10 8L22 5"/>',
  pin:'<circle cx="12" cy="10" r="3"/><path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z"/>'
};
const icon = name => `<svg class="icon ${name}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name]}</svg>`;
const star = `<svg class="star" viewBox="0 0 40 40" aria-hidden="true" fill="currentColor">${Array.from({length:8},(_,i)=>`<path transform="rotate(${i*45} 20 20)" d="M20 0 23.6 6.5 20 17 16.4 6.5ZM20 5l-1 2 1 4 1-4Z" fill-rule="evenodd"/>`).join('')}<path d="M20 17l3 3-3 3-3-3z"/></svg>`;
const $ = s=>document.querySelector(s);
const panel = $('#panel');
const esc = s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const no = n => String(n).padStart(2,'0');
const price = n=>'€'+Number(n).toLocaleString('en-IE',{minimumFractionDigits:n%1?2:0});
const saved = new Set(), bag = new Map(), choices = new Map();
const miniature = new URLSearchParams(location.search).has('mini');
const categories = ['All categories','Ceramics','Textiles','Woodwork'];
let theme, page, id, loggedIn=false, draft=null, photos=[], photoIndex=0;
let term='', category=0, sort=0;
const href = (dest,design=theme)=>'#'+design+'/'+dest;
const current = ()=>page+(page==='piece'?'/'+id:'');
const navigate = dest=>{if(location.hash===href(dest)) render(); else location.hash=href(dest)};
function toolbar(){
  return `<div class="bar"><span class="previewLabel">${icon('layers')}Design preview</span>
    <nav aria-label="Design options">${directions.map(([name],i)=>`<a href="${href(current(),i+1)}" ${theme===i+1?'aria-current="true"':''}><span>${no(i+1)}</span> ${name}</a>`).join('')}</nav>
    <button data-action="compare">${icon('grid')}Compare<span> all</span></button></div>`;
}
function compare(){
  const screen=page==='piece'&&id!==6?current():page==='sell'?'sell':'shop';
  const query=screen==='sell'&&loggedIn?'?mini&listing':'?mini';
  openPanel('Compare designs', `<div class="overview">${directions.map(([name,copy],i)=>`
    <a href="${href(current(),i+1)}" data-action="choose" class="${theme===i+1?'selected':''}">
    <div class="mini"><iframe inert tabindex="-1" title="${name} preview" src="${query}#${i+1}/${screen}"></iframe></div>
    <h3>${no(i+1)} &nbsp; ${name}</h3><p>${copy}</p></a>`).join('')}</div>`,'compare');
}
function navigation(){
  const links=[['shop','Shop'],['makers','Our makers'],['about','About us'],['delivery','Delivery']];
  return `<nav class="navigation" aria-label="Shop navigation">${links.map(([key,label])=>`<a href="${href(key)}" ${(page==='piece'?'shop':page)===key?'aria-current="page"':''}>${label}</a>`).join('')}
    <a href="${href('sell')}" class="sell" ${page==='sell'?'aria-current="page"':''}>Sell your work ${icon('up')}</a></nav>`;
}
function header(){
  const badge='<span class="origin"><i></i>Made in Estonia</span>';
  const account=`<div class="actions">
    <button data-action="account" aria-label="${loggedIn?'My studio':'Sign in'}">${icon('user')}<span>${loggedIn?'My studio':'Sign in'}</span></button>
    <a href="${href('saved')}" aria-label="Saved pieces">${icon('heart')}${saved.size?`<sup>${saved.size}</sup>`:''}</a>
    <button data-action="bag" aria-label="Shopping bag">${icon('bag')}<span>Bag</span> (${bag.size})</button></div>`;
  const logo=`<a class="brand" href="${href('shop')}">${star}Käsitöö${theme===4?star:''}</a>`;
  const mobile=`<button class="mobile" data-action="menu" aria-label="Open menu">${icon('menu')}</button>`;
  if(theme<4) return `<header>${mobile}${logo}${navigation()}${badge}</header>${account}`;
  return `<header><div class="mast">${mobile}${badge}
    <div class="sign">${logo}<small>Estonian handicrafts</small></div>${account}</div>${navigation()}</header>`;
}
function imageFor(item,idx=0){
  if(item.id===6&&photos[idx]==='sample') return imageFor(items[0]);
  if(item.id===6) return `<img class="photo" src="${photos[idx]}" alt="${esc(item.name)}">`;
  return `<span class="photo" role="img" aria-label="${item.name}" style="background-position:${item.id%3*50}% ${item.id<3?0:100}%"></span>`;
}
const saveButton = item=>`<button data-action="save" data-id="${item.id}" aria-pressed="${saved.has(item.id)}" aria-label="Save ${esc(item.name)}" class="save">${icon('heart')}</button>`;
function card(item,i){
  return `<article><a href="${href('piece/'+item.id)}">
    ${theme===3?`<small>№ ${no(i+1)}</small>`:''}
    <div class="frame">${imageFor(item)}</div>
    <div class="caption"><div><h3>${esc(item.name)}</h3><p>${item.maker} <span>·</span> ${item.town}</p></div>
    ${theme===3?`<span class="kind">${item.category}</span>`:''}
    <strong>${price(item.price)}</strong></div>
    ${theme===5&&i===0?`<p class="lead">${item.description}</p>`:''}</a>${saveButton(item)}</article>`;
}
function results(){
  let list=items.filter(it=>(page!=='saved'||saved.has(it.id))&&(!category||it.category===categories[category])&&
    [it.name,it.category,it.maker,it.town].join(' ').toLowerCase().includes(term.trim().toLowerCase()));
  if(sort)list.sort((a,b)=>(a.price-b.price)*(sort===1?1:-1));
  if(!list.length) return '<div class="empty"><h3>No pieces found</h3><button class="link" data-action="clear">Clear search and filters</button></div>';
  return `<div class="products ${list.length===1?'single':''}">${list.map(card).join('')}</div>`;
}
const selectOptions = (options,selected)=>options.map((key,i)=>`<option value="${i}" ${i===selected?'selected':''}>${key}</option>`).join('');
function catalog(){
  const title=page==='saved'?'Saved pieces':['Shop','The shop','Shop index','The craft shop','The collection','The shop'][theme-1];
  if(page==='saved'&&!saved.size) return `<h1>${title}</h1><p>Use the heart on a piece to save it here.</p><a class="primary" href="${href('shop')}">Browse the shop</a>`;
  return `<div class="shopHead"><h1>${title}</h1>${theme===2?'<p>Handmade in Estonia.<br>From the makers’ studios.</p>':''}</div>
    <div class="filters">
    <label class="cat"><select id="category" aria-label="Category">${selectOptions(categories,category)}</select>${icon('down')}</label>
    <label class="sorting"><span>Sort by</span><select id="sort" aria-label="Sort by">${selectOptions(['Newest first','Price low to high','Price high to low'],sort)}</select>${icon('down')}</label>
    <label class="searchBox">${icon('search')}<input type="search" aria-label="Search products" placeholder="Search products" value="${esc(term)}"></label></div>
    <section id="results" aria-label="Products">${results()}</section>`;
}

const carriers={o:'Omniva',s:'Smartpost',c:'Contact the maker'};
const lockers={o:['Tallinn · Viru Keskus','Tartu · Tasku','Pärnu · Port Artur'],s:['Tallinn · Ülemiste Keskus','Tartu · Lõunakeskus','Pärnu · Kaubamajakas']};
function deliveryFields(item){
  const [method,place]=choices.get(item.id)||[item.shipping[0],''];
  return `<fieldset><legend>Delivery</legend>
    ${[...item.shipping].map(m=>`<label class="option"><input type="radio" name="method" value="${m}" ${method===m?'checked':''}>${carriers[m]}${m==='c'?'':' parcel locker'}</label>`).join('')}
    </fieldset>
    ${method==='c'?`<p>Arrange delivery or pickup directly with ${item.maker}.</p><button class="primary" data-action="contact">${icon('mail')} Contact maker</button>`:
    `<label class="field">Pickup location in Estonia<select id="locker" required>
    <option value="">Choose a parcel locker</option>${lockers[method].map(s=>`<option ${s===place?'selected':''}>${s}</option>`).join('')}</select></label>
    <button class="primary" data-action="add">${icon('bag')} ${bag.has(item.id)?'Update bag':'Add to bag'}</button>`}
    <small class="note">Design preview · Sample delivery options</small>`;
}
function piece(item){
  return `<a class="crumb" href="${href(id===6?'sell':'shop')}">${icon('back')} ${id===6?'Edit listing':'Shop'}</a>
  <div class="piece">
  <div><div class="frame">${imageFor(item,photoIndex)}${id===6?'':saveButton(item)}</div>
  ${id===6&&photos.length>1?`<div class="thumbs">${photos.map((_,i)=>`<button data-action="photo" data-id="${i}">${imageFor(item,i)}</button>`).join('')}</div>`:''}</div>
  <div class="details"><h1>${esc(item.name)}</h1>
    <p class="maker">${item.maker} · ${item.town}</p><strong>${price(item.price)}</strong>
    ${item.description?`<p>${item.description}</p>`:''}
    <div id="shipping">${deliveryFields(item)}</div></div></div>`;
}
function sell(){
  if(!loggedIn) return `<div class="login"><div>${star}<h1>Sell your work</h1>
    <p>Sign in or create a maker account to list your first piece.</p>
    <button class="social" data-action="login"><b class="google">G</b>Continue with Google</button>
    <button class="social" data-action="login"><b class="facebook">f</b>Continue with Facebook</button>
    <small class="note">Both buttons open a sample account. No login details are needed.</small></div>
    <div class="quilt">${[3,1,2,0].map(i=>imageFor(items[i])).join('')}</div></div>`;
  return `<div class="listing"><h1>List a piece</h1>
    <form id="listing"><div><h3>Photos</h3>
    <label class="upload">${icon('picture')} Add photos<input type="file" id="photos" accept="image/*" multiple></label>
    <div id="thumbs" class="thumbs">${thumbnails()}</div>
    <button type="button" class="link" data-action="sample" ${photos.includes('sample')?'hidden':''}>Try a sample photo</button></div>
    <div><label class="field">Name<input required name="title" maxlength="80" pattern=".*\\S.*" placeholder="e.g. Handwoven scarf" value="${esc(draft?.name||'')}"></label>
    <label class="field">Price (€)<input type="number" step="0.01" min="0.01" name="price" placeholder="0.00" required value="${draft?.price||''}"></label>
    <fieldset><legend>Delivery options</legend>
    ${Object.entries(carriers).map(([m,name])=>`<label class="option"><input type="checkbox" name="method" value="${m}" ${draft?.shipping.includes(m)?'checked':''}>${m==='c'?'Let buyers contact me':name+' parcel lockers'}</label>`).join('')}</fieldset>
    <label class="field" id="contactField" ${draft?.shipping.includes('c')?'':'hidden'}>Public email or phone<input name="contact" placeholder="maker@example.com" value="${esc(draft?.contact||'')}"></label>
    <p role="alert"></p><button class="primary">Preview listing ${icon('up')}</button>
    <small class="note">Only you can see this draft. Nothing is uploaded or published.</small></div></form></div>`;
}
function thumbnails(){
  return photos.map((src,i)=>`<button type="button" data-action="removePhoto" data-id="${i}" aria-label="Remove photo ${i+1}">${imageFor({id:6},i)}${icon('close')}</button>`).join('');
}
function readListing(){
  const data = new FormData($('#listing'));
  return {id:6,name:data.get('title').trim(),price:data.get('price'),shipping:data.getAll('method').join(''),contact:data.get('contact').trim(),maker:'Your studio',town:'Estonia'};
}
function info(){
  if(page==='makers') return `<h1>Our makers</h1><div class="makers">${items.slice(0,5).map(it=>`
  <button data-action="maker" data-id="${it.id}">${imageFor(it)}<span><b>${it.maker}</b><br>${it.category} · ${it.town}</span>${icon('up')}</button>`).join('')}</div>`;
  const about=page==='about';
  return `<div class="story"><div><h1>${about?'About us':'Delivery'}</h1>
    ${about?`<p>Käsitöö means “handicraft” in Estonian. Our shop brings together potters, weavers, knitters and woodworkers from across Estonia.</p><p>Each piece comes directly from the person who made it. Choose a maker to see their work and where it comes from.</p>`:
    `<h3>Parcel lockers</h3><p>Choose an available carrier on the product page, then select a pickup point. This preview shows sample Omniva and Smartpost locations in Estonia.</p>
    <h3>Ordering from abroad</h3><p>Look for “Contact the maker” to ask about shipping to your country and agree on a delivery cost before you buy.</p>`}
    <a class="primary" href="${href(about?'makers':'shop')}">${about?'Meet the makers':'Shop all pieces'}</a></div>
    ${imageFor(items[about?3:2])}</div>`;
}
function openPanel(title,body,kind=''){
  panel.className=kind;
  panel.innerHTML=`<div class="panelHead"><h2 id="modalTitle">${title}</h2><button data-action="close" aria-label="Close">${icon('close')}</button></div>${body}`;
  if(!panel.open)panel.showModal();
}
function showBag(){
  const rows=[...bag.values()];
  openPanel('Shopping bag',rows.length?`${rows.map(({item,location})=>`
    <div class="bagItem">${imageFor(item)}<div><b>${esc(item.name)}</b><p>${location}</p><button class="link" data-action="remove" data-id="${item.id}">Remove</button></div><strong>${price(item.price)}</strong></div>`).join('')}
    <h3>Subtotal &nbsp; ${price(rows.reduce((sum,row)=>sum+Number(row.item.price),0))}</h3>
    <p>Design preview only. Checkout and payments are disabled.</p>`:'<p>Your bag is empty.</p>');
}
function render(){
  const parts=location.hash.slice(1).split('/');
  theme=directions[Number(parts[0])-1]?Number(parts[0]):1;
  page=['shop','sell','saved','makers','delivery','about','piece'].includes(parts[1])?parts[1]:'shop';
  id=Number(parts[2]);
  if(page==='piece'&&!items[id]&&!(id===6&&draft&&photos.length))page='shop';
  document.body.dataset.design=theme;
  document.body.classList.toggle('classic',theme>3);
  document.body.classList.toggle('miniature',miniature);
  document.title='Käsitöö — '+directions[theme-1][0];
  $('#preview').innerHTML=miniature?'':toolbar();
  const content=page==='shop'||page==='saved'?catalog():page==='piece'?piece(items[id]||draft):page==='sell'?sell():info();
  $('#shop').innerHTML=`${header()}<main class="${page==='piece'?'productPage':page}">${content}</main>`;
}
function resetFilters(){term='';sort=category=0}
window.addEventListener('hashchange',e=>{
  panel.close();
  const old=new URL(e.oldURL).hash.split('/').slice(1).join('/');
  const next=location.hash.split('/').slice(1).join('/');
  if(old!==next){
    if(next==='saved'||old==='saved')resetFilters();
    photoIndex=0;
    window.scrollTo(0,0);
  }
  render();
});
document.addEventListener('click',e=>{
  const button=e.target.closest('button,a');
  if(!button)return;
  const n=Number(button.dataset.id);
  if(button.matches('.navigation a,.brand,.makers a,.story a,.shop a.primary,.saved a.primary')){
    resetFilters();panel.close();
    if(button.hash===location.hash)render();
  }
  switch(button.dataset.action){
    case 'menu':openPanel('Käsitöö',navigation(),'menuPanel');break;
    case 'compare':compare();break;
    case 'choose':case 'close':panel.close();break;
    case 'clear':resetFilters();render();break;
    case 'maker':resetFilters();term=items[n].maker;navigate('shop');break;
    case 'save':saved.has(n)?saved.delete(n):saved.add(n);render();break;
    case 'account':case 'login':
      if(button.dataset.action==='login'){loggedIn=true;render()}
      else navigate('sell');
      break;
    case 'contact':openPanel('Contact '+(items[id]||draft).maker,`<p>Ask about delivery, pickup or the piece itself.</p><b>${esc(id===6?draft.contact:items[id].maker.split(' ')[0].toLowerCase()+'@example.com')}</b><p class="note">Preview only. No message will be sent.</p>`);break;
    case 'bag':showBag();break;
    case 'add':{
      const locker=$('#locker');
      if(!locker.reportValidity())break;
      const method=$('input[name=method]:checked').value;
      bag.set(id,{item:items[id]||draft, location:carriers[method]+' · '+locker.value});
      render();showBag();break;
    }
    case 'remove':bag.delete(n);render();showBag();break;
    case 'photo':photoIndex=n;render();break;
    case 'sample':{
      photos.push('sample');button.hidden=true;$('#thumbs').innerHTML=thumbnails();$('[role=alert]').textContent='';break;
    }
    case 'removePhoto':
      if(photos[n].startsWith('blob:')) URL.revokeObjectURL(photos[n]);
      photos.splice(n,1);
      $('#thumbs').innerHTML=thumbnails();
      $('[data-action=sample]').hidden=photos.includes('sample');
      break;
  }
});
document.addEventListener('input',e=>{
  if(e.target.type==='search'){term=e.target.value;$('#results').innerHTML=results()}
  if(e.target.closest('#listing')){
    draft=readListing();
    $('#contactField').hidden=!draft.shipping.includes('c');
    $('[role=alert]').textContent='';
  }
});
document.addEventListener('change',e=>{
  const el=e.target;
  if(el.id==='sort'||el.id==='category'){
    sort=Number($('#sort').value);category=Number($('#category').value);
    $('#results').innerHTML=results();
  }
  if(el.closest('#shipping')){
    const method=$('#shipping input:checked').value;
    choices.set(id,[method,el.id==='locker'?el.value:'']);
    if(el.id!=='locker')$('#shipping').innerHTML=deliveryFields(items[id]||draft);
  }
  if(el.id==='photos'){
    for(const file of el.files)if(file.type.startsWith('image/'))photos.push(URL.createObjectURL(file));
    $('#thumbs').innerHTML=thumbnails();el.value='';
  }
});
document.addEventListener('submit',e=>{
  e.preventDefault();draft=readListing();
  const error=!photos.length?'Add a photo to continue.':!draft.shipping?'Choose at least one delivery option.':draft.shipping.includes('c')&&!draft.contact?'Enter your public email or phone.':'';
  if(error){$('[role=alert]').textContent=error;return}
  choices.delete(6);bag.delete(6);navigate('piece/6');
});
if(miniature && new URLSearchParams(location.search).has('listing')) loggedIn=true;
render();

