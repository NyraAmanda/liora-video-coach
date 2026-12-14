const choices = {
  magi: {durations:[8,10,15,20,25,30],initial:30,name:"Higgsfield / MAGI-2",limit:"Higgsfield erlaubt in MAGI-2 bis zu 10 Bildreferenzen."},
  seedance: {durations:[8,10,15,20,25,30],initial:30,name:"Higgsfield / Seedance 2.5",limit:"Higgsfield erlaubt in Seedance 2.5 bis zu 30 Bildreferenzen. Für eine lesbare Fashion Show plant der VideoCoach maximal 10."},
  omni: {durations:[6,8,10,15],initial:8,name:"Google Flow / Omni Flash 1.2",limit:"Die tatsächliche Anzahl der Bildelemente und die Cliplänge im Flow-Konto prüfen. 15 Sekunden nur mit passendem Google-AI-Abo und sofern verfügbar."},
  veo: {durations:[8],initial:8,name:"Google Flow / Veo 3.1 Lite",limit:"8 Sekunden sind der VideoCoach-Plan für Bildelemente. Die tatsächliche Anzahl im Flow-Konto prüfen."},
  unknown: {durations:[8,15],initial:8,name:null,limit:"Vorsichtige Planung. Modell, Cliplänge und Bildplätze vor dem Rendern im Tool bestätigen."}
};
function profile(platform,model){
  if(platform==='higgsfield'&&(model==='magi'||model==='seedance')) return choices[model];
  if(platform==='flow'&&(model==='omni'||model==='veo')) return choices[model];
  return choices.unknown;
}
export function fashionSettings(platform,model,input,requestedDuration,requestedCount){
  const p=profile(platform,model), seconds=p.durations.includes(+requestedDuration)?+requestedDuration:p.initial;
  const long=p===choices.magi||p===choices.seedance, frames=input==='frames';
  const [low,high,cap]=frames?[1,2,2]:long?(seconds>=25?[6,8,10]:seconds>=20?[5,7,8]:seconds>=15?[4,5,6]:[2,3,4]):p===choices.omni&&seconds===15?[3,4,4]:[2,3,3];
  const count=Number(requestedCount);
  return {durations:p.durations,seconds,count:Number.isInteger(count)&&count>=1&&count<=cap?count:high,low,high,cap,frames,name:p.name,limit:p.limit};
}
export function fashionBrief(base, form, imageInput, duration, count){
  if(form.kind!=="dynamic"||form.dynamicContext!=="fashion")return base;
  const p=fashionSettings(form.platform,form.model,imageInput,duration,count);
  const tool=p.name||"Vor dem finalen Prompt konkret auswählen und im Anbieter prüfen";
  const format=form.ratio==="auto"?"Vor dem Prompt festlegen; 9:16 als Vorschlag für Reels":form.ratio;
  return `=== VIDEOCOACH · DYNAMIC COMMERCIAL SHOTS · FASHION SHOW ===
Konkrete Szenariowahl. Wo allgemeine Dynamic-, Flow- oder Figurenbeispiele unten abweichen, gilt für Bildrollen, Zahl und Regie diese Fashion-Show-Vorgabe. Keine Koch-/Produkt-Dreierstruktur, keine feste 1-Bild- oder 3-Bild-Schablone.
Tool: ${tool} | Format: ${format} | Videolänge: ${p.seconds} Sekunden.
Das ist die gewünschte Planung, keine Bestätigung der Kontoverfügbarkeit. Alle finalen Videoprompts beginnen mit konkretem Tool, Format und Sekunden pro Clip. ${p.limit}
Bildeingabe: ${p.frames?"Frames · Startbild und nur bei zwei gewählten Bildern ein Endbild, sofern im Modus verfügbar. Kein zusätzlicher Referenzupload in demselben Frames-Auftrag.":"Mehrbildplanung · Referenzen (in Google Flow: Bildelemente), sofern im konkreten Modus verfügbar. Nicht mit Start-/Endframe-Modus vermischen."}
Gewählt: ${p.count} ${p.count===1?"Bild":"Bilder"} insgesamt, inklusive eines separaten Avatarporträts, falls es als Bildreferenz mitgegeben wird. Ein Avatarporträt dient nur der Identität und ist keine zusätzliche Einstellung. Vergib eindeutige Rollen nach tatsächlicher Upload-Reihenfolge und erfinde keine nicht vorliegenden Bilder. Sind weniger Plätze im Tool verfügbar, schlage eine begründete Auswahl oder getrennte Clips vor; ändere die Auswahl nicht stillschweigend.
Arbeite mit beliebigen passenden Modebildern, nicht nur einem bestimmten Motiv. Ordne jedes vorhandene Bild einer klaren Funktion zu: Identitätsanker, Opening, Look, Bewegung, Detail oder Finale. Die Bildzahl ist nicht die Shotzahl. Eröffne mit einem sichtbaren Bewegungsimpuls in den ersten zwei Sekunden; variiere lesbare Ganzkörper-Looks mit gezielten Detailshots, rhythmischen Schnitten und motivierten Kamerafahrten. Gib dem Model je Einstellung eine klare Editorial-Bewegung (Schritt, Drehung, Blick oder Stoffbewegung). Outfitwechsel an Schnitte binden, keine Morphs; Gesicht und Look je Einstellung bewahren. Schlussbild kurz stehen lassen. Timeline mit konkreten Zeitfenstern, die zusammen exakt die ausgewählte Dauer ergeben. Wenn es bei vielen Looks zu hektisch wird, klar priorisieren statt alle Motive gleich kurz abzuhaken. Keine Slideshow aus statischen Zooms; Audioauswahl der Nutzerin bewahren.
Falls die Bilder fehlen, nenne genau die benötigten Rollen. Ohne sichtbare Dateien keine Bildprüfung behaupten und nichts automatisch rendern.
=== ENDE FASHION SHOW ===

`+base;
}
