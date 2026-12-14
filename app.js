'use strict';
const host = document.querySelector('#site');
function logo(width=46) {
  return `<img class="mark" alt="" src="mark-wz.svg" width="${width}" height="${Math.round(width*.81)}">`;
}
const icon = (name, size=20) => `<svg class="icon" width="${size}" height="${size}" viewBox="0 0 24 24" stroke-width="1.8" stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${glyphs[name]}</svg>`;
const labels = {about:'About', research:'Research', news:'News', publications:'Publications', experience:'Experience', teaching:'Teaching', funding:'Funding'};
const filters = {all:'All', journal:'Journals', conference:'Conferences', preprint:'Preprints', submitted:'Submitted'};
let filter='all';

function header() {
  const order=Object.keys(labels);
  return `<a class="skip" href="#main">Skip to content</a>
    <header><div class="wrap top">
      <a class="brand" href="#home">${logo()}${profile.name}</a>
      <nav aria-label="Sections" id="nav">
        ${order.filter(key=>key!=='news'||profile.news?.length).map(key=>`<a href="#${key}">${labels[key]}</a>`).join('')}
      </nav>
      <div class="tools">
        <button class="burger" data-action="menu" aria-controls="nav" aria-label="Menu" aria-expanded="false">${icon('Menu',23)}</button>
      </div>
    </div></header>`;
}
function portrait(){
  return `<div class="photo"><img class="portrait" alt="${profile.name}" src="portrait-4.webp" fetchpriority="high"></div>`;
}
function identity() {
  return `<div class="identity">
    <h1>${profile.name}</h1>
    <p class="role">${profile.role}</p>
    <p class="affiliation">${profile.school}<br>${profile.faculty}<br>${profile.centre}<br>${profile.university}</p>
  </div>`;
}
function actions(){
  return `<div class="actions">
    <a class="btn email" href="mailto:${profile.email}" title="${profile.email}">${icon('Mail',19)}Email me</a>
  </div>`;
}
function hero(){
  const locationText=`<p class="location">${icon('MapPin',17)} ${profile.city}</p>`;
  return `<aside><div class="sticky">${portrait()}${identity()}<div class="contact">${locationText}${actions()}${collaborationStatus()}</div></div></aside>`;
}
function bio() {
  return `<section class="bio" id="about">
    <h2>About me</h2>
    <div class="prose">
    <div>${profile.about.map(p=>`<p>${p}</p>`).join('')}</div></div>
  </section>`;
}
function currentFocus(){
  const text=profile.focus?.trim();
  if(!text)return '';
  const content=text.replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>');
  return `<section id="focus" class="research-note" aria-labelledby="focus-title">
    <h2 id="focus-title">Current Research Focus</h2>
    <p>${content}</p>
  </section>`;
}
function isOpenToCollaboration(){
  return profile.collaboration?.enabled && profile.collaboration.text?.trim();
}
function collaborationStatus(){
  if(!isOpenToCollaboration())return '';
  return '<a class="collaboration-status" href="#collaboration">Open to Collaboration</a>';
}
function collaboration(){
  if(!isOpenToCollaboration())return '';
  const text=profile.collaboration.text.trim();
  const mail=label=>`<a class="contact-link" href="mailto:${profile.email}">${label}</a>`;
  const linked=text.replace(/\*\*([^*]+)\*\*/,(_,label)=>mail(label));
  const content=linked===text?text+' '+mail(profile.email):linked;
  return `<section id="collaboration" class="research-note" aria-labelledby="invitation-title">
    <h2 id="invitation-title">Open to Collaboration</h2>
    <p>${content}</p>
  </section>`;
}
function newsBlock(archive=false){
  const items=(profile.news||[]).map((item,index)=>({...item,index})).sort((a,b)=>b.date.localeCompare(a.date));
  if(!items.length&&!archive)return '';
  const format=new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'long',year:archive?undefined:'numeric',timeZone:'UTC'});
  const row=({date,text,index})=>{
    const when=new Date(date+'T00:00:00Z');
    const time=Number.isNaN(when.valueOf())?'':`<time datetime="${date}">${format.format(when)}</time>`;
    const body=text.replace(/\*\*([^*]+)\*\*|\*([^*]+)\*/g,(_,strong,em)=>
      strong?`<strong>${strong}</strong>`:`<em>${em}</em>`);
    return `<li data-news-index="${index}">${time}<p>${body}</p></li>`;
  };
  if(!archive){
    return `<section id="news" aria-labelledby="news-heading">
      <div class="news-heading"><h2 id="news-heading">News</h2>
        <a class="news-all" href="news.html" aria-label="View all news">View all</a>
      </div>
      <ul>${items.slice(0,3).map(row).join('')}</ul>
    </section>`;
  }
  const years=new Map();
  for(const item of items){
    const year=item.date.slice(0,4);
    if(!years.has(year))years.set(year,[]);
    years.get(year).push(row(item));
  }
  const groups=Array.from(years,([year,rows])=>`<section class="news-year">
    <h2>${year||'Undated'}</h2><ul>${rows.join('')}</ul>
  </section>`).join('');
  return `<section id="news" class="news-archive" aria-labelledby="news-heading">
    <h1 id="news-heading">News archive</h1>
    ${groups||'<p>No news yet.</p>'}
  </section>`;
}
function renderNewsArchive(){
  host.innerHTML=`<header><div class="wrap top archive-top">
    <a class="brand" href="index.html">${logo()}${profile.name}</a>
    <a class="news-back" href="index.html#news">Back to homepage</a>
  </div></header>
  <main class="wrap archive-main">${newsBlock(true)}</main>`;
}
function research(){
  return `<section id="research" class="research"><h2>Research Interests</h2>
    <ul class="topics">${profile.interests.map(item=>`<li>
      <span class="topic-icon">${icon(item.icon,26)}</span>
      <p><strong>${item.title}:</strong> ${item.summary}</p>
    </li>`).join('')}</ul></section>`;
}
function publications(){
  return `<section class="pubs" id="publications">
    <div class="section-top"><h2>Publications</h2>
    <div class="filters" role="group" aria-label="Publication type">
      ${Object.entries(filters).map(([key,label])=>`<button data-filter="${key}" aria-pressed="${filter===key}">${label}</button>`).join('')}
    </div></div>
    <div id="papers" aria-live="polite"></div>
  </section>`;
}
function paperRows(){
  const list=papers.filter(p=>filter==='all'||filter===p.type);
  document.getElementById('papers').innerHTML=list.map(p=>{
    const submitted=p.type==='submitted';
    const preprint=p.type==='preprint';
    const date=submitted?'Submitted':preprint?'Preprint':p.year;
    const outlet=submitted?`<em>${p.venue}</em>`:preprint?`<em>${p.venue}</em>, ${p.year}`:
      `<em>${p.venue}</em>${p.volume?`, ${p.volume}(${p.issue}), ${p.pages}`:''}${p.location?', '+p.location:''}`;
    return `<article data-type="${p.type}">
      <div class="year${submitted||preprint?' status':''}">${date}</div>
      <div class="citation">
        <h3>${p.title}</h3>
        <p class="authors">${p.authors.replace('Weiguo Zhang','<b>Weiguo Zhang</b>')}</p>
        <div class="publication-meta">
          <div class="venue-line">
            <p class="venue">${outlet}</p>
            <div class="paper-tools">
              ${p.doi?`<a href="https://doi.org/${p.doi}" target="_blank" rel="noopener noreferrer" aria-label="DOI ${p.doi}">${icon('Link',15)} DOI</a>`:''}
              <button data-cite="${p.key}" aria-haspopup="dialog">${icon('Quote',15)} Cite</button>
            </div>
          </div>
          ${p.note?`<span class="note ${p.accepted?'accepted':''}">${p.note}</span>`:''}
        </div>
      </div></article>`;
  }).join('');
}
function historyBlock(){
  const items=kind=>`<ul>${profile[kind].map(([date,title,place])=>`<li>
    <div class="dates">${date}</div>
    <div><h4>${title}</h4><p>${place}</p></div></li>`).join('')}</ul>`;
  return `<section class="history" id="experience">
    <h2>Education &amp; experience</h2>
    <div class="track"><div><h3>${icon('GraduationCap',23)}Education</h3>${items('education')}</div>
    <div><h3>${icon('BriefcaseBusiness',21)}Appointments</h3>${items('positions')}</div></div>
    </section>
    <section class="history" id="teaching"><h2>Teaching</h2>${items('teaching')}</section>`;
}
function funding(){
  return `<section class="history" id="funding"><h2>Selected funding &amp; awards</h2>
    <ul>${profile.funding.map(([date,award,value,shortName],i)=>`<li>
      <span class="dates">${date}</span>
      <div class="award-name"><span>${award}</span><button hidden data-award="${i}" aria-haspopup="dialog" aria-label="View details for ${award}">${shortName||'Award details'}</button></div>
      ${value?`<span class="amount">${value}</span>`:''}</li>`).join('')}
    </ul>
  </section>`;
}
// Prefer the exact name. Only offer a shorter, tappable label if it cannot fit.
const awardSizes=new ResizeObserver(entries=>{
  for(const {target} of entries){
    const [name,button]=target.children;
    name.hidden=false;
    const fits=name.scrollWidth<=name.clientWidth;
    name.hidden=!fits;
    button.hidden=fits;
  }
});
function showAward(index){
  const [date,award,value]=profile.funding[index];
  showDialog('Funding &amp; awards',`<h3>${award}</h3><p>${date}${value?' · '+value:''}</p>`,'award-box');
}
function render(archive=false){
  awardSizes.disconnect();
  if(archive){renderNewsArchive();return;}
  const overview=`<div class="overview">${bio()}${research()}${currentFocus()}${collaboration()}${newsBlock()}</div>`;
  const middle=overview+publications();
  host.innerHTML=`<div id="home"></div>${header()}<main id="main">
    <div class="wrap body-grid">${hero()}<div>${middle}${historyBlock()}</div>${funding()}</div>
    </main>
    <footer><div class="wrap foot">
      <a class="brand" href="#home">${logo(39)}${profile.name}</a>
      <a href="mailto:${profile.email}">${icon('Mail',17)} ${profile.email}</a>
    </div></footer>
    <dialog aria-labelledby="dialog-title"></dialog>`;
  host.querySelectorAll('#funding .award-name').forEach(el=>awardSizes.observe(el));
  paperRows();
  activeSection();
}

const modal=()=>document.querySelector('dialog');
function showDialog(heading,body,cls){
  closeMenu();
  const box=modal();
  box.className=cls;
  box.innerHTML=`<div class="dialog-inner"><div class="dialog-top"><h2 id="dialog-title">${heading}</h2>
    <button aria-label="Close" data-action="close">${icon('X',20)}</button></div>${body}</div>`;
  box.showModal();
}
function bibtex(p) {
  const entryType={journal:'article',conference:'inproceedings',submitted:'unpublished',preprint:'misc'}[p.type];
  const author=p.authors.split(', ').map(full=>{
    const names=full.split(' ');
    return names.pop()+', '+names.join(' ');
  }).join(' and ');
  const fields={author,title:'{'+p.title+'}',year:p.year};
  if(p.type==='preprint') fields.note=p.venue;
  if(p.type==='submitted') fields.note='Submitted to '+p.venue;
  if(p.type==='journal') Object.assign(fields,{journal:p.venue,volume:p.volume,number:p.issue,
    pages:p.pages?.replace('–','--'),doi:p.doi,note:p.accepted?p.note:undefined});
  if(p.type==='conference') Object.assign(fields,{booktitle:p.venue,address:p.location});
  return '@'+entryType+'{'+p.key+(p.year||'')+',\n'+Object.entries(fields).filter(([,v])=>v)
    .map(([k,v])=>'  '+k+' = {'+v+'}').join(',\n')+'\n}';
}
function cite(key){
  const p=papers.find(p=>p.key===key);
  showDialog('Cite this work',`<h3>${p.title}</h3>
  <textarea readonly aria-label="BibTeX" spellcheck="false"></textarea>
  <div class="cite-tools"><a href="data:text/plain;charset=utf-8,${encodeURIComponent(bibtex(p))}" download="${p.key}${p.year||''}.bib">${icon('Download',16)} .bib</a>
    <button class="btn email" data-action="copy" aria-live="polite">${icon('Copy',16)}Copy BibTeX</button></div>`,'cite-box');
  modal().querySelector('textarea').value=bibtex(p);
}
async function copyCitation(btn){
  const el=modal().querySelector('textarea');
  let ok=false;
  try {await navigator.clipboard.writeText(el.value);ok=true;}
  catch {el.focus();el.select();try{ok=document.execCommand('copy');}catch {}}
  btn.innerHTML=ok?icon('Check',17)+'Copied':'Select and copy text';
}
function closeMenu(){
  const toggle=document.querySelector('.burger');
  if(!toggle)return;
  document.querySelector('header').classList.remove('open');
  toggle.setAttribute('aria-expanded','false');
  toggle.innerHTML=icon('Menu',23);
}
function activeSection(){
  const links=[...document.querySelectorAll('nav a')];
  if(!links.length)return;
  let chosen=links[0];
  const cut=Math.min(innerHeight*.36,230);
  for(const link of links){
    if(document.querySelector(link.hash).getBoundingClientRect().top<=cut) chosen=link;
  }
  if(scrollY+innerHeight>=document.documentElement.scrollHeight-4) chosen=links.at(-1);
  for(const link of links) {
    if(link===chosen) link.setAttribute('aria-current','location');
    else link.removeAttribute('aria-current');
  }
}
host.addEventListener('click',e=>{
  if(e.target===modal()){modal().close();return;}
  const b=e.target.closest('button');
  if(!e.target.closest('header')||e.target.closest('a')) closeMenu();
  if(!b)return;
  if(b.dataset.filter){
    filter=b.dataset.filter;
    document.querySelectorAll('[data-filter]').forEach(x=>x.setAttribute('aria-pressed',x===b));
    paperRows();return;
  }
  if(b.dataset.award!==undefined){showAward(b.dataset.award);return;}
  if(b.dataset.cite){cite(b.dataset.cite);return;}
  switch(b.dataset.action){
    case 'close':modal().close();break;
    case 'copy':copyCitation(b);break;
    case 'menu':{
      const opened=document.querySelector('header').classList.toggle('open');
      b.setAttribute('aria-expanded',opened);
      b.innerHTML=icon(opened?'X':'Menu',23);
      break;
    }
  }
});
window.addEventListener('keydown',e=>{if(e.key==='Escape')closeMenu();});
window.addEventListener('scroll',activeSection,{passive:true});
render(document.body.dataset.page==='news');
if(location.hash==='#awards') location.replace('#funding');
if([...Object.keys(labels),'focus','collaboration'].some(id=>'#'+id===location.hash)&&document.getElementById(location.hash.slice(1))){
  document.querySelector(location.hash).scrollIntoView({behavior:'instant'});
}
