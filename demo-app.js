import {demoRequest} from './demo-gate.js?v=cooking-20261211';
const $=id=>document.getElementById(id);
const form=$('cooking-form'),status=$('demo-status'),output=$('demo-output'),prompt=$('prompt');
const localKey='videocoach-cooking-demo-v1:'+document.body.dataset.accessScope;
const previousKey='videocoach-demo-profile-v1:'+document.body.dataset.accessScope;
const fields=['avatarText','outfitText','menuText'];
let refs={avatar:false,outfit:false},urls={};
try{
 const saved=JSON.parse(localStorage.getItem(localKey)||'null');
 if(saved)for(const id of fields)$(id).value=String(saved[id]||'');
 else{const old=JSON.parse(localStorage.getItem(previousKey)||'null');if(old)$('avatarText').value=[old.name,old.appearance,old.personality].filter(Boolean).join('; ').slice(0,600)}
}catch{}
let currentStep=1;
const hints={1:'Die Dynamic-Karte ist aktiv. Die anderen Formate sind zum Anschauen geöffnet.',2:'Beschreibe dein eigenes Wunschmenü. Es gibt keine vorgegebenen Rezepte.',3:'Wähle Avatar und Outfit. Die filmischen Einstellungen sind bereits festgelegt.',4:'Kopiere deinen Auftrag in ChatGPT. Rendere anschliessend im passenden externen KI-Tool.'};
function showStep(step){currentStep=Number(step);document.querySelectorAll('[data-step]').forEach(section=>section.hidden=Number(section.dataset.step)!==currentStep);document.querySelectorAll('.steps [data-go]').forEach(button=>{if(Number(button.dataset.go)===currentStep)button.setAttribute('aria-current','step');else button.removeAttribute('aria-current')});$('butler-tip').textContent=hints[currentStep];document.querySelector('[data-step="'+currentStep+'"]')?.scrollIntoView({behavior:'instant',block:'start'});}
document.querySelectorAll('[data-go]').forEach(btn=>btn.addEventListener('click',()=>showStep(btn.dataset.go)));
document.querySelectorAll('[data-format]').forEach(card=>card.addEventListener('click',()=>{
 const dynamic=card.dataset.format==='dynamic';const title=card.querySelector('.format-copy strong').textContent;const desc=card.querySelector('.format-copy > span').textContent;
 const preview=$('example-preview');preview.replaceChildren();const strong=document.createElement('strong'),p=document.createElement('p');strong.textContent=title;p.textContent=dynamic?'Dein einziger aktiver Demo-Modus: ein individueller Cooking-Spot mit eigenem Menü.':desc+' Dieses Format steht in der Vollversion zur Verfügung. Hier ist es nur eine Vorschau.';preview.append(strong,p);
}));

function save(){try{localStorage.setItem(localKey,JSON.stringify(Object.fromEntries(fields.map(id=>[id,$(id).value]))))}catch{}}
for(const id of fields)$(id).addEventListener('input',save);
for(const name of ['avatar','outfit']){
 const el=$(name+'File'),preview=$(name+'Preview');
 el.addEventListener('change',()=>{
  if(urls[name])URL.revokeObjectURL(urls[name]);refs[name]=false;preview.hidden=true;preview.removeAttribute('src');
  const file=el.files?.[0];if(!file)return;
  if(!file.type.startsWith('image/')||file.size>10000000){status.textContent='Bitte ein Bild unter 10 MB auswählen.';el.value='';return}
  refs[name]=true;const reader=new FileReader();reader.onload=()=>{if(el.files?.[0]===file){preview.src=String(reader.result);preview.hidden=false;}};reader.readAsDataURL(file);
 })
}
form.addEventListener('submit',async ev=>{
 ev.preventDefault();const avatar=$('avatarText').value.trim(),outfit=$('outfitText').value.trim(),menu=$('menuText').value.trim();
 if(!avatar&&!refs.avatar){showStep(3);status.textContent='Beschreibe deinen Avatar oder wähle ein Avatarbild aus.';$('avatarText').focus();return;}
 if(!menu){showStep(2);$('menuText').reportValidity();return;}
 const btn=$('generateCooking');btn.disabled=true;status.textContent='Dein Koch-Werbespot wird geplant …';output.hidden=true;prompt.value='';
 try{
  const result=await demoRequest('/demo/prompt',{demoPreset:'cooking-v1',avatar,outfit,menu,avatarReference:refs.avatar,outfitReference:refs.outfit});
  if(typeof result.prompt!=='string'||!result.prompt.trim())throw Error('Kein Produktionsauftrag zurückgegeben.');
  prompt.value=result.prompt;output.hidden=false;$('output-empty').hidden=true;showStep(4);status.textContent='Dein individueller Produktionsauftrag ist fertig.';save();output.scrollIntoView({behavior:'smooth',block:'start'});
 }catch(err){status.textContent=err.message||'Die Erstellung war gerade nicht möglich.'}finally{btn.disabled=false}
});
$('copyCooking').addEventListener('click',async()=>{if(!prompt.value)return;try{await navigator.clipboard.writeText(prompt.value);status.textContent='Auftrag kopiert.';$('copyCooking').textContent='✓ Kopiert';}catch{prompt.focus();prompt.select();status.textContent='Bitte den markierten Auftrag kopieren.'}});
$('downloadCooking').addEventListener('click',()=>{if(!prompt.value)return;const url=URL.createObjectURL(new Blob([prompt.value],{type:'text/plain;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='LIORA-Dynamic-Cooking-Spot.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)});
