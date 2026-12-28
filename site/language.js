(()=>{
const topMenu=document.querySelector('#top-language'),footer=document.querySelector('#language'),html=document.documentElement
const supported=[...topMenu.options].map(o=>o.value)
const directory=document.querySelector('.directory')
const current=html.lang,originalTitle=document.title
const originals=new WeakMap(),attributes=new WeakMap(),ready={}
let pack={},lang='en',requested
const excluded='script,style,code,pre,textarea,svg,.product-name,.roster h3,[translate=no],.locale-row,.language-picker,.footer-language-select,#target,#typed,#diff,#keywords .line,#picked,#note,#signal,#past,#groups,#plan,#labels,#longest,#over,#decoded,#miss,#scores tbody tr:not(:first-child)'
const key=t=>t.trim().replace(/\s+/g,' ')
const lookup=t=>Object.hasOwn(pack,t)?pack[t]:t
window.wordFor=lookup
const textNode=n=>{
 if(!n.parentElement||n.parentElement.closest(excluded))return
 const last=originals.get(n),src=last&&last.value===n.data?last.src:n.data
 const t=key(src)
 if(!t)return
 const value=src.replace(src.trim(),()=>lookup(t))
 if(value!==n.data)n.data=value
 originals.set(n,{src,value})
}
function translate(root){
 if(root.nodeType===3){textNode(root);return}
 if(!root.querySelectorAll||root.closest?.(excluded))return
 const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT)
 let n
 while(n=walker.nextNode())textNode(n)
 for(const el of [root,...root.querySelectorAll('[aria-label],[placeholder],[title],[alt]')]){
  if(el.closest?.('[translate=no]'))continue
  const prev=attributes.get(el)||{}
  for(const a of ['aria-label','placeholder','title','alt']){
   const value=el.getAttribute(a)
   if(!value)continue
   const src=prev[a]?.value===value?prev[a].src:value
   const localized=lookup(key(src))
   if(localized!==value)el.setAttribute(a,localized)
   prev[a]={src,value:localized}
  }
  attributes.set(el,prev)
 }
}
const observer=new MutationObserver(changes=>{
 if(lang==='en')return
 for(const r of changes)for(const n of r.addedNodes)translate(n)
})
function render(code){
 lang=code;pack=ready[code]||{}
 html.lang=code;html.dir=code==='ar'?'rtl':'ltr'
 topMenu.value=code;footer.value='tools'+(code==='en'?'':'-'+code)+'.html'
 topMenu.previousElementSibling.textContent=code.toUpperCase()
 for(const a of document.querySelectorAll('a[href^="tools"]')){
  if(!a.closest('.locale-row')&&!a.closest('.site-copy')&&/^tools(-[a-z]{2})?\.html$/.test(a.getAttribute('href')))a.href=footer.value
 }
 observer.disconnect()
 translate(document.body)
 document.title=originalTitle.split(' | ').map(lookup).join(' | ')
 const track=document.querySelector('video track')
 if(track){
  const v=track.parentElement,active=track.track.mode==='showing'
  track.srclang=code
  track.label=topMenu.selectedOptions[0].textContent
  track.src=code==='en'?'assets/guide.vtt':'languages/'+code+'.vtt'
  if(active)track.track.mode='showing'
 }
 if(code!=='en')observer.observe(document.body,{subtree:true,childList:true})
 document.dispatchEvent(new CustomEvent('miscift-language',{detail:code}))
 html.dataset.locale=code
}
function choose(code,save=false){
 if(!supported.includes(code))code='en'
 requested=code
 if(save)try{localStorage.setItem('miscift.lang',code)}catch{}
 if(directory&&code!==current){
  location.assign('tools'+(code==='en'?'':'-'+code)+'.html')
  return
 }
 if(code==='en'||ready[code])return render(code)
 const script=document.createElement('script')
 script.src='languages/'+code+'.js'
 script.onload=()=>{if(requested===code)render(code)}
 script.onerror=()=>{if(requested===code){render('en');topMenu.title='Language file unavailable'}}
 document.head.append(script)
}
window.addMisciftLanguage=(code,dictionary)=>{ready[code]=dictionary}
for(const o of document.querySelectorAll('#tool option'))if(!o.hasAttribute('value'))o.value=o.textContent.trim()
topMenu.onchange=()=>choose(topMenu.value,true)
footer.onchange=()=>choose(supported[footer.selectedIndex],true)
let initial=current
try{
 const saved=localStorage.getItem('miscift.lang')
 if(directory)localStorage.setItem('miscift.lang',current)
 else initial=saved||navigator.languages.map(n=>n.split('-')[0]).find(c=>supported.includes(c))||current
}catch{}
choose(initial)
})()
