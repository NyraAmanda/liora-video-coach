import {applyFlowOmniGuidance} from './flow-omni.js?v=flow-omni-ingredients-20261211';
import {demoRequest} from './demo-gate.js?v=cooking-selection-20261211';
const $=id=>document.getElementById(id);
const form=$('cooking-form'),status=$('demo-status'),output=$('demo-output'),prompt=$('prompt');
const localKey='videocoach-cooking-demo-v1:'+document.body.dataset.accessScope;
const fields=['avatarChoice','outfitChoice','menuText'];
try{
 const saved=JSON.parse(localStorage.getItem(localKey)||'null');
 if(saved){
  if(typeof saved.menuText==='string')$('menuText').value=saved.menuText;
  for(const id of ['avatarChoice','outfitChoice'])if(['none','ready','create'].includes(saved[id]))$(id).value=saved[id];
 }
}catch{}
let currentStep=1;
const variant=()=>document.querySelector('input[name="demoVariant"]:checked')?.value||'seedance15';
const variantLabels={seedance15:'Seedance · 15 Sekunden',magi15:'MAGI-2 · 15 Sekunden',omni8:'Gemini Omni Flash 1.2 · 8 Sekunden'};
function syncVariant(){const v=variant(),refs=v==='omni8'?'Flow · Bildelemente: Avatar, Szene, Food':'bis zu drei Referenzen, je nach Modellmodus';$('selection-description').textContent=variantLabels[v]+' · 9:16 · ein Avatar · '+refs;$('presetSummary').textContent='Dynamic Commercial / Cooking · '+variantLabels[v]+' · 9:16 · eine Figur · '+refs+'. ';}
document.querySelectorAll('input[name="demoVariant"]').forEach(el=>el.addEventListener('change',syncVariant));syncVariant();
const hints={1:'Die Dynamic-Karte ist aktiv. Die anderen Formate sind zum Anschauen geöffnet.',2:'Beschreibe dein eigenes Wunschmenü. Es gibt keine vorgegebenen Rezepte.',3:'Wähle Avatar und Outfit. Die filmischen Einstellungen sind bereits festgelegt.',4:'Kopiere deinen Auftrag in ChatGPT. Rendere anschliessend im passenden externen KI-Tool.'};
function showStep(step){currentStep=Number(step);document.querySelectorAll('[data-step]').forEach(section=>section.hidden=Number(section.dataset.step)!==currentStep);document.querySelectorAll('.steps [data-go]').forEach(button=>{if(Number(button.dataset.go)===currentStep)button.setAttribute('aria-current','step');else button.removeAttribute('aria-current')});$('butler-tip').textContent=hints[currentStep];document.querySelector('[data-step="'+currentStep+'"]')?.scrollIntoView({behavior:'instant',block:'start'});}
document.querySelectorAll('[data-go]').forEach(btn=>btn.addEventListener('click',()=>showStep(btn.dataset.go)));
document.querySelectorAll('[data-format]').forEach(card=>card.addEventListener('click',()=>{
 const dynamic=card.dataset.format==='dynamic';const title=card.querySelector('.format-copy strong').textContent;const desc=card.querySelector('.format-copy > span').textContent;
 const preview=$('example-preview');preview.replaceChildren();const strong=document.createElement('strong'),p=document.createElement('p');strong.textContent=title;p.textContent=dynamic?'Dein einziger aktiver Demo-Modus: ein individueller Cooking-Spot mit eigenem Menü.':desc+' Dieses Format steht in der Vollversion zur Verfügung. Hier ist es nur eine Vorschau.';preview.append(strong,p);
}));

function save(){try{localStorage.setItem(localKey,JSON.stringify(Object.fromEntries(fields.map(id=>[id,$(id).value]))))}catch{}}
for(const id of fields)$(id).addEventListener('input',save);
for(const id of ['avatarChoice','outfitChoice'])$(id).addEventListener('change',save);
form.addEventListener('submit',async ev=>{
 ev.preventDefault();const avatarChoice=$('avatarChoice').value,outfitChoice=$('outfitChoice').value,menu=$('menuText').value.trim(),selectedVariant=variant();
 if(!menu){showStep(2);$('menuText').reportValidity();return;}
 const btn=$('generateCooking');btn.disabled=true;status.textContent='Dein Koch-Werbespot wird geplant …';output.hidden=true;prompt.value='';
 try{
  const result=await demoRequest('/demo/prompt',{demoPreset:'cooking-v1',variant:selectedVariant,avatar:'',outfit:'',menu,avatarReference:avatarChoice==='ready',outfitReference:outfitChoice==='ready',avatarChoice,outfitChoice});
  if(typeof result.prompt!=='string'||!result.prompt.trim())throw Error('Kein Produktionsauftrag zurückgegeben.');
  prompt.value=selectedVariant==='omni8'?applyFlowOmniGuidance(result.prompt,'flow','omni','references',{demo:true}):result.prompt;output.hidden=false;$('output-empty').hidden=true;showStep(4);status.textContent='Dein individueller Produktionsauftrag ist fertig.';save();output.scrollIntoView({behavior:'smooth',block:'start'});
 }catch(err){status.textContent=err.message||'Die Erstellung war gerade nicht möglich.'}finally{btn.disabled=false}
});
$('copyCooking').addEventListener('click',async()=>{if(!prompt.value)return;try{await navigator.clipboard.writeText(prompt.value);status.textContent='Auftrag kopiert.';$('copyCooking').textContent='✓ Kopiert';}catch{prompt.focus();prompt.select();status.textContent='Bitte den markierten Auftrag kopieren.'}});
$('downloadCooking').addEventListener('click',()=>{if(!prompt.value)return;const url=URL.createObjectURL(new Blob([prompt.value],{type:'text/plain;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='LIORA-Dynamic-Cooking-Spot.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)});
