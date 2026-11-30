const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');

function fixture(){
  class Element {
    constructor(){this.hidden=false;this.value='';this.dataset={};this.attributes={};this.events={};this.classes=new Set();this.classList={toggle:(name,on)=>on?this.classes.add(name):this.classes.delete(name)};}
    setAttribute(k,v){this.attributes[k]=v;}
    getAttribute(k){return this.attributes[k];}
    removeAttribute(k){delete this.attributes[k];}
    addEventListener(k,f){this.events[k]=f;}
    focus(){this.focused=true;}
    blur(){this.focused=false;}
    closest(){return this.editable?this:null;}
    click(){this.clicked=true;this.events.click?.();}
  }
  const search=new Element(),sidebar=new Element(),toggle=new Element(),status=new Element(),empty=new Element();
  const sections=[['intro','Introduction to VORTRA'],['data','Market data oracle funding'],['api','API reference POST wallet account']].map(([id,textContent],i)=>{const s=new Element();s.id=id;s.textContent=textContent;s.top=i*500;const heading=new Element();s.heading=heading;s.querySelector=()=>heading;s.getBoundingClientRect=()=>({top:s.top});return s;});
  const links=sections.map(s=>{const el=new Element();el.dataset.docLink=s.id;el.hash='#'+s.id;return el;});
  const outline=sections.map(s=>{const el=new Element();el.dataset.docOutline=s.id;el.hash='#'+s.id;return el;});
  const groups=links.map(link=>{const el=new Element();el.querySelectorAll=()=>[link];return el;});
  const ids={'docs-search':search,'docs-topics-toggle':toggle,'docs-search-status':status,'docs-no-results':empty,...Object.fromEntries(sections.map(s=>[s.id,s]))};
  const events={},document={getElementById:id=>ids[id],querySelector:()=>sidebar,querySelectorAll:s=>s==='[data-doc-section]'?sections:s==='[data-doc-link]'?links:s==='[data-doc-outline]'?outline:s==='.docs-topic-group'?groups:[],addEventListener:(k,f)=>events[k]=f};
  const context=vm.createContext({document,Element,$:id=>ids[id],chrome(){},addEventListener:(k,f)=>events[k]=f,requestAnimationFrame:f=>f()});
  vm.runInContext(fs.readFileSync('public/scripts/docs.js','utf8'),context);
  return {context,search,sidebar,toggle,status,empty,sections,links,outline,groups,events,Element};
}

test('documentation search matches body text, hides empty groups and reports no results',()=>{
  const f=fixture();f.search.value='post wallet';f.search.events.input();
  assert.deepEqual(f.links.map(l=>l.hidden),[true,true,false]);
  assert.equal(f.groups[0].hidden,true);
  assert.equal(f.status.textContent,'1 matching topic');
  assert.equal(f.toggle.attributes['aria-expanded'],'true');
  f.search.value='missing';f.search.events.input();
  assert.equal(f.empty.hidden,false);
  f.search.events.keydown({key:'Escape'});
  assert.ok(f.links.every(l=>!l.hidden));
  assert.equal(f.status.hidden,true);
});

test('search keyboard shortcut respects editing and Enter navigates to the matching heading',()=>{
  const f=fixture();let prevented=false;
  const target=new f.Element();target.editable=true;
  f.events.keydown({key:'/',target,preventDefault:()=>prevented=true});
  assert.equal(prevented,false);
  target.editable=false;f.events.keydown({key:'/',target,preventDefault:()=>prevented=true});
  assert.equal(prevented,true);assert.equal(f.search.focused,true);
  f.search.value='oracle';f.search.events.input();
  f.search.events.keydown({key:'Enter',preventDefault(){}});
  assert.equal(f.links[1].clicked,true);
  assert.equal(f.sections[1].heading.focused,true);
  assert.equal(f.toggle.attributes['aria-expanded'],'false');
});

test('reading position updates both navigation rails',()=>{
  const f=fixture();f.sections[0].top=-900;f.sections[1].top=-100;f.sections[2].top=400;
  f.events.scroll();
  assert.equal(f.links[1].attributes['aria-current'],'location');
  assert.equal(f.outline[1].attributes['aria-current'],'location');
  assert.equal(f.links[0].attributes['aria-current'],undefined);
});
