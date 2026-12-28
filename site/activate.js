{
 const [mode,opt]=document.querySelector('#tool').dataset.route.split(':');
 const activate=t=>document.querySelector('[data-tab="'+t+'"]').click();
 const setSelect=(id,i)=>{const el=document.getElementById(id);el.selectedIndex=Number(i);el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}))};
 if(!location.hash.includes('mode=')){
 activate(mode);
 if(mode==='percent'){
 const [a,b]=[[15,240],[18,24],[80,100],[40,25],[90,20],[120,20],[48,20],[80,100]][Number(opt)];
 document.getElementById('a').value=a;document.getElementById('b').value=b;
 setSelect('method',opt);
 }
 if(mode==='single'&&opt!=='0')setSelect('kind',opt);
 if(mode==='test'){if(opt.startsWith('n'))setSelect('passage',opt.slice(1));else{document.querySelector('#duration').value=opt;document.querySelector('#duration').dispatchEvent(new Event('change'))}}
 if(mode==='count'&&['phrase','lengths'].includes(opt))document.getElementById(opt).closest('details').open=true;
 }
 if(document.querySelector('#store')){
 const row=document.createElement('div');row.className='row';row.style.padding='12px 20px';
 for(let [key,label] of [['test','Practice'],['custom','Custom text'],['history','My scores']]){
 const b=document.createElement('button');b.textContent=label;b.onclick=()=>{const el=document.querySelector('[data-tab="'+key+'"]');if(!el.disabled)el.click();else notice('Finish the current test first.')};row.append(b)}
 document.querySelector('#tool').prepend(row)
 }
}
