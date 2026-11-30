chrome('/docs');
const docsSearch = $('docs-search');
const docsSidebar = document.querySelector('.docs-sidebar');
const docsToggle = $('docs-topics-toggle');
const docsSections = [...document.querySelectorAll('[data-doc-section]')];
const docsLinks = [...document.querySelectorAll('[data-doc-link]')];
const docsOutline = [...document.querySelectorAll('[data-doc-outline]')];
const docsIndex = docsSections.map(section => ({id:section.id,text:section.textContent.toLowerCase()}));
function setDocsMenu(open) {
  docsSidebar.classList.toggle('is-open',open);
  docsToggle.setAttribute('aria-expanded',String(open));
}
docsToggle.onclick = () => setDocsMenu(docsToggle.getAttribute('aria-expanded') !== 'true');
function filterDocs() {
  const query = docsSearch.value.trim().toLowerCase();
  const terms = query.split(/\s+/).filter(Boolean);
  const matches = new Set(docsIndex.filter(section=>terms.every(term=>section.text.includes(term))).map(section=>section.id));
  docsLinks.forEach(link=>link.hidden = !matches.has(link.dataset.docLink));
  document.querySelectorAll('.docs-topic-group').forEach(group=>group.hidden = ![...group.querySelectorAll('[data-doc-link]')].some(link=>!link.hidden));
  $('docs-no-results').hidden=matches.size>0;
  const status=$('docs-search-status');status.hidden=!query;
  status.textContent=query ? matches.size+' matching '+(matches.size===1?'topic':'topics') : '';
  if(query)setDocsMenu(true);
}
docsSearch.addEventListener('input',filterDocs);
docsSearch.addEventListener('keydown',e=>{
  if(e.key==='Escape'){docsSearch.value='';filterDocs();docsSearch.blur();}
  if(e.key==='Enter'){
    const first=docsLinks.find(link=>!link.hidden);
    if(first){e.preventDefault();first.click();}
  }
});
document.addEventListener('keydown',e=>{
  const editing=e.target instanceof Element && e.target.closest('input,textarea,select,[contenteditable="true"], [contenteditable=""]');
  if(e.key==='/'&&!editing&&!e.metaKey&&!e.ctrlKey&&!e.altKey){e.preventDefault();docsSearch.focus();}
});
function activateDocsSection(id) {
  [...docsLinks,...docsOutline].forEach(link=>{
    const active=(link.dataset.docLink||link.dataset.docOutline)===id;
    link.classList.toggle('is-active',active);
    if(active)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current');
  });
}
[...docsLinks,...docsOutline,...document.querySelectorAll('.docs-shortcuts a,.docs-mechanisms a')].forEach(link=>link.addEventListener('click',()=>{
  const id=link.hash.slice(1);
  activateDocsSection(id);setDocsMenu(false);
  document.getElementById(id)?.querySelector('h1,h2')?.focus({preventScroll:true});
}));
let docsScrollPending=false;
function updateDocsSection() {
  docsScrollPending=false;
  let current=docsSections[0].id;
  for(const section of docsSections)if(section.getBoundingClientRect().top<=160)current=section.id;
  activateDocsSection(current);
}
addEventListener('scroll',()=>{if(!docsScrollPending){docsScrollPending=true;requestAnimationFrame(updateDocsSection);}},{passive:true});
updateDocsSection();
