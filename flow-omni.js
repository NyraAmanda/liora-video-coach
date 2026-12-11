// Google Flow / Omni Flash 1.2: default visual input policy (11.12.2026).
export const isFlowOmni=(platform,model)=>platform==="flow"&&model==="omni";
export function flowOmniGuidance({demo=false,conditional=false}={}){
 const scope=conditional?"Falls LIORA später Google Flow mit Gemini Omni Flash 1.2 auswählt, gilt diese Regel. Andernfalls unverändert den gewählten Modus verwenden.":"Google Flow · Gemini Omni Flash 1.2 · Bildelemente/Referenzen für Video (Ingredients/References to Video). Dieser Modus ist gewählt; keine erneute Auswahlfrage und kein stillschweigender Wechsel zu Frames.";
 return [
 "=== LIORA · GOOGLE FLOW OMNI FLASH 1.2 · BILDELEMENTE (11.12.2026) ===",
 scope,
 "BILDELEMENTE SIND MOTIVREFERENZEN, KEINE START-/ENDFRAMES: Lade nur die für die Szene wirklich nötigen vorhandenen Bilder in Flow unter Bildelemente hoch. Original-Avatarporträt steuert Identität; ein fertiges Szenenbild steuert Outfit, Umgebung, Licht und relevante Requisiten; ein separates Motiv-/Produktbild steuert ausschließlich dessen Aussehen. Mehrere Figuren erhalten eindeutige Identitätsreferenzen. Bildnummern erst nach tatsächlichem Upload zuordnen; keine erfundenen Tags. Ein vorhandenes Szenenbild muss nicht dem ersten Videoframe entsprechen. Eine vorhandene Formularangabe zu einem Startframe ist in diesem Modus als Status der Szenenreferenz zu verstehen, nicht als zeitliche Startbild-Anforderung. Keine zusätzlichen Start-/Endbilder oder obligatorische Keyframe-Serie erzeugen, sofern nicht tatsächlich nötig. Outfitfoto separat für die Bildvorbereitung nutzen, falls das Szenenbild das Outfit bereits zuverlässig zeigt.",
 "COOKING / DYNAMIC COMMERCIAL: Bevorzugt drei Bildelemente, soweit verfügbar: 1 Original-Avatar, 2 fertiges Szenenbild (Figur, Outfit, Küche, Licht, Arbeitsfläche), 3 Food-Referenz für das fertige Gericht. Das Food-Bild ist kein Endframe. Bei fehlendem Szenen- oder Food-Bild nur den benötigten Bildprompt vorbereiten; nach tatsächlichem Upload prüfen. Fachlich geprüfte Zubereitungsreihenfolge, klare Zeit-Ellipsen, sichtbarer Hook, konkrete Schnitte und appetitlicher Endzustand bleiben verbindlich. Für Lifestyle, Dialog, Storytelling, Comedy, Remix und andere Genres Referenzen nach tatsächlichem Nutzen auswählen, nicht drei Bilder erzwingen.",
 "VIDEOPROMPT: Referenzrollen, den konkreten ersten sichtbaren Zustand, Perspektiven, chronologische Aktionen, Schnitte, Ton und Endzustand ausdrücklich beschreiben. Keine Aussagen wie 'use image 1 as the opening frame' für ein Bildelement. Dynamische Multi-Shot-Regie nur als geplante, nicht garantierte Umsetzung. Identität und Kontinuität anhand tatsächlich vorhandener Referenzen prüfen.",
 demo?"DEMO: Genau 8 Sekunden, 9:16, eine Figur, Musik und passende Geräusche, kein Dialog/Voiceover. Der Avatar, das Szenenbild und die Food-Referenz sind separate Bildelemente. Avatar und Outfit werden im Chat vorbereitet; keine Bilder im Demo-Formular hochladen.":"LAUFZEIT: Nicht pauschal auf acht Sekunden begrenzen. Google dokumentiert für Omni Flash 1.2 mit Bildelementen beide Seitenverhältnisse und je nach Abo 3–10 bzw. 3–15 Sekunden. Konkrete Auflösung, Dauer, verfügbare Referenzplätze und Audio in der Flow-Oberfläche prüfen.",
 "QUELLE: https://support.google.com/flow/answer/16352836?hl=en (Herstellerdokumentation, 11.12.2026). Nutzerbeobachtung: Bildelemente in Flow verfügbar; Ergebnisqualität und exakte Referenzanzahl der konkreten Sitzung nicht als getestet behaupten. Wenn diese Funktion tatsächlich nicht verfügbar ist, Alternative erklären und vor dem Wechsel Zustimmung einholen. Diese gezielte Modusregel hat Vorrang vor älteren pauschalen Ein-Startbild-, Frame- oder Rasterpflichten; alle übrigen fachlichen Regie- und Sicherheitsregeln bleiben erhalten.",
 "=== ENDE FLOW OMNI BILDELEMENTE ==="
 ].join("\n");
}
export function applyFlowOmniGuidance(prompt,platform,model,mode,{demo=false}={}){
 if(!isFlowOmni(platform,model)&&!(model==="recommend"&&(platform==="flow"||platform==="unsure")))return prompt;
 if(mode==="frames"&&!demo)return prompt;
 if(demo){
  // Keep the server's authenticated production brief intact except its obsolete mode-specific wording.
  const updates=[
   ["genau ein eindeutiges Startbild als Videoeingabe", "Bildelemente als Videoeingabe (Avatarporträt, Szenenbild, Food-Referenz)"],
   ["Das Avatarporträt und separate Outfitbild beim Erstellen des Startbilds verwenden, nicht als weitere Videoreferenzen zusagen.", "Avatarporträt auch direkt als Bildelement nutzen; das separate Outfitbild beim Erstellen des Szenenbilds verwenden. Das Food-Bild dient als eigene Motivvorlage."],
   ["Avatar im Startbild deutlich erkennbar", "Avatar im Szenenbild deutlich erkennbar"],
   ["Die feste Laufzeit und Referenzgrenze haben Vorrang vor allgemeinen Dynamic-Empfehlungen.", "Die feste Laufzeit hat Vorrang vor allgemeinen Dynamic-Empfehlungen; die Zahl verfügbarer Bildelemente im tatsächlichen Modus prüfen."],
   ["Startframe / Keyframe: LIORA soll helfen / Bildprompt erstellen", "Bildelemente: LIORA soll bei fehlenden Szenen-/Food-Referenzen mit Bildprompts helfen"],
   ["Frame-Planung: Erst nach freigegebener Geschichte und Shotplan die notwendigen Bilder festlegen. Start- und Endframe sind optional; Detail-, Reaktions- und Zwischenframes nach dramaturgischem Bedarf. Keine automatischen zwei Pflichtframes.", "Referenzplanung: Nach dem freigegebenen Shotplan die nötigen Bildelemente festlegen. Keine obligatorischen zeitlichen Start-/Endframes; vorhandene Referenzen sinnvoll wiederverwenden."]
  ];
  for(const [from,to] of updates)prompt=prompt.replaceAll(from,to);
 }
 const rule=flowOmniGuidance({demo,conditional:!isFlowOmni(platform,model)});
 return rule+"\n\n"+prompt+"\n\nDie aktuelle Google-Flow-Omni-Bildelemente-Regel am Anfang dieses Auftrags hat bei Widersprüchen mit älteren Start-/Endframe-Vorgaben Vorrang, soweit sie für das gewählte Setup gilt."
}
