// Reisetagebuch (Team, 28.12.2026): Läuft eine eigene Reise, steht ab 20 Uhr in der Post „Wie war dein Tag?“. Bis zu 1500 Zeichen je Tag.
// a.tb = {'2026-12-28': Text}, a.tbv = {Tag: eigener Text fürs Video, '' = keiner}. Nur für eigene Reisen, nicht für Events. Bleibt privat: geht nie an Freunde oder den Server, nur in Sicherung und eigenes Google Drive
const TBMAX=1500,TBWL=40,TBUHR=20;
IC.tb=I('<path d="M6.500 4H18v16H6.500A2.500 2.500 0 0 1 4 17.500v-11A2.500 2.500 0 0 1 6.500 4zM8.500 4v16M11.500 8.500h3.500M11.500 12h3.500"/>');
const tbKann=a=>!!a&&!a.by&&!a.owner&&!a.ev,tbTag=d=>/^\d{4}-\d\d-\d\d$/.test(d);
const tbHat=a=>tbKann(a)?Object.keys(a.tb||{}).filter(d=>tbTag(d)&&typeof a.tb[d]==='string'&&a.tb[d].trim()).sort():[];
const tbVon=a=>{const s=span(a);return s?s.map(x=>x.slice(0,10)):null},tbPlus=(d,n)=>dayKey(+D(d+'T12:00')+n*DAY);
// Läuft die Reise an diesem Tag? „Reise läuft gerade“ gilt noch drei Wochen nach dem letzten Bild, sonst fragt eine vergessene Reise ewig weiter
const tbLaeuft=(a,tag)=>{if(!tbKann(a)||a.arch||istBspA(a.id))return false;const s=tbVon(a);return!!s&&tag>=s[0]&&tag<=(a.live?tbPlus(s[1],21):s[1])};
const tbReise=tag=>S.albums.filter(a=>tbLaeuft(a,tag)).sort((a,b)=>tbVon(b)[0]<tbVon(a)[0]?-1:1)[0];
// Tage der Reise bis heute, dazu alle, an denen schon etwas steht
function tbTage(a){const s=tbVon(a),h=today(),l=new Set(tbHat(a));if(s){const bis=a.live||s[1]>h?h:s[1];for(let d=s[0],i=0;d<=bis&&i<400;d=tbPlus(d,1),i++)l.add(d)}return[...l].sort()}
// Eintrag in der Post. Vor 20 Uhr geht es noch um gestern, falls die App abends zu war
function tbMelde(jetzt=new Date){const x=X();if(!x||!S.intro)return;tbPlan(jetzt);if(HW().t===0)return;const tag=dayKey(jetzt.getHours()>=TBUHR?+jetzt:+jetzt-DAY);if((S.tbT||'')>=tag)return;const a=tbReise(tag);if(!a)return;S.tbT=tag;
  x.nx=(x.nx||[]).filter(n=>n.k!=='tage'||+jetzt-n.t<7*DAY);if(!a.tb?.[tag]?.trim()){x.nx.push({id:'tb-'+tag,by:'me',k:'tage',alb:a.id,d:tag,t:+jetzt});if(tab==='feed'&&!cur)drawFeed();tippNeu()}save()}
const tbDa=n=>{const a=S.albums.find(a=>a.id===n.alb);return tbKann(a)&&!a.tb?.[n.d]?.trim()};
const tbZeile=n=>{const h=n.d===today();return`<div class="nt ${X().read.includes(n.id)?'':'nw'}" data-r="go|${n.id}"><i class="fbic" aria-hidden="true">${IC.tb}</i><p role="button" tabindex="0"><b>${h?'Wie war dein Tag?':`Wie war dein ${fmt(n.d+'T12:00',{weekday:'long'})}?`}</b><span class="fbkurz">Tagebuch von „${esc(album(n.alb)?.title||'')}“</span><small>${ago(n.t)}</small></p></div>`};
function tbAuf(id,tag){const a=S.albums.find(a=>a.id===id);if(!tbKann(a))return;$$('#sheets>*').forEach(e=>e.closeMe?.());openAlbum(id);tagebuchSheet(a,tag)}
// Android gibt um 20 Uhr Bescheid, auch wenn die App zu ist. Ohne Server und ohne den Namen der Reise auf dem Sperrbildschirm
let tbAlt=null;function tbPlan(jetzt=new Date){const h=klH();if(!h?.tageMelden)return;const l=[];if(!HW().aus&&HW().t!==0)for(let i=0;i<30&&l.length<21;i++){const d=new Date(+jetzt+i*DAY);d.setHours(TBUHR,0,0,0);if(+d<=+jetzt)continue;const k=dayKey(+d),a=tbReise(k);if(a&&!a.tb?.[k]?.trim())l.push({w:+d,t:'Wie war dein Tag?',x:'Schreib ein paar Zeilen in dein Reisetagebuch',z:`tage|${a.id}|${k}`})}
  const j=JSON.stringify(l);if(j===tbAlt)return;tbAlt=j;h.tageMelden(j)}
setInterval(()=>{if(!document.hidden&&typeof S==='object'&&S?.intro&&!$('#splash,.intro'))tbMelde()},6e4);

// Schreiben: oben die Tage der Reise, darunter das Blatt. Gespeichert wird beim Tippen
function tagebuchSheet(a,tag){if(!tbKann(a))return;const tage=tbTage(a);if(!tage.length)return sheet('Reisetagebuch','<p>Sobald deine Reise beginnt, kannst du hier jeden Tag etwas aufschreiben.</p>');
  let d=tage.includes(tag)?tag:tage.includes(today())?today():tage.at(-1),spT=0;const text=()=>a.tb?.[d]||'',zahl=()=>`${text().length} von ${TBMAX}`,merk=()=>{clearTimeout(spT);spT=setTimeout(save,400)};
  const reihe=()=>tage.map(k=>`<button data-do="t|${k}" class="${k===d?'on':''} ${a.tb?.[k]?.trim()?'da':''}" aria-pressed="${k===d}" aria-label="${esc(dayName(k))}${a.tb?.[k]?.trim()?', geschrieben':''}"><small>${fmt(k+'T12:00',{weekday:'short'}).replace('.','')}</small><b>${fmt(k+'T12:00',{day:'numeric'}).replace('.','')}</b><i></i></button>`).join('');
  const draw=()=>{const l=sehB(a).filter(p=>dayKey(kt(p))===d&&url(p));s.draw(`<div class="tbtage" role="group" aria-label="Tag wählen">${reihe()}</div><h3 class="tbh">${esc(dayName(d))}</h3>${l.length?`<div class="tbfo">${l.slice(0,12).map(p=>`<img src="${url(p)}" alt="" loading="lazy">`).join('')}</div>`:''}
    <div class="tbblatt"><textarea id="tbx" maxlength="${TBMAX}" rows="9" aria-label="Tagebuch" placeholder="Was hast du erlebt?">${esc(text())}</textarea><small id="tbz">${zahl()}</small></div>
    <label class="f"><span>Text im Video</span><input id="tbv" class="inp" maxlength="${TBWL}" value="${esc(tbVid(a,d))}" autocomplete="off" enterkeyhint="done"><small class="small">Schlägt Globum aus deinem Eintrag vor. Steht im Edit bei einem Bild von diesem Tag. Leer lassen, dann steht dort nichts.</small></label>
    <p class="small tbpriv">${IC.lock}Nur du siehst dein Tagebuch, auch wenn du die Reise teilst. Gespeichert wird von selbst.</p>`);
    const o=$('.tbtage .on',s.el),r=o?.parentNode;if(r)r.scrollLeft=o.offsetLeft-r.clientWidth/2+o.offsetWidth/2};
  const s=sheet('Reisetagebuch','',{t(k){d=k;draw()},input(t){if(t.id==='tbx'){(a.tb||={})[d]=t.value;$('#tbz',s.el).textContent=zahl();$('.tbtage .on',s.el)?.classList.toggle('da',!!t.value.trim());if(a.tbv?.[d]===undefined)$('#tbv',s.el).value=tbVid(a,d)}else if(t.id==='tbv')(a.tbv||={})[d]=t.value;merk()}});
  s.onclose=()=>{clearTimeout(spT);for(const k in a.tb||{})if(!String(a.tb[k]).trim())delete a.tb[k];for(const k in a.tbv||{})if(!a.tb?.[k])delete a.tbv[k];if(a.tb&&!Object.keys(a.tb).length)delete a.tb;if(a.tbv&&!Object.keys(a.tbv).length)delete a.tbv;save();tbPlan();if(cur===a)drawAlbum();if(tab==='feed')drawFeed();tippNeu()};draw()}

// Im Album: beim Scrollen zwischen den Bildern des Tages, im Buch als eigene Seiten
const tbAbs=t=>esc(t.trim()).replace(/\n{2,}/g,'</p><p>').replace(/\n/g,'<br>');
const tbKasten=(a,d)=>`<button class="tbs" data-act="tb|${d}" aria-label="Tagebucheintrag ändern"><b>${IC.tb}Tagebuch</b><span><p>${tbAbs(a.tb[d])}</p></span></button>`;
// Text so teilen, dass jede Seite ganz hineinpasst: lieber zwischen Sätzen als mitten darin. Passt es doch einmal nicht, rollt die Seite
function tbSeiten(t){const zwei=dopp(),B=zwei?Math.min(innerWidth-48,(innerHeight-146)*1.6,1200):Math.min(innerWidth-36,(innerHeight-150)*.68,innerWidth<700?560:900),W=zwei?B/2:B,H=B/(zwei?1.6:.68),zz=Math.max(18,Math.floor((W-48)/8.3)),zl=Math.max(6,Math.floor((H-150)/27.2)-1),out=[];let seite='',n=0;
  const lang=x=>x.split('\n').reduce((s,z)=>s+Math.max(1,Math.ceil(z.length/zz)),0);
  for(const st of t.trim().match(/[^.!?\n]+[.!?]*[ \t]*|\n+|[.!?]+[ \t]*/g)||[]){let r=st;while(r){if(lang(seite+r)<=zl){seite+=r;break}if(seite.trim()){out.push(seite.trim());seite='';r=r.replace(/^\s+/,'');continue}let k=Math.min(r.length,zz*zl);const l=r.lastIndexOf(' ',k);if(l>k*.5)k=l;out.push(r.slice(0,k).trim());r=r.slice(k).trimStart()}if(++n>3e3)break}
  if(seite.trim())out.push(seite.trim());return out}
const tbBlatt=(a,d,no)=>tbSeiten(a.tb[d]).map(t=>`<div class="leaf tbl"><div class="lh"><b>${esc(dayName(d))}</b><span>Tagebuch</span></div><div class="tbt"><p>${tbAbs(t)}</p></div>`).map(h=>()=>h+no()+'</div>');

// Kurzer Text fürs Video aus dem Eintrag, ganz auf dem Gerät: „Heute haben wir eine Wanderung zur Similaunhütte gemacht“ wird „Wanderung zur Similaunhütte“, „viele Pilze gefunden“ bleibt.
// Im Deutschen sind Hauptwörter groß geschrieben, das reicht für einen brauchbaren Vorschlag. Findet sich nichts, bleibt das Feld leer
const TBKEIN=new Set('Wir Ich Du Er Sie Es Uns Mir Mich Heute Gestern Dann Danach Davor Am Im In An Der Die Das Den Dem Ein Eine Einen Einem Einer Nach Zum Zur Vor Mit Auf Und Aber Leider Endlich Morgens Abends Mittags Nachmittags Später Zuerst Zuletzt Unser Unsere Unseren Mein Meine Meinen Gegen Bei Beim Als Wie Was Viel Viele Sehr Alles Alle Jetzt Hier Dort Vom Von Für Um Ganz So Erst Schon Noch Nur Wo Wenn Weil Da Kurz Lange Früh Anschließend Zwischendurch Außerdem Trotzdem Dabei Dafür Dass Ab Bis Durch Über Unter Unterwegs Leckeres Tolles Schönes Man Kein Keine Nichts Nicht Immer Wieder Zwei Drei Vier Fünf Super Toll Schön Ja Nein Oh Also Eigentlich Vielleicht Zusammen Danke Auch Ohne Während Obwohl Nachdem Bevor Bald Fast Gleich Weiter Total Richtig Echt'.split(' '));
const TBFAD=new Set('Tag Tage Tagen Abend Abends Morgen Mittag Nachmittag Vormittag Nacht Uhr Stunde Stunden Minute Minuten Kilometer Meter Ende Anfang Weg Mal Zeit Spaß Reise Urlaub Leute Ding Dinge Sache Sachen Teil Paar Woche Wochen Montag Dienstag Mittwoch Donnerstag Freitag Samstag Sonntag Schluss Moment Richtung Nähe Glück Pause Lust Gefühl Rest Seite Problem Probleme Anschluss Hause'.split(' '));
const TBPREP=/^(zur|zum|zu|nach|auf|in|im|am|an|bei|beim|mit|durch|über|um|von|vom|ins|ans|aufs|unter|vor|entlang)$/,TBART=/^(der|die|das|den|dem|des|ein|eine|einen|einem|einer|unser|unsere|unserem|unserer|unseren|mein|meine|meinem|meiner)$/;
const TBTUN=/^(\S*ge\S{2,}(t|en)|besucht|entdeckt|erreicht|erlebt|(aus|an)?probiert|bestiegen|besichtigt|bestaunt|verpasst|verloren|bekommen|erkundet|überquert|umrundet|bewundert)$/,TBMATT=/^(gemacht|gewesen|gehabt|gegangen|gegeben|gekommen|geblieben|geworden|gestern|gegen|genug|gesagt|gedacht|gewollt|gekonnt|geworden|gelegen|gestanden)$/;
const TBAKT=/(wanderung|ausflug|fahrt|tour|besuch|spaziergang|rundgang|aufstieg|abstieg|flug|tauchen|schnorcheln|surfen|klettern|sonnenaufgang|sonnenuntergang|picknick|grillen|konzert|markt|museum|gipfel|strand|wasserfall|geburtstag|hochzeit|party|safari|kanu|kajak)$/i;
function tbWort(t){t=String(t||'').replace(/\s+/g,' ').trim();if(!t)return'';let best=null;const pruef=(x,w)=>{x=x.replace(/[,;:.!?„“"()]+/g,'').trim();if(x.length<4||x.length>TBWL)return;if(!best||w>best.w)best={x,w}};
  for(const satz of t.split(/[.!?;:()\n]+|,\s|\s[–-]\s/)){const w=satz.trim().split(' ').map(x=>x.replace(/^["„“'(]+|["“”'),]+$/g,'')).filter(Boolean),N=i=>/^[A-ZÄÖÜ][\wäöüß-]+/.test(w[i]||'')&&!TBKEIN.has(w[i]),klein=x=>/^[a-zäöüß-]+$/.test(x||'');
    for(let i=0;i<w.length;i++){if(!N(i)||N(i-1))continue;let e=i;while(N(e+1)&&e<i+3)e++;const kopf=w.slice(i,e+1);if(kopf.every(x=>TBFAD.has(x)))continue;let x=kopf.join(' '),p=1+(TBAKT.test(w[e])?1.2:0),j=e;
      if(TBPREP.test(w[e+1]||'')){let q=e+2;while(q<e+5&&(TBART.test(w[q]||'')||klein(w[q])&&!TBPREP.test(w[q])&&klein(w[q])&&!TBTUN.test(w[q])))q++;if(N(q)&&!TBFAD.has(w[q])){let r=q;while(N(r+1)&&r<q+2)r++;const y=w.slice(i,r+1).join(' ');if(y.length<=TBWL){x=y;j=r;p+=2}}}
      const tun=TBTUN.test(w[j+1]||'')&&!TBMATT.test(w[j+1]);let v=i-1;if(/^(viele|\d+|zwei|drei|vier|fünf|sechs|sieben|acht|neun|zehn)$/.test(w[v]||'')&&(tun||j>e)){x=w[v]+' '+x;v--}
      if(tun){if(j===e){let u=v;if(TBART.test(w[u]||''))u--;if(TBPREP.test(w[u]||''))x=w.slice(u,v+1).join(' ')+' '+x}x+=' '+w[j+1];p+=2-(j>e?.6:0)}
      pruef(x,p)}}
  if(best?.w>=2)return best.x[0].toUpperCase()+best.x.slice(1);
  // Englische Einträge
  const m=t.match(/\b(hike|walk|trip|visit|drive|ride|tour|climb|cruise|picnic)\b(?: (?:to|through|around|along|with|in|at|on|up|across)(?: (?:the|a|an|our|my))?(?: [\w’'-]+){1,2})?/i)||t.match(/\b(?:found|saw|visited|climbed|tried|discovered|reached|explored)(?: [\w’'-]+){1,3}/i);if(m&&m[0].length<=TBWL&&m[0].includes(' ')){const x=m[0].replace(/(?: (?:and|then|with|in|the|a|to|at|for|we|it|was))+$/i,'');return x[0].toUpperCase()+x.slice(1)}
  return t.length<=TBWL?t.replace(/[.,;]+$/,''):''}
const tbVid=(a,d)=>{const v=a.tbv?.[d];return typeof v==='string'?v.slice(0,TBWL):tbWort(a.tb?.[d])};
// Texte im Edit: eigene Worte gehen vor, dazu höchstens acht aus dem Tagebuch, je Tag bei einem Bild (Favorit oder das mittlere)
const edTxt=new WeakMap,edTx=a=>edTxt.get(a)||a.edit?.w||{};
function tbWorte(a){const w={...(a.edit?.w||{})};if(!a.jahr&&tbHat(a).length){const n=new Map;for(const p of sehB(a)){const k=dayKey(kt(p));n.has(k)?n.get(k).push(p):n.set(k,[p])}
  let l=tbHat(a).map(d=>[tbVid(a,d).trim(),n.get(d)||[]]).filter(([x,ps])=>x&&ps.length&&!ps.some(p=>w[p.id]));if(l.length>8)l=Array.from({length:8},(_,i)=>l[Math.round(i*(l.length-1)/7)]);
  for(const[x,ps]of l){const f=ps.filter(p=>!isVid(p)),q=f.length?f:ps;w[(q.find(p=>p.fav)||q[q.length>>1]).id]=x}}edTxt.set(a,w);return w}
// Tage der Bilder und Tage mit Tagebuch zusammen, auch solche ganz ohne Bild
function tbMisch(a,gr){if(nurFav(a))return gr;const out=[...gr],da=new Set(gr.map(g=>g.k));for(const d of tbHat(a))if(!da.has(d)){const i=out.findIndex(g=>g.k>d);out.splice(i<0?out.length:i,0,{k:d,photos:[],pl:[],tb:1})}return out}
