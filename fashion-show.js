const choices = {
  happywan: {name:"Higgsfield / Happy Wan",limit:"Bis 45 Sekunden pro Clip laut Higgsfield; lange Clips sind noch in Erprobung. Die hier angezeigte Dauer ist eine Empfehlung."},
  magi: {name:"Higgsfield / MAGI-2",limit:"Higgsfield erlaubt in MAGI-2 bis zu 10 Bildreferenzen."},
  seedance: {name:"Higgsfield / Seedance 2.5",limit:"Higgsfield erlaubt in Seedance 2.5 bis zu 30 Bildreferenzen. Für eine lesbare Fashion Show plant der VideoCoach maximal 10."},
  omni: {name:"Google Flow / Omni Flash 1.2",limit:"Die tatsächliche Anzahl der Bildelemente und die Cliplänge im Flow-Konto prüfen. 15 Sekunden nur mit passendem Google-AI-Abo und sofern verfügbar."},
  veo: {name:"Google Flow / Veo 3.1 Lite",limit:"8 Sekunden sind der VideoCoach-Plan für Bildelemente. Die tatsächliche Anzahl im Flow-Konto prüfen."},
  unknown: {name:null,limit:"Vorsichtige Planung. Modell, Cliplänge und Bildplätze vor dem Rendern im Tool bestätigen."}
};
function profile(platform,model){
  if(platform==='higgsfield'&&(model==='magi'||model==='seedance'||model==='happywan')) return choices[model];
  if(platform==='flow'&&(model==='omni'||model==='veo')) return choices[model];
  return choices.unknown;
}
export function fashionToolChosen(platform,model){
  return Boolean(platform&&platform!=="unsure"&&model&&model!=="recommend");
}
export function fashionSettings(platform,model,input,requestedCount){
  const p=profile(platform,model);
  const frames=input==="frames", long=p===choices.magi||p===choices.seedance||p===choices.happywan;
  const cap=frames?2:long?10:p===choices.omni?4:3;
  const fallback=frames?1:long?5:3;
  const value=Number(requestedCount);
  const count=Number.isInteger(value)&&value>=1?Math.min(value,cap):fallback;
  const seconds=frames?8:long?(count<=3?8:count<=5?15:count<=7?20:count===8?25:30):p===choices.omni&&count===4?15:8;
  return {seconds,count,cap,frames,name:p.name,limit:p.limit,needsFlowPlan:p===choices.omni&&seconds===15};
}
const stylePresets={
  commercial:{
    title:"Editorial Commercial",
    hint:"Schnelle Schnitte, präzise Bewegungen, Blicke und Stoffdetails. Abschluss mit einem starken Hero Shot.",
    direction:"Kraftvoller Editorial-Spot statt Laufstegpflicht: starte im ersten Bild bereits in Bewegung. Wechsle zwischen tief geführtem Tracking/Ganzkörper, kontrolliertem Blick in die Kamera und Makros von Stoff, Händen oder Schmuck. Nutze körperlich motivierte Schnitte, einen kurzen Whip-Pan oder eine dezente Speed Ramp nur dort, wo eine Bewegung den Übergang trägt. Nicht mit Effekten überladen. Wenn fünf Szenenbilder vorliegen, nutze als Orientierung: Bewegungshook → Beauty/Blick → ausdrucksstarke Pose → markante Geste → Hero Shot. Richte die konkrete Reihenfolge nach den Bildern und der bevorzugten Reihenfolge der Nutzerin aus. Bei 15 Sekunden und geeigneten Bildern bis ungefähr 12–14 kurze Shots als kreatives Ziel, nicht als Pflicht. Bei 8 Sekunden auf wenige klare Momente verkürzen. Schließe mit einem starken Blick oder einer klaren Pose, die einen kurzen Moment stehen bleibt. Ein Beat darf die Schnitte nur dann führen, wenn Musik gewünscht ist."
  },
  cinematic:{
    title:"Cinematic Editorial",
    hint:"Kraftvoller Einstieg, schnelle Detailwechsel und ein ruhigeres, größeres Schlussbild.",
    direction:"Erzähle eine sichtbare Veränderung über Haltung, Blickrichtung oder Körperspannung. Beginne mit einem klaren physischen Impuls und baue danach rhythmische Kontraste aus Totalen, Nahaufnahmen und Texturen auf. Ein wiederkehrendes Detail darf die Bilder verbinden. Nutze vorhandenes Licht, Wind, Stoff oder passende Bewegung aus der Szene; ein kurzer direkter Fotoblitz nur wenn er zum Referenzlook passt. Lass das Finale spürbar ruhiger und gern weiter werden, mit einem durchgehenden letzten Shot. Bei kurzen Clips dieselbe Idee komprimieren und dennoch einen lesbaren letzten Moment lassen. Kein erfundenes Motiv, keine Pflicht zur Sternschnuppe, keine Pflicht zu Laufsteg, Musik oder Voiceover. Atmosphärischer Ton oder nachträgliches Voiceover nur gemäß Nutzerwahl."
  }
};
export function fashionStyleInfo(name){return name==="cinematic"?stylePresets.cinematic:stylePresets.commercial;}
export function fashionBrief(base, form, imageInput, count){
  if(form.kind!=="dynamic"||form.dynamicContext!=="fashion")return base;
  const p=fashionSettings(form.platform,form.model,imageInput,count),style=fashionStyleInfo(form.fashionStyle);
  const tool=p.name||form.fashionToolLabel||"Vor dem finalen Prompt konkret auswählen und im Anbieter prüfen";
  const format=form.ratio==="auto"?"Vor dem Prompt festlegen; 9:16 als Vorschlag für Reels":form.ratio;
  return `=== VIDEOCOACH · DYNAMIC COMMERCIAL SHOTS · FASHION SHOW ===
Konkrete Szenariowahl. Wo allgemeine Dynamic-, Flow- oder Figurenbeispiele unten abweichen, gilt für Bildrollen, Zahl und Regie diese Fashion-Show-Vorgabe.
Editorial-Stil: ${style.title}. ${style.direction}
Dieser Stil dient nur als Orientierung und ist keine starre Vorlage.
Sichte zuerst die tatsächlich hochgeladenen Bilder. Leite daraus individuell ab, was in welcher Reihenfolge und Einstellung funktioniert: Motiv, Blickrichtung, Pose, Bildausschnitt, Licht, sichtbare Details und Bewegungsmöglichkeiten. Entwickle dann Bildrollen, Kamerafahrten, Schnitte und Timing passend zu diesen Bildern und der gewählten Cliplänge. Die folgenden Beispielbeats, Bewegungen und Shotzahlen nie ungeprüft übernehmen. Fehlt ein Motiv oder passt ein Beat nicht, plane etwas Plausibles mit dem vorhandenen Material, statt Bildinhalte zu erfinden. Eine ausdrücklich vorgegebene Reihenfolge respektieren. Keine Koch-/Produkt-Dreierstruktur, keine feste 1-Bild- oder 3-Bild-Schablone.
Tool: ${tool} | Format: ${format} | Videolänge: ${p.seconds} Sekunden.
Das ist die gewünschte Planung, keine Bestätigung der Kontoverfügbarkeit. Alle finalen Videoprompts beginnen mit konkretem Tool, Format und Sekunden pro Clip. ${p.limit}
Bildeingabe: ${p.frames?"Frames · Startbild und nur bei zwei gewählten Bildern ein Endbild, sofern im Modus verfügbar. Kein zusätzlicher Referenzupload in demselben Frames-Auftrag.":"Mehrbildplanung · Referenzen (in Google Flow: Bildelemente), sofern im konkreten Modus verfügbar. Nicht mit Start-/Endframe-Modus vermischen."}
Gewählt: ${p.count} ${p.count===1?"Bild":"Bilder"} insgesamt, inklusive eines separaten Avatarporträts, falls es als Bildreferenz mitgegeben wird. Ein Avatarporträt dient nur der Identität und ist keine zusätzliche Einstellung. Vergib eindeutige Rollen nach tatsächlicher Upload-Reihenfolge und erfinde keine nicht vorliegenden Bilder. Sind weniger Plätze im Tool verfügbar, schlage eine begründete Auswahl oder getrennte Clips vor; ändere die Auswahl nicht stillschweigend.
Arbeite mit beliebigen passenden Modebildern, nicht nur einem bestimmten Motiv. Ordne jedes vorhandene Bild einer klaren Funktion zu: Identitätsanker, Opening, Look, Bewegung, Detail oder Finale. Die Bildzahl ist nicht die Shotzahl. Eröffne mit einem sichtbaren Bewegungsimpuls in den ersten zwei Sekunden; variiere lesbare Ganzkörper-Looks mit gezielten Detailshots, rhythmischen Schnitten und motivierten Kamerafahrten. Gib dem Model je Einstellung eine klare Editorial-Bewegung (Schritt, Drehung, Blick oder Stoffbewegung). Outfitwechsel an Schnitte binden, keine Morphs; Gesicht und Look je Einstellung bewahren. Bei Modest Fashion die tatsächliche Stoffbedeckung, Wicklung des Hijabs und sichtbare Accessoires respektieren; Haare nicht freilegen, wenn sie in der Vorlage bedeckt sind. Nur lose Stoffpartien bei Bewegung oder Wind mitbewegen. Keine bestimmte Marke, kein Gesicht, Outfit oder Motiv aus einem Stilbeispiel übernehmen. Schlussbild kurz stehen lassen. Timeline mit konkreten Zeitfenstern, die zusammen exakt die ausgewählte Dauer ergeben. Wenn es bei vielen Looks zu hektisch wird, klar priorisieren statt alle Motive gleich kurz abzuhaken. Keine Slideshow aus statischen Zooms; Audioauswahl der Nutzerin bewahren.
Falls die Bilder fehlen, nenne genau die benötigten Rollen. Ohne sichtbare Dateien keine Bildprüfung behaupten und nichts automatisch rendern.
=== ENDE FASHION SHOW ===

`+base;
}
