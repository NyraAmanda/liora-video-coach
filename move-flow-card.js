/*
 * Independent Move & Flow format card inside the protected LIORA VideoCoach studio.
 *
 * Model/reference rules: the existing Move & Flow client-side workflow
 * NyraAmanda/move-and-flow-app, commit 94df79f9a48a157267507fbcb8a0cd9b3892110c.
 * This is a preparatory brief, not the separately authenticated Choreograph Expert
 * or its protected server-generated prompt. No credentials, APIs or course assets
 * are imported here; the existing member app remains the canonical specialist.
 */
(function(root) {
  'use strict';

  const MODEL_RULES=Object.freeze({
    'Happy Wan': Object.freeze({
      min:2, max:45,
      guidance:'Im bestehenden Higgsfield-Workflow 2–45 s pro Clip. Exaktes Startbild im Frame-Modus ODER unterstützte Referenzen im Referenzmodus. Nicht Start-/Endbilder und separates Referenzmaterial im selben Happy-Wan-Render kombinieren.'
    }),
    'Kling 4.0': Object.freeze({
      min:3, max:30,
      guidance:'Im bestehenden Higgsfield-Workflow 3–30 s. Startbild im Image-to-Video-Modus. Zusätzliche Bilder können als Zwischenframes behandelt werden. Avatarporträts nur im bestätigten Referenzmodus als eigene Identitätsreferenz verwenden.'
    }),
    'Seedance 2.6': Object.freeze({
      min:4, max:30,
      guidance:'Im bestehenden Higgsfield-Workflow 4–30 s. Im unterstützten Omni-Reference-Modus Startbild und weitere Identitätsreferenzen ausdrücklich ihren Rollen zuordnen. Fehlt diese Kombination, Startbild allein oder einen bestätigten Referenzmodus verwenden.'
    }),
    'Gemini Omni Flash 1.2': Object.freeze({
      provider:'Google Flow', min:3, max:15,
      guidance:'Google Flow: 3–10 s ohne Google-AI-Abo, 3–15 s mit Plus/Pro/Ultra, je nach Konto. Unterstützte Videoformate: 9:16 oder 16:9. Frames-Modus für ein freigegebenes Start-/Endbild (Web) ODER Ingredients für getrennte Identitätsbilder und ggf. kurze eigene Bewegungsreferenzen, sofern verfügbar. Keine Garantie für exakte erste Frames im Ingredients-Modus, präzise Beat-Synchronisation oder identische Choreografie. Zuerst einen kurzen Ganzkörper-Test mit klaren Bewegungen, Fusskontakt und Identität planen.'
    })
  });
  const DRAFT_KEY='liora-moveflow-project-prep-v2';
  const KEYS=['music','bpm','style','custom','vibe','energy','complexity','visible','active','mapping','formation','startImage','aspect','look','visuals','notes','model','provider','duration','videoBpm','creatorEditor'];
  const clean=x=>String(x??'').trim();
  const fmt=(n, digits=2)=>Number(n).toLocaleString('de-CH',{maximumFractionDigits:digits});
  const positive=x=>clean(x)!==''&&Number.isFinite(Number(x))&&Number(x)>0;
  const enabled=x=>x===true||clean(x)==='Ja';
  const safeText=(x,fallback='offen')=>clean(x)||fallback;

  function beatHint(bpm) {
    if(!positive(bpm))return 'BPM bleiben offen. Track im Tool analysieren oder manuell zählen; nicht raten.';
    return fmt(bpm)+' BPM · '+fmt(60/Number(bpm),3)+' s pro Beat · '+fmt(480/Number(bpm),3)+' s pro acht Counts (bei konstantem Tempo). Beat-Anfang, Phrasen und Halb-/Doppeltempo am Track prüfen.';
  }
  // Planning grid only: the entered tempo is not a measurement of the actual track.
  function rhythmGrid(bpm,duration) {
    if(!positive(bpm)||!positive(duration))return null;
    const seconds=Number(duration),beat=60/Number(bpm),phrase=8*beat;
    const countSpan=seconds/beat;
    if(!Number.isFinite(beat)||!Number.isFinite(phrase)||!Number.isSafeInteger(Math.floor(countSpan))||beat<=0||phrase<=0)return null;
    // Avoid rounding an exact phrase boundary down through floating-point noise.
    const wholePhrases=Math.floor(countSpan/8+1e-10);
    const wholeCounts=Math.floor(countSpan+1e-10);
    const remaining=Math.max(0,seconds-wholePhrases*phrase);
    return {beat,phrase,wholePhrases,wholeCounts,remainderCounts:Math.max(0,wholeCounts-wholePhrases*8),remaining,seconds};
  }
  function rhythmPlan(d) {
    if(!positive(d.bpm))return 'Kein bestätigtes BPM eingetragen: Frage nur nach BPM bzw. nach dem eigenen/lizenzierten Track, sofern die Angabe nicht anderweitig vorliegt. Erstelle bei fehlender Analyse höchstens einen ausdrücklich vorläufigen, NICHT beatsynchronen 8-Count-Move-Plan; keine erfundenen Sekunden-Zuordnungen zu Beats, kein geschätztes Tempo als Messwert. Vor der endgültigen Version Beatbeginn und Takt/Tempo prüfen.';
    const g=rhythmGrid(d.bpm,d.duration);
    if(!g)return 'Die eingetragenen Werte erlauben kein belastbares Zeitraster; kläre die fehlende plausible Dauer bzw. das Tempo gezielt, bevor sekundengenaue Beats geplant werden.';
    const {beat,phrase,wholePhrases,wholeCounts,remainderCounts,remaining,seconds}=g;
    const boundaries=Array.from({length:Math.min(wholePhrases,6)+1},(_,i)=>fmt(i*phrase,3));
    if(wholePhrases>6)boundaries.push('…',fmt(wholePhrases*phrase,3));
    let grid='Planungsraster bei '+fmt(d.bpm,3)+' BPM, konstantem Tempo, vorläufig angenommenen 4/4 und erstem Downbeat bei 0 s: 1 Count = '+fmt(beat,3)+' s; 8 Counts = '+fmt(phrase,3)+' s; '+fmt(seconds,3)+' s enthalten rechnerisch '+fmt(seconds/beat,3)+' Counts ('+wholeCounts+' volle Counts), davon '+wholePhrases+' vollständige 8-Count-Phrase(n).';
    if(wholePhrases>0)grid+=' Phrasengrenzen ab Clipbeginn: '+boundaries.join(' – ')+' s.';
    if(remaining>0.00001)grid+=' Rest '+fmt(remaining,3)+' s ('+remainderCounts+(remainderCounts===1?' voller Rest-Count':' volle Rest-Counts')+' plus ggf. Teilcount): gezielter Abschluss, Teilphrase oder ruhiger Hold statt zufälliger Füllbewegungen.';
    else grid+=' Abschluss auf der letzten geplanten Phrase.';
    return grid+' Bestätige zuerst das Tempo am tatsächlichen Track (wenn verfügbar), ersten Downbeat, Taktart, Tempoänderungen, Akzente und Halb-/Doppeltempo; berechne bei Abweichungen das Raster neu. 8-Counts sind choreografische Zähleinheiten, keine ungeprüfte Behauptung über die Taktart. Ein Textprompt garantiert keine exakte Beat-Synchronisation.';
  }
  function testPlan(d) {
    const g=rhythmGrid(d.bpm,d.duration);
    if(!g)return 'Plane eine kurze wiederholbare Testphrase, aber lege ihre Beat-Zeitcodes erst mit bestätigtem Tracktempo fest.';
    const model=MODEL_RULES[d.model];
    const verifiedChoice=model&&d.provider===(model.provider||'Higgsfield');
    // Conservative Omni test: at most 10 s until the account confirms a longer clip.
    const min=verifiedChoice?model.min:1;
    const max=verifiedChoice?(d.model==='Gemini Omni Flash 1.2'?10:model.max):10;
    const target=Math.max(min,Math.min(max,Math.ceil(g.phrase-1e-10)));
    if(g.phrase>max)return 'Eine volle 8-Count-Phrase dauert '+fmt(g.phrase,3)+' s. Plane einen kürzeren Test mit Teilphrase/Anschluss nach bestätigter Clipgrenze; keine unzulässige Länge verlangen.';
    const hold=Math.max(0,target-g.phrase);
    return 'Vorschlag für den kurzen Test bei diesem Planungsraster: eine 8-Count-Phrase ('+fmt(g.phrase,3)+' s) in etwa '+fmt(target,3)+' s'+(hold>0.00001?' mit '+fmt(hold,3)+' s Schluss-Hold':'')+'; bestätige die tatsächlich verfügbare Dauer im Konto. Falls die Gesamtdauer kürzer ist, passende Teilphrase wählen oder bewusst länger testen und im Editor kürzen.';
  }
  function modelHint(d) {
    const model=MODEL_RULES[d.model];
    if(!model||d.provider!==(model.provider||'Higgsfield')) {
      return 'Modellversion, Plattform, verfügbare Modi, Referenzfelder und Cliplängen im tatsächlichen Konto prüfen. Keine feste Dauer oder Kompatibilität für diese Auswahl annehmen.';
    }
    let hint=model.guidance;
    if(positive(d.duration)) {
      const seconds=Number(d.duration);
      if(d.model==='Gemini Omni Flash 1.2') {
        if(seconds>10)hint+=' Bei '+fmt(seconds)+' s ohne Google-AI-Abo mindestens '+Math.ceil(seconds/10)+' Clips einplanen.';
        if(seconds>15)hint+=' Mit unterstütztem Google-AI-Abo bei 15 s Obergrenze mindestens '+Math.ceil(seconds/15)+' Clips einplanen.';
        if(seconds<3)hint+=' Unter 3 s bewusst länger generieren und im Editor kürzen, sofern unterstützt.';
        return hint+' Vor Rendern die tatsächliche Konto-/Planverfügbarkeit, Referenzmodi und Credits prüfen.';
      }
      if(seconds>model.max)hint+=' Für '+fmt(seconds)+' s wären bei dieser Obergrenze mindestens '+Math.ceil(seconds/model.max)+' Clips nötig, sofern die aktuelle Oberfläche die Grenze bestätigt. Sinnvolle Anschluss-Shots planen.';
      else if(seconds<model.min)hint+=' Deine Gesamtdauer '+fmt(seconds)+' s liegt unter der bisherigen Mindestdauer; Verfügbarkeit prüfen oder den Clip später sinnvoll kürzen.';
      else hint+=' Die gewünschte Gesamtdauer liegt innerhalb der bisherigen Clipspanne.';
    }
    return hint+' Vor Rendern die aktuelle Oberfläche und Credits prüfen.';
  }
  function syncHint(bpm,videoBpm) {
    if(!positive(bpm)||!positive(videoBpm))return 'Das geschätzte Cliptempo und die gemessenen Song-BPM zuerst prüfen. Bei fehlenden Angaben Beat/Schritte im Originalmaterial analysieren.';
    const rate=Number(bpm)/Number(videoBpm), delta=(rate-1)*100;
    if(!Number.isFinite(rate)||rate<=0)return 'Die Tempoangaben reichen nicht für eine plausible Startschätzung.';
    const speed=fmt(rate,3)+'×';
    let advice='Rechnerischer Startwert: '+speed+' Abspieltempo ('+(delta>=0?'+':'')+fmt(delta,1)+' %). Nicht automatisch anwenden; Downbeat, sichtbare Akzente und natürliche Bewegung im tatsächlichen Clip prüfen.';
    if(rate<0.75||rate>1.25)advice+=' Der Unterschied ist gross: Halb-/Doppeltempo, segmentweisen Schnitt oder eine neue kurze Testphrase prüfen.';
    return advice;
  }
  function validate(d) {
    if(!clean(d.music))return {field:'music',message:'Bitte ergänze einen Song oder Musikstil.'};
    if(!clean(d.vibe))return {field:'vibe',message:'Bitte ergänze den gewünschten Vibe.'};
    if(d.style==='Eigener Tanzstil'&&!clean(d.custom))return {field:'custom',message:'Bitte beschreibe deinen eigenen Tanzstil.'};
    for(const key of ['bpm','videoBpm']) {
      if(clean(d[key])!==''&&!positive(d[key]))return {field:key,message:'Bitte gib ein positives Tempo ein oder lasse das Feld frei.'};
    }
    const visible=Number(d.visible), active=Number(d.active);
    if(!Number.isInteger(visible)||visible<1||visible>20)return {field:'visible',message:'Bitte eine sinnvolle Anzahl von 1 bis 20 sichtbaren Personen eingeben.'};
    if(!Number.isInteger(active)||active<1||active>visible)return {field:'active',message:'Aktive Tänzer dürfen nicht mehr als sichtbare Personen sein.'};
    if(visible>1&&!clean(d.mapping))return {field:'mapping',message:'Bitte ordne bei mehreren Personen ihre Positionen und Tanzrollen eindeutig zu.'};
    if(d.model==='Gemini Omni Flash 1.2'&&d.provider==='Google Flow'&&d.aspect==='1:1')return {field:'aspect',message:'Google Flow unterstützt für Gemini Omni Flash 1.2 nur 9:16 oder 16:9. Bitte wähle das Format; keine automatische Änderung.'};
    if(!positive(d.duration)||Number(d.duration)<0.1)return {field:'duration',message:'Bitte ergänze eine positive Gesamtdauer ab 0,1 Sekunden.'};
    return null;
  }
  function buildBrief(d) {
    const error=validate(d);if(error)throw new Error(error.message);
    const v=Number(d.visible),a=Number(d.active);
    const style=d.style==='Eigener Tanzstil'?clean(d.custom):safeText(d.style,'passend vorschlagen');
    const model=MODEL_RULES[d.model]?d.model:'Modellversion zuerst verifizieren';
    const source=d.startImage==='Vorhanden'?'Vorhandenes, von mir bestätigtes Startbild. Bitte dieses Bild prüfen.':'Startbild-Prompt für '+safeText(d.startImage,'passendes Bildmodell')+' vorbereiten; erst mit Freigabe generieren.';
    return [
      'MOVE & FLOW · VORBEREITETER DANCE BRIEF',
      'Dies sind meine Projektangaben zur Planung. Nutze im Original-Workflow den Choreograph Expert für den vollständigen Masterprompt. Falls wir im Chat planen, frage nur nach fehlenden notwendigen Angaben und prüfe die tatsächlichen Optionen im gewählten Tool. Keine ungefragten Render, Kosten oder Veröffentlichung.',
      [
        'MUSIK UND DANCE',
        'Song/Musikstil: '+clean(d.music),
        'BPM: '+safeText(d.bpm,'unbekannt – am tatsächlichen Track prüfen'),
        'Dance Style: '+style,
        'Vibe: '+clean(d.vibe),
        'Energie: '+safeText(d.energy,'Mittel'),
        'Komplexität: '+safeText(d.complexity,'Medium'),
        'Rhythmus: '+beatHint(d.bpm),
        'Zählraster: '+rhythmPlan(d)
      ].join('\n'),
      [
        'CAST UND AUSGANGSBILD',
        'Sichtbare Personen: '+v+' | aktive Tänzer: '+a,
        'Positionen/Rollen aus Kamerasicht: '+(v===1?'Solo, eindeutige Identität':clean(d.mapping)),
        'Formation: '+(a>1?safeText(d.formation,'passend vorschlagen'):'Solo'),
        'Startbild: '+source,
        'Format: '+safeText(d.aspect,'9:16'),
        'Look/Ort/Licht: '+safeText(d.look),
        'Avatare/Outfits/Schuhe: '+safeText(d.visuals),
        'Ein klares Identitätsporträt oder gespeichertes Element je Person nur, wenn das Tool diesen Eingabetyp tatsächlich unterstützt. Identitätselement/-porträt ausschliesslich für Gesicht, Haare und Körperidentität, Outfit-Screenshot ausschliesslich für Kleidung, Materialien, Farben, Schuhe und Accessoires; nicht dessen Identität oder Pose übernehmen. Bei mehreren Clips mit unverändertem Look dasselbe Outfitbild als Anker verwenden, soweit der gewählte Modus dies unterstützt. In Ingredients getrennte Rollen verwenden; keinen exakten Startframe versprechen. Das Startbild zeigt alle Figuren vollständig, besonders Füsse, Boden und Bewegungsraum.'
      ].join('\n'),
      [
        'VIDEOREGIE UND MODELL',
        'Plattform: '+safeText(d.provider),
        'Modell: '+model,
        'Gewünschte Gesamtdauer: '+fmt(d.duration)+' s',
        'Moves, Kameraführung, Hero-Moment: '+safeText(d.notes,'passend zur Musik und zum Tanzstil vorschlagen'),
        'VERBINDLICHE AUSGABESTRUKTUR: Erstelle erst einen konkreten Choreografieplan; danach je unterstütztem Clip einen kopierfertigen, modellgerechten Videoprompt. Unterteile in fortlaufende 8-Count-Phrasen (bzw. passende Teilphrase/Schluss-Hold); für jede Phrase Count-Bereich und, bei bestätigtem Tempo/Beat-Anfang, relative Start- und Endzeit in Sekunden angeben. Bei mehreren Clips wieder lokale Zeiten ab 0 s und fortlaufende Gesamt-Counts nennen; an Phrasengrenzen anschliessen, Mindest-/Maximaldauer einhalten, nicht blind in unpassend kurze Clips teilen. Falls nötig bewusst länger generieren und im Editor kürzen. Keine Beat-Zeitcodes erfinden, wenn BPM/Downbeat offen sind.',
        'Pro Phrase einen zum gewählten Tanzstil passenden, wiederholbaren Grundgroove mit konkreter Fussfolge, Standbein und Gewichtsverlagerung, sichtbarem Fusskontakt, passenden Arm-/Oberkörperakzenten und musikalisch motivierter Variation planen. Energie, Komplexität und Vibe bestimmen Schrittgrösse, Tempo der Körperbewegungen und Variationen. Eindeutige Übergänge und ein finaler Akzent/Hold statt beliebiger Sprünge, Spins oder Füllmoves. Bei Duo/Gruppe Rollen, Formation und Synchronität je Phrase festlegen; keine spontanen Positionswechsel.',
        'TANZ UND KAMERA SEPARAT: Vollständigen Körper, beide Füsse, Boden und Bewegungsraum lesbar halten. Kamerafahrt erst nach stabiler Fussarbeit; Details/Orbit nur auf sinnvolle Akzente, nicht als Ersatz für Choreografie. Besonders bei Omni Flash eine ruhige Ganzkörperkamera und kurze klare, wiederholbare Moves bevorzugen; keine unnötigen Sprünge, Drehungen, Haarwürfe, Kamerafahrten oder zufällige Änderungen. Eigene/lizenzierte kurze Bewegungsreferenzen nur bei nachweislich unterstütztem Modus nutzen.',
        modelHint(d),
        'Nur notwendige Referenzen und Keyframes: höchstens 4 Referenzen pro Szene und höchstens 4 notwendige Keyframes im gesamten VideoCoach-Workflow. Eingabemodus, Identität und Raumkontinuität prüfen; keine Frame- und Referenzkombination ohne bestätigte Unterstützung.'
      ].join('\n'),
      'TEST UND FREIGABE\nBei komplexer Choreografie und bei Omni Flash auch im Solo zuerst eine einfache, kurze Ganzkörper-Testphrase planen. '+testPlan(d)+' Bewerte Identität, Positionen, Hände/Füsse, Fusskontakt, Gewichtswechsel, Outfits, Rhythmus und natürliche Bewegung gegen den tatsächlichen Track. Erst nach bestandenem Test längere Clips/Variationen planen. Exakte Beat-Synchronität ist nie garantiert; nur mit realem Clip und eigenem/lizenziertem Track prüfen und ggf. im Creator Editor korrigieren. Keine automatische Generierung. Vor jedem Render konkrete Credits prüfen.',
      enabled(d.creatorEditor)?
        'POSTPRODUKTION\nNach der Videoproduktion Creator Editor verwenden. Mein eigenes/lizenziertes Audio und das fertige Video tatsächlich hochladen. '+syncHint(d.bpm,d.videoBpm)+' KI-Kennzeichnung im fertigen Video, vorhandene Originale erhalten.':
        'POSTPRODUKTION\nKeine Musik automatisch hinzufügen. Falls gewünscht, später Creator Editor mit eigenem/lizenziertem Track zur Synchronisation nutzen. KI-Kennzeichnung im fertigen Video, Originale erhalten.'
    ].join('\n\n');
  }
  function buildEditorTask(d) {
    return [
      'CREATOR EDITOR · MOVE & FLOW · MUSIC-TO-MOTION',
      'Bearbeite mein tatsächlich hochgeladenes fertiges Tanzvideo und meinen eigenen oder dafür lizenzierten Track. Frage bei fehlendem Video/Audio nur nach den nötigen Dateien. Beschaffe keine Musik aus externen Quellen, rendere nicht neu und bewahre alle Originale.',
      'Projekt: '+safeText(d.music)+' | Ziel-Format: '+safeText(d.aspect,'9:16')+' | geplante Dauer: '+(positive(d.duration)?fmt(d.duration)+' s':'wie Original'),
      'Song-BPM: '+safeText(d.bpm,'unbekannt – aus tatsächlicher Audioanalyse bestimmen')+' | Cliptempo: '+safeText(d.videoBpm,'unbekannt – tatsächliche Bewegungsakzente messen')+'. '+syncHint(d.bpm,d.videoBpm),
      '1. Analysiere die tatsächlich vorhandenen Dateien: Dauer, Beat/Downbeat, Phrasen, musikalische Akzente, klar erkennbare Bewegungsakzente und allfällige Tempoänderungen. Markiere passende Schnittpunkte; wenn du Audio oder Video nicht analysieren kannst, bitte um BPM, Beatmarker oder Timecodes. Nichts erfinden.',
      '2. Synchronisiere erkennbare Schritte, Hits, Bildwechsel oder Hero-Momente passend zum Song. Prüfe auch Halb-/Doppeltakt sowie Startversatz. Die Tempoquote ist eine Orientierung, kein Beweis für Beat-Sync. Nötigenfalls gezielte Segment-Schnitte oder behutsame Anpassungen; keine willkürlichen Speedramps, kein Verlust der natürlichen Bewegung.',
      '3. Bewahre Identität, Haare, Outfit, Körperbewegung und lesbare Fussarbeit aller Tänzer. Nutze die vorhandenen Aufnahmen, statt künstlich zu ergänzen. Erhalte die Tonhöhe des Songs und achte auf eine saubere Lautheit ohne Übersteuerung. Originalton nur wie ausdrücklich gewünscht absenken oder entfernen.',
      '4. Prüfe den fertigen Schnitt an den tatsächlichen Beatmarkern, auf Kontinuität und verständliche Bewegung. Setze bei KI-generiertem Material eine dezente separate KI-Kennzeichnung im sicheren Bildbereich. Gib bei verfügbarer, autorisierter Videobearbeitung eine fertige MP4 aus; sonst einen ehrlichen konkreten Schnittplan mit Timecodes und Tempo-/Audio-Einstellungen. Keine Veröffentlichung ohne Freigabe.'
    ].join('\n\n');
  }
  const API=Object.freeze({MODEL_RULES,beatHint,rhythmGrid,rhythmPlan,testPlan,modelHint,syncHint,validate,buildBrief,buildEditorTask});
  if(typeof module==='object'&&module.exports)module.exports=API;

  function init() {
    const doc=root.document, get=id=>doc.getElementById(id);
    const card=get('moveFlowCard'), cardButton=get('moveFlowFormatCard'), studio=get('customer-studio');
    if(!card||!cardButton||!studio||card.dataset.mfReady==='true')return;
    const form=get('moveFlowPrepForm');
    let activeKey=null, openedOnce=false, returnFocus=null;
    const scopeKey=()=>{
      const scope=clean(doc.body.dataset.accessScope);
      return scope && scope!=='undefined' && scope!=='null' ? DRAFT_KEY+':'+scope : null;
    };
    const field=key=>form.elements.namedItem(key);
    const data=()=>Object.fromEntries(KEYS.map(key=>[key,key==='creatorEditor'?(field(key).checked?'Ja':'Nein'):clean(field(key).value)]));
    card.dataset.mfReady='true';
    card.addEventListener('input',event=>event.stopPropagation());
    card.addEventListener('change',event=>event.stopPropagation());
    function setHint(id,value){get(id).textContent=value;}
    const resetOutput=()=>{
      get('mfBriefPanel').hidden=true;get('mfEditorPanel').hidden=true;
      get('mfBriefOutput').value='';get('mfEditorOutput').value='';setHint('mfCopyStatus','');
    };
    function syncFields() {
      const visible=Math.max(1,Math.floor(Number(field('visible').value)||1));
      field('active').max=String(visible);
      if(Number(field('active').value)>visible)field('active').value=String(visible);
      const multiple=visible>1, multiDancers=Number(field('active').value)>1, custom=field('style').value==='Eigener Tanzstil';
      get('mfGroupWrap').hidden=!multiple;field('mapping').required=multiple;
      get('mfFormationWrap').hidden=!multiDancers;
      get('mfCustomWrap').hidden=!custom;field('custom').required=custom;
      const d=data();
      setHint('mfBeatHint',beatHint(d.bpm));
      setHint('mfModelHint',modelHint(d));
      setHint('mfSyncHint',syncHint(d.bpm,d.videoBpm));
    }
    function save() {
      if(studio.hidden||!activeKey||activeKey!==scopeKey())return;
      try{root.localStorage.setItem(activeKey,JSON.stringify(data()));}catch(_){}
    }
    function restore() {
      if(!activeKey)return;
      try {
        const d=JSON.parse(root.localStorage.getItem(activeKey)||'{}');
        if(!d||typeof d!=='object')return;
        for(const key of KEYS) {
          if(!(key in d))continue;
          const f=field(key);
          if(key==='creatorEditor'){f.checked=enabled(d[key]);continue;}
          const value=clean(d[key]);
          if(f.tagName==='SELECT'&&!Array.from(f.options).some(option=>option.value===value))continue;
          f.value=value;
        }
      }catch(_){}
    }
    function changed() {
      const hadOutput=!get('mfBriefPanel').hidden;
      syncFields();resetOutput();save();
      setHint('mfStatus',hadOutput?'Auswahl geändert. Dance Brief bitte neu erstellen.':'');
    }
    field('model').addEventListener('change',()=>{
      const rule=MODEL_RULES[field('model').value];
      if(rule)field('provider').value=rule.provider||'Higgsfield';
      changed();
    });
    form.addEventListener('input',changed);
    form.addEventListener('change',changed);
    form.addEventListener('submit',event=>{
      event.preventDefault();syncFields();
      const d=data(),error=validate(d);
      if(error){setHint('mfStatus',error.message);field(error.field).focus();return;}
      get('mfBriefOutput').value=buildBrief(d);
      get('mfBriefPanel').hidden=false;
      if(enabled(d.creatorEditor)){
        get('mfEditorOutput').value=buildEditorTask(d);
        get('mfEditorPanel').hidden=false;
      }else{
        get('mfEditorOutput').value='';get('mfEditorPanel').hidden=true;
      }
      setHint('mfStatus','✓ Dance Brief bereit. Du entscheidest, wann du in den Original-Workflow wechselst.');
      setHint('mfCopyStatus',''); save();
    });
    get('mfReset').addEventListener('click',()=>{
      form.reset();syncFields();resetOutput();
      if(activeKey&&activeKey===scopeKey()&&!studio.hidden)try{root.localStorage.removeItem(activeKey);}catch(_){}
      setHint('mfStatus','Dance-Angaben geleert. Dein übriger VideoCoach-Entwurf bleibt erhalten.');
    });
    async function copy(id,label) {
      const input=get(id);if(!input.value)return;
      let ok=false;
      try{await root.navigator.clipboard.writeText(input.value);ok=true;}
      catch(_){input.focus();input.select();try{ok=doc.execCommand('copy');}catch(__){}}
      setHint('mfCopyStatus',ok?'✓ '+label+' kopiert.':'Kopieren nicht möglich. Text ist markiert – bitte manuell kopieren.');
    }
    get('mfCopyBrief').addEventListener('click',()=>copy('mfBriefOutput','Dance Brief'));
    get('mfCopyEditor').addEventListener('click',()=>copy('mfEditorOutput','Beat-Sync-Auftrag'));
    const modelList=get('mfKnowledgeModels');
    for(const [name,rule] of Object.entries(MODEL_RULES)) {
      const row=doc.createElement('p'),bold=doc.createElement('strong');
      row.className='small';bold.textContent=name;row.append(bold,': '+rule.guidance);modelList.append(row);
    }
    function onClose() {
      cardButton.setAttribute('aria-expanded','false');
      const trigger=returnFocus;
      returnFocus=null;
      if(trigger&&!studio.hidden&&doc.contains(trigger))trigger.focus();
    }
    function closeDialog() {
      if(!card.open)return;
      if(typeof card.close==='function')card.close();
      else {card.removeAttribute('open');onClose();}
    }
    function clearForLoginChange() {
      closeDialog();form.reset();resetOutput();syncFields();
      openedOnce=false;activeKey=null;setHint('mfStatus','');
    }
    function openDialog(trigger,knowledge) {
      if(studio.hidden)return;
      const key=scopeKey();
      if(!openedOnce||activeKey!==key) {
        form.reset();resetOutput();setHint('mfStatus','');
        activeKey=key;restore();openedOnce=true;
      }
      returnFocus=trigger;
      syncFields();
      get('moveFlowPlanning').open=!knowledge;
      get('moveFlowKnowledge').open=knowledge;
      if(!card.open) {
        if(typeof card.showModal==='function')card.showModal();
        else card.setAttribute('open','');
      }
      cardButton.setAttribute('aria-expanded','true');
      if(knowledge)get('moveFlowKnowledge').querySelector('summary').focus();
      else get('moveFlowTitle').focus();
    }
    cardButton.addEventListener('click',()=>openDialog(cardButton,false));
    get('mfCloseDialog').addEventListener('click',closeDialog);
    card.addEventListener('close',onClose);
    card.addEventListener('cancel',event=>{event.preventDefault();closeDialog();});
    const knowledgeJump=get('mfKnowledgeJump');
    knowledgeJump.addEventListener('click',event=>{event.preventDefault();openDialog(knowledgeJump,true);});
    // Do not restore or retain visible data from an unrelated account.
    if(typeof root.MutationObserver==='function'){
      const observer=new root.MutationObserver(()=>{
        if(studio.hidden||(card.open&&activeKey!==scopeKey()))clearForLoginChange();
      });
      observer.observe(studio,{attributes:true,attributeFilter:['hidden']});
      observer.observe(doc.body,{attributes:true,attributeFilter:['data-access-scope']});
    }
    syncFields();
  }

  if(root.document) {
    if(root.document.readyState==='loading')root.document.addEventListener('DOMContentLoaded',init,{once:true});
    else init();
  }
})(typeof globalThis==='object'?globalThis:this);
