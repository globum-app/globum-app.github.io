// Einfache Ansicht: große Knöpfe, starker Kontrast, wenig Auswahl. Freunde nur über ihre E-Mail-Adresse, keine Suche, keine offenen Profile.
// Jeder schaltet sie selbst ein, in den Einstellungen oder bei der Anmeldung. Die Regeln setzt der Server durch (geschuetzt in schema.sql)
const EINF=()=>!!S.einfach;
// Wen man gerade über eine eingetippte E-Mail-Adresse gefunden hat. Nur diese Personen lassen sich in der einfachen Ansicht anfreunden
const kontU=new Set,ueberMail=u=>kontU.has(u)||!isNet(u);
function einfAn(){const on=EINF(),war=document.body.classList.contains('einf');document.body.classList.toggle('einf',on);if(on){if(X().me.open){X().me.open=false;save()}feedMode='f';if(tab==='karte')showTab('feed')}return on!==war}
function einfSetz(on){S.einfach=on?1:0;save();einfAn();showTab(tab);drawFeed();drawFriends();if(tab==='profil')drawProfile();redrawScreens?.();if(S.netOn&&NETP()){netPT=0;netMerk?.(true)}toast(on?'Die einfache Ansicht ist an':'Die einfache Ansicht ist aus')}
const EINFTX='Große Knöpfe, klare Farben und nur das Wichtigste. Freunde findest du nur über ihre E-Mail-Adresse, und Fremde finden dich nicht.';
const einfRow=()=>`<label class="li sw"><span>Einfache Ansicht<small class="small">${EINFTX}</small></span><input type="checkbox" id="seinf" ${EINF()?'checked':''}></label>`;
