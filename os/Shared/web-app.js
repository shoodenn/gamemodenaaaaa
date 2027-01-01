/* Embedded web workspace. Never grant untrusted pages access to the launcher origin,
   popup windows, downloads, or top-level navigation. */
(function(g){
 'use strict';
 function normalize(raw){
  raw=String(raw).trim();
  if(!raw)throw Error('URLを入力してください。');
  if(!/^[a-z][a-z0-9+.-]*:/i.test(raw)||/^[^/:]+:\d+(?:[/?#]|$)/.test(raw))raw='https://'+raw;
  let u;try{u=new URL(raw)}catch{throw Error('正しいURLを入力してください。')}
  if(!['https:','http:'].includes(u.protocol)||u.username||u.password)throw Error('http / https のURLのみ開けます。');
  return u.href;
 }
 function create(kind,title,home,networkEnabled){
  const d=g.document,root=d.createElement('section'),bar=d.createElement('header'),frame=d.createElement('iframe');
  root.className='sg-web-app';bar.className='sg-web-bar';frame.title=title;
  frame.setAttribute('sandbox','allow-scripts allow-forms allow-presentation');
  frame.setAttribute('allow',"fullscreen 'none'");frame.referrerPolicy='no-referrer';
  const button=(label,action)=>{const b=d.createElement('button');b.type='button';b.textContent=label;b.addEventListener('click',action);return b;};
  const heading=d.createElement('strong');heading.textContent=title;
  const battery=d.createElement('span');battery.setAttribute('data-sg-battery','');battery.textContent='端末 --%';
  const note=d.createElement('p');note.className='sg-web-note';note.setAttribute('role','status');
  const form=d.createElement('form');form.className='sg-web-url';
  const input=d.createElement('input');input.type='url';input.placeholder='https://example.com';input.setAttribute('aria-label','ウェブサイトのURL');input.autocomplete='off';input.spellcheck=false;input.inputMode='url';
  // Text mode accepts a hostname without a scheme; normalization supplies https.
  input.type='text';
  const go=d.createElement('button');go.type='submit';go.textContent='開く';
  let current='',fixed=kind!=='browser';
  function navigate(value){
   try{
    if(!networkEnabled())throw Error('インターネット設定がオフです。');
    const url=normalize(value);
    current=url;if(!fixed)input.value=url;
    frame.src=url;
    note.textContent='サイトによっては埋め込み表示・ログインが制限されます。表示できない場合は、ホームに戻ってください。';
   }catch(err){note.textContent=err.message;}
  }
  bar.append(button('⌂ ホーム',home),heading);
  if(!fixed){form.append(input,go,button('再読み込み',()=>{if(current)navigate(current)}));form.addEventListener('submit',e=>{e.preventDefault();navigate(input.value)});bar.append(form);}
  else{const url=d.createElement('span');url.className='sg-web-fixed';url.textContent=g.ShoodenShortcuts?.[kind]||'';bar.append(url,button('再読み込み',()=>navigate(g.ShoodenShortcuts?.[kind]||'')));}
  bar.append(battery);root.append(bar,frame,note);
  if(fixed)navigate(g.ShoodenShortcuts?.[kind]||'');
  else{input.value='https://www.google.com/';navigate(input.value);}
  return {root,frame,input:fixed?null:input};
 }
 function padNavigate(root,buttons,previous,swap){
  if(!root||!previous)return false;
  const edge=i=>buttons[i]&&!previous[i];
  if(edge(swap?0:1)||edge(9))return true;
  const controls=Array.from(root.querySelectorAll('header button,header input'));
  const active=g.document.activeElement;
  if(edge(14)||edge(15)||edge(12)||edge(13)){
   const direction=edge(14)||edge(12)?-1:1;
   const i=controls.indexOf(active);
   controls[(i<0?0:(i+direction+controls.length)%controls.length)]?.focus();
  }
  if(edge(swap?1:0)){
   if(controls.includes(active)){if(active.tagName==='INPUT')active.focus();else active.click();}
   else controls[0]?.focus();
  }
  return false;
 }
 g.ShoodenWeb={create,normalize,padNavigate};
})(window);
