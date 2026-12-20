'use strict';
(()=>{
const D=window.PURITY_DATA, cells=D.cells, records=D.records, dialogues=D.dialogues, reading=D.reading;
const families=['Differentiation','Opening','Relating','Correction','Integration','Settlement'];
const topologies=['Focal','Distributed','Release'], persist=['Standing','Bearing','Efficacy'];
const attention={Focal:'Toward',Distributed:'Across',Release:'Away'}, rest={Standing:'Is',Bearing:'With',Efficacy:'Does'};
const colors=['#607a92','#667d4a','#a46c45','#98665f','#387368','#736488'], backgrounds=['#dce6ed','#e5ebd7','#f2e3d3','#eee0da','#d8e9e2','#e8e1ed'];
const $=id=>document.getElementById(id);
const esc=v=>String(v??'').replace(/[&<>"']/g,s=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[s]));
const pad=n=>String(n).padStart(2,'0');
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
const sections={home:'home-page',cards:'cards-page',geometry:'geometry-page',sentences:'practice-page',dialogues:'practice-page',reading:'reading-page'};
let route='home', index=1, face=0, activePair=0, slide=false, skipHashScroll=false;
const cellID=n=>'#cards/'+pad(n);
const geometryID=n=>'#geometry/'+pad(n);
const sourceCorpus='https://github.com/TitanicParker/resolve/blob/main/OPERATIVE_CENTRES.md';
const sourceDialogue='https://github.com/TitanicParker/new-repository/blob/main/FICHE_CEATHAR_54_DIALOGUES_WORKING.md';
function familyStyle(i){return '--family:'+colors[i]+';--family-bg:'+backgrounds[i]}
function getCell(n){return cells[clamp(n,1,54)-1]}
function setRoute(next,n=1,fromNav=false){
  skipHashScroll=fromNav;
  const h='#'+next+(next==='home'?'':'/'+(next==='cards'||next==='geometry'?pad(n):n));
  if(location.hash===h){skipHashScroll=false;renderRoute(false)}else location.hash=h;
}
function renderRoute(scroll=true){
  let [r,k]=location.hash.slice(1).split('/');
  if(!Object.hasOwn(sections,r))r='home';
  const maxima={cards:54,geometry:54,sentences:records.length,dialogues:dialogues.length,reading:reading.length,home:1};
  const next=clamp(Number.parseInt(k,10)||1,1,maxima[r]);
  const changed=route!==r||index!==next;
  if(changed)face=0;
  route=r;index=next;
  for(const id of new Set(Object.values(sections)))$(id).hidden=id!==sections[route];
  document.querySelectorAll('nav a[data-route]').forEach(a=>{let current=a.dataset.route===(route==='sentences'||route==='dialogues'?'practice':route);a.classList.toggle('active',current);current?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current')});
  document.querySelectorAll('[data-practice]').forEach(a=>{a.classList.toggle('active',a.dataset.practice===route);a.dataset.practice===route?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current')});
  if(route==='cards')renderCard();
  if(route==='geometry')renderGeometry();
  if(route==='sentences'||route==='dialogues')renderPractice();
  if(route==='reading')renderReading();
  const names={home:'Conceptual Alchemy',cards:getCell(index).name,geometry:'The geometry of completion',sentences:'Sentence practice',dialogues:'Ordinary dialogues',reading:reading[index-1]?.title};
  document.title='Purity — '+names[route];
  if(scroll&&!skipHashScroll)window.scrollTo({top:0,behavior:'instant'});
  skipHashScroll=false;
}
function renderHome(){
  $('hero-field').innerHTML=families.map((t,i)=>'<div class="field-plane" style="'+familyStyle(i)+';--offset:'+((i%3)-1)+'" title="'+t+'">'+cells.slice(i*9,i*9+9).map((c,j)=>'<a href="'+cellID(c.n)+'" aria-label="'+esc(c.name)+'" title="'+esc(c.name)+'" style="--shade:'+((j*7)%7+j%6)+'"></a>').join('')+'</div>').join('');
}
function deckHTML({label,counter,color,body,count,faces,current,familySelect=false,front=false}){
  let options=familySelect?'<label class="sr-only" for="family-jump">Jump to transformation</label><select id="family-jump">'+families.map((t,i)=>'<option value="'+(i*9+1)+'" '+(Math.floor((index-1)/9)===i?'selected':'')+'>'+t+'</option>').join('')+'</select>':'<span>'+esc(label)+'</span>';
  return '<div class="deck-bar"><span class="family">'+counter+'</span>'+options+'</div>'+
    '<div class="card '+(current===0?'card-front':'card-back')+(route==='sentences'||route==='dialogues'?' practice-'+(current===0?'front':'back'):'')+'" style="--card-color:'+color+'" id="active-card" role="group" aria-label="'+esc(faces[current])+'" tabindex="0"><div class="card-face">'+body+'</div></div>'+
    '<div class="deck-controls"><button class="arrow" id="prev-card" aria-label="Previous card" '+(index<=1?'disabled':'')+'>←</button><div class="deck-middle"><button class="turn" id="turn-card">'+(count===2?(current===0?'Reveal':'Question'):(current===count-1?'Return':'Turn card'))+' ↻</button><div class="dots">'+faces.map((f,i)=>'<button class="dot '+(i===current?'active':'')+'" data-face="'+i+'" aria-label="'+esc(f)+'" aria-pressed="'+(i===current)+'"></button>').join('')+'</div><span class="face-name">'+esc(faces[current])+' · '+(current+1)+'/'+count+'</span></div><button class="arrow" id="next-card" aria-label="Next card" '+(index>=((route==='cards')?54:route==='sentences'?records.length:dialogues.length)?'disabled':'')+'>→</button></div>';
}
function readMarkup(c){return '<dl class="reading-list">'+c.readings.map(r=>'<div><dt>'+esc(r.axis)+'</dt><dd><strong>'+esc(r.root)+'</strong> — '+esc(r.reading)+'</dd></div>').join('')+'</dl>'}
function renderCard(){
  const c=getCell(index), f=Math.floor((index-1)/9), faces=['Recognition','Definition & schema','Crossings'];
  const top='<div class="card-top"><strong>'+esc(c.t)+'</strong><span>'+esc(face===0?attention[c.h]:c.h)+' · '+esc(face===0?rest[c.p]:c.p)+'</span></div>';
  let body=face===0?top+'<div class="centered"><h2>'+esc(c.name)+'</h2><blockquote>'+esc(c.utterance)+'</blockquote></div><p class="cue">Tap to turn</p>':face===1?top+'<h2>'+esc(c.name)+'</h2><div class="card-body"><p>'+esc(c.definition)+'</p><div class="card-section"><h3>Relational schema</h3><p>'+esc(c.schema)+'</p></div></div>':top+'<h2>'+esc(c.name)+'</h2>'+readMarkup(c);
  $('card-deck').innerHTML=deckHTML({label:c.t,counter:pad(index)+' / 54',color:colors[f],body,count:3,faces,current:face,familySelect:true});
  $('card-reference').href='Conceptual_Alchemy_The_System.html#cell-'+pad(c.n);
  $('card-geometry').href=geometryID(c.n);
  bindDeck(3,54);
}
function pSection(h,v){return '<div class="card-section"><h3>'+esc(h)+'</h3><p>'+esc(v)+'</p></div>'}
function renderPractice(){
  const isS=route==='sentences';const d=(isS?records:dialogues)[index-1];const faces=['Encounter','Reading'];
  let body;const top='<div class="card-top"><strong>'+(isS?'Sentence '+esc(d.id):'Ordinary dialogue')+'</strong><span>'+(face===0?'Find the operative centre':'Working examination')+'</span></div>';
  if(isS){
    body=face===0?top+'<div class="sentence-text">'+esc(d.sentence)+'</div><p class="cue">What changed? Where does its sufficiency appear? What remains?</p>':top+'<p class="practice-result">'+esc(d.centre)+'</p>'+pSection('What changed?',d.change)+pSection('Where does its sufficiency appear?',d.sufficiency)+pSection('What remains?',d.remains)+pSection('Diagnostic alteration',d.diagnostic);
    $('practice-source').href=sourceCorpus+'#'+d.id.toLowerCase();
  } else {
    let c=getCell(d.n);
    body=face===0?top+'<h2 style="margin-top:20px;font-size:1.75rem">'+esc(d.title)+'</h2>'+d.lines.map(x=>x.speaker?'<div class="dialogue-line"><strong>'+esc(x.speaker)+'</strong><span>'+esc(x.text)+'</span></div>':'<p class="dialogue-setting">'+esc(x.text)+'</p>').join('')+'<p class="cue" style="margin-top:15px">Turn for the structural reading</p>':top+'<p class="practice-result">'+pad(c.n)+' · '+esc(c.name)+'</p><p style="font-size:.78rem;color:var(--muted)">Earlier working reading, not a canonical assignment. Comparison uses the current reference.</p>'+pSection('What changed?',d.change)+pSection('Where does its sufficiency appear?',d.sufficiency)+pSection('What remains?',d.remains)+pSection('Comparison with the current reference',d.rival)+'<div style="margin-top:20px"><a class="text-link" href="'+cellID(c.n)+'">Open the current conceptual card</a></div>';
    $('practice-source').href=sourceDialogue;
  }
  $('practice-deck').innerHTML=deckHTML({label:isS?'Corpus of Operative Centres':'Ordinary conversations',counter:index+' / '+(isS?records.length:dialogues.length),color:isS?'#3e6c58':colors[Math.floor((d.n-1)/9)],body,count:2,faces,current:face});
  bindDeck(2,isS?records.length:dialogues.length);
}
function flip(count,target){
  face=target===undefined?(face+1)%count:target;
  if(route==='cards')renderCard();else renderPractice();
  const card=$('active-card');card.classList.add('flip-in');
  // Move focus only if the card itself was used; controls retain sensible focus.
}
function move(delta,max){
  const next=clamp(index+delta,1,max);
  if(next===index)return;
  slide=true;setRoute(route,next,true);
}
function bindDeck(count,max){
  const card=$('active-card');
  if(slide){card.classList.add('slide-forward');slide=false}
  let x=0,y=0,pressed=false,swiped=false,oldScroll=0;
  card.addEventListener('pointerdown',e=>{if(e.target.closest('a,button,input,select'))return;x=e.clientX;y=e.clientY;pressed=true;swiped=false;oldScroll=card.scrollTop;});
  card.addEventListener('pointerup',e=>{if(!pressed)return;pressed=false;let dx=e.clientX-x,dy=e.clientY-y;
    if(Math.abs(dx)>55&&Math.abs(dx)>1.35*Math.abs(dy)){swiped=true;move(dx<0?1:-1,max)}
    else if(Math.abs(dx)>10||Math.abs(dy)>10||Math.abs(oldScroll-card.scrollTop)>5)swiped=true;
  });
  card.addEventListener('pointercancel',()=>{pressed=false;swiped=true});
  card.addEventListener('click',e=>{if(swiped){swiped=false;return}if(e.target.closest('a,button,input,select'))return;if(window.getSelection()?.toString())return;flip(count)});
  card.addEventListener('keydown',e=>{if(e.target===card&&(e.key==='Enter'||e.key===' ')){e.preventDefault();flip(count);$('active-card').focus()}});
  $('turn-card').addEventListener('click',()=>{flip(count);$('turn-card').focus()});
  $('prev-card').addEventListener('click',()=>move(-1,max));
  $('next-card').addEventListener('click',()=>move(1,max));
  document.querySelectorAll('[data-face]').forEach(b=>b.onclick=()=>{let i=Number(b.dataset.face);flip(count,i);document.querySelector('[data-face="'+i+'"]').focus()});
  const jump=$('family-jump');if(jump)jump.onchange=()=>setRoute('cards',Number(jump.value),true);
}
function matchPair(a,b,mode){return mode===0?(a.h===b.h&&a.p===b.p):mode===1?(a.t===b.t&&a.h===b.h):(a.t===b.t&&a.p===b.p)}
function renderGeometry(){
  const c=getCell(index);
  $('planes').innerHTML=families.map((t,i)=>{
    let m='<div class="plane-map"><span></span>'+persist.map(p=>'<span class="axis-tick" title="'+p+'">'+p.slice(0,1)+'</span>').join('');
    for(let j=0;j<3;j++){m+='<span class="axis-tick row" title="'+topologies[j]+'">'+topologies[j][0]+'</span>';for(let k=0;k<3;k++){
      const b=cells[i*9+j*3+k],cl=b.n===c.n?'current':matchPair(b,c,activePair)?'match':'dim';
      m+='<button type="button" class="plane-cell '+cl+'" data-cell="'+b.n+'" aria-label="'+esc(b.name+' — '+b.t+', '+b.h+', '+b.p)+'" title="'+esc(b.name)+'" aria-pressed="'+(b.n===c.n)+'">'+pad(b.n)+'</button>';
    }}return '<section class="plane" style="'+familyStyle(i)+'"><h3>'+t+'</h3>'+m+'</div></section>';
  }).join('');
  const i=c.n-1, rootKeys=['hp-'+pad(i%9+1),'th-'+pad(Math.floor(i/9)*3+Math.floor(i%9/3)+1),'tp-'+pad(Math.floor(i/9)*3+i%3+1)], dims=[c.h+' × '+c.p,c.t+' × '+c.h,c.t+' × '+c.p], variable=['Transformation','Persistence','Topology'];
  const pair=D.pairs[rootKeys[activePair]],matches=cells.filter(b=>matchPair(b,c,activePair));
  $('geometry-detail').innerHTML='<div class="coordinate">'+pad(c.n)+' · '+esc(c.t)+' / '+esc(c.h)+' / '+esc(c.p)+'</div><h2>'+esc(c.name)+'</h2><p class="detail-quote">'+esc(c.utterance)+'</p><div style="font-size:.8rem;color:var(--muted)">Keep two determinations fixed</div><div class="pair-select">'+c.readings.map((r,j)=>'<button data-pair="'+j+'" class="'+(j===activePair?'active':'')+'" aria-pressed="'+(j===activePair)+'">'+esc(r.root)+'<span>'+esc(dims[j])+'</span></button>').join('')+'</div><p class="root-definition">'+esc(pair.definition)+'</p><div style="font-size:.8rem;color:var(--muted)">'+variable[activePair]+' varies · '+matches.length+' forms</div><div class="neighbours">'+matches.map(b=>'<button data-cell="'+b.n+'" '+(b.n===c.n?'aria-current="true"':'')+'>'+pad(b.n)+' '+esc(b.name)+'</button>').join('')+'</div><a class="primary" href="'+cellID(c.n)+'">Open this card →</a>';
  document.querySelectorAll('[data-cell]').forEach(b=>b.onclick=()=>setRoute('geometry',Number(b.dataset.cell),true));
  document.querySelectorAll('[data-pair]').forEach(b=>b.onclick=()=>{activePair=Number(b.dataset.pair);renderGeometry();document.querySelector('[data-pair="'+activePair+'"]').focus()});
}
function renderReading(){
  const r=reading[index-1];
  $('reading-nav').innerHTML=reading.map((d,i)=>(d.series&&reading[i-1]?.series!==d.series?'<div class="reader-label" style="font-weight:650;margin:20px 0 0;padding-bottom:8px;grid-column:1 / -1">'+esc(d.series)+'</div>':'')+'<a class="'+(index===i+1?'active':'')+'" href="#reading/'+(i+1)+'" '+(index===i+1?'aria-current="page"':'')+'>'+esc(d.title)+'</a>').join('');
  // All source text is escaped; paragraphs are preserved.
  const prose=r.body.split(/\n\s*\n/).map(p=>p.trim()).filter(p=>p&&p!=='---').map(p=>'<p>'+esc(p.replace(/^\*|\*$/g,'').replace(/\*\*/g,'')).replace(/\n/g,'<br>')+'</p>').join('');
  $('reading-content').innerHTML='<div class="reader-label">'+esc(r.subtitle)+'</div><h2>'+esc(r.title)+'</h2><div class="prose">'+prose+'</div>'+(r.editorial?'<p style="font-size:.8rem;color:var(--muted)">'+esc(r.editorial)+'</p>':'')+'<a class="source-link" href="'+esc(r.source)+'">Read the source →</a><div class="reader-nav-foot">'+(index>1?'<a href="#reading/'+(index-1)+'">← Previous reading</a>':'<span></span>')+(index<reading.length?'<a href="#reading/'+(index+1)+'">Next reading →</a>':'<a href="#home">Return to Purity →</a>')+'</div>';
}
function renderIndex(){
  let q=$('card-search').value.toLowerCase().trim();
  $('index-grid').innerHTML=cells.filter(c=>!q||[c.name,c.t,c.h,c.p,attention[c.h],rest[c.p],pad(c.n),String(c.n)].some(s=>s.toLowerCase().includes(q))).map(c=>'<a href="'+cellID(c.n)+'"><span>'+pad(c.n)+' · '+esc(c.t)+'</span>'+esc(c.name)+'</a>').join('')||'<p>No matching cards.</p>';
  $('index-grid').querySelectorAll('a').forEach(a=>a.onclick=()=>{$('card-index').close()});
}
$('index-open').onclick=()=>{$('card-search').value='';renderIndex();$('card-index').showModal();$('card-search').focus()};
$('index-close').onclick=()=>$('card-index').close();
$('card-search').oninput=renderIndex;
document.addEventListener('keydown',e=>{
  if($('card-index').open||!['cards','sentences','dialogues'].includes(route)||e.target.closest('input,select,textarea,button,a'))return;
  const max=route==='cards'?54:route==='sentences'?records.length:dialogues.length;
  if(e.key==='ArrowRight'){e.preventDefault();move(1,max)}
  else if(e.key==='ArrowLeft'){e.preventDefault();move(-1,max)}
  else if(e.key===' '&&e.target!==$('active-card')){e.preventDefault();flip(route==='cards'?3:2)}
});
window.addEventListener('hashchange',()=>renderRoute());
renderHome();renderRoute(false);
})();
