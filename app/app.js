"use strict";
/* Versionsnummer: bei jeder Veröffentlichung hier, in version.json und bei ?v= in index.html gleich hochzählen.
   Die App prüft beim Öffnen version.json und lädt sich selbst neu, wenn es eine neuere Version gibt. */
const APP_V=45;
async function checkUpdate(){
  try{
    if(!location.protocol.startsWith("http"))return;
    const r=await fetch("version.json?t="+Date.now(),{cache:"no-store"});if(!r.ok)return;
    const {v}=await r.json();
    if(v>APP_V){const u=new URL(location.href);if(u.searchParams.get("v")===String(v))return;u.searchParams.set("v",v);location.replace(u.toString())}
  }catch(e){}
}
checkUpdate();
document.addEventListener("visibilitychange",()=>{if(!document.hidden)checkUpdate()});
/* Mein Humidor – App-Logik
   Daten liegen in Supabase in zwei Tabellen: "cigars" (Bestand) und "smokes" (Rauchnotizen).
   Jede Zeile hat eine Spalte "data" mit allen Feldern der Zigarre bzw. Notiz. */

const FORMATS=[["Mini Cigarillo",82,20],["Half Corona",89,44],["Cigarillo",100,26],["Demi Tasse",100,30],["Entreacto",100,30],["Petit Robusto",102,50],["Minuto",110,42],["Petit Edmundo",110,52],["Rothschild",114,50],["Petit Corona",117,42],["Short Churchill",124,48],["Robusto",124,50],["Petit Belicoso",125,52],["Petit Panatela",127,30],["Perfecto",127,48],["Petit Pirámide",127,50],["Gordito",127,58],["Mareva",129,42],["Edmundo",135,52],["Robusto Extra",140,50],["Belicoso",140,52],["Campana",140,52],["Corona",142,42],["Corona Gorda",143,46],["Corona Extra",143,46],["Culebra",146,39],["Cañonazo",150,52],["Figurado",150,52],["Panatela",152,34],["Toro",152,52],["Gran Toro",152,56],["Gordo",152,60],["Double Toro",152,60],["Corona Grande",155,42],["Torpedo",156,52],["Pirámide",156,52],["Magnum",160,50],["Lonsdale",165,42],["Dalia",170,43],["Churchill",178,47],["Gran Churchill",178,54],["Salomón",184,57],["Lancero",192,38],["Double Corona",194,49],["Presidente",203,50],["Diadema",210,55],["Gigante",229,60],["Gran Corona",235,47],["Sonstiges",null,null]];
// Deckblatt: [Name, Farbe, Beschreibung]
const WRAPPERS=[["Claro","#c79a62","hell"],["Connecticut","#b98852","hellbraun"],["Natural","#a26d3d","mittelbraun"],["Colorado","#8b4f2a","rotbraun"],["Habano","#7a4426","braun"],["Corojo","#74401f","kräftig braun"],["Maduro","#4b2c1a","dunkelbraun"],["Oscuro","#2c1b12","fast schwarz"]];
const WCOL=Object.fromEntries(WRAPPERS.map(w=>[w[0],w[1]]));
// Banderole: [Name, Farbe]
const BANDS=[["Gold","#c9a24a"],["Rot","#a3242a"],["Weiß","#ece6d8"],["Schwarz","#1f1c1a"],["Grün","#2f6b4f"],["Blau","#26426f"],["Silber","#b9bcc0"],["Braun","#6b4426"]];
const BCOL=Object.fromEntries(BANDS);
// Farbe von Medaillon und Zierkanten der Banderole
const ACCENTS=[["Gold","#c9a24a"],["Silber","#c3c7cc"],["Bronze","#a8743a"],["Weiß","#efe9dc"],["Schwarz","#1f1c1a"],["Rot","#b3302f"],["Blau","#2f4f86"],["Grün","#2f6b4f"]];
const ACOL=Object.fromEntries(ACCENTS);
const SHAPE_BY_FORMAT={Torpedo:"torpedo","Pirámide":"torpedo",Belicoso:"belicoso","Petit Belicoso":"belicoso",Perfecto:"perfecto","Salomón":"perfecto",Diadema:"perfecto","Petit Pirámide":"torpedo",Campana:"belicoso",Figurado:"perfecto"};
// Bekannte Marken: [Name, Herstellungsland]. Leer = in mehreren Ländern gefertigt (z. B. Villiger).
// Ergänzt am 04.12.2026 aus den Länderseiten von cigarworld.de (Marke in mehreren Ländern = leer).
const BRANDS=[["1502","Nicaragua"],["A. Flores","Dominikanische Republik"],["Acid","Nicaragua"],["Adrian Magnus","Dominikanische Republik"],["ADV","Dominikanische Republik"],["Aganorsa Leaf","Nicaragua"],["Aging Room","Dominikanische Republik"],["Agio","Niederlande"],["AJ Fernandez","Nicaragua"],["Aladino","Honduras"],["Alec Bradley","Honduras"],["Alejandro López",""],["Alfambra","Nicaragua"],["Aliados",""],["Alonso Menendez","Brasilien"],["Altes Handwerk","Deutschland"],["Angel","Nicaragua"],["Ann-Eks","Nicaragua"],["Arnold André","Deutschland"],["Artista","Dominikanische Republik"],["Arturo Fuente","Dominikanische Republik"],["Ashton","Dominikanische Republik"],["Astoria de Nicaragua","Nicaragua"],["Asylum",""],["Atabey","Dominikanische Republik"],["Atatürk","Indonesien"],["Aureum","Costa Rica"],["Avo","Dominikanische Republik"],["Baccarat","Honduras"],["Backwoods","USA"],["Balmoral","Dominikanische Republik"],["Baron Ullmann","Dominikanische Republik"],["Barrio Viejo","Honduras"],["Bauza","Dominikanische Republik"],["Belinda","Kuba"],["Bella Mundo","Nicaragua"],["Belmore","Dominikanische Republik"],["Bentley","Nicaragua"],["Berlincigarmen","Nicaragua"],["Black & Mild","USA"],["Black Label Trading","Nicaragua"],["Black Tie","Costa Rica"],["Black Works Studio","Nicaragua"],["Blackbird","Dominikanische Republik"],["Blanco","Dominikanische Republik"],["Bock y Ca.","Dominikanische Republik"],["Bohekio","Dominikanische Republik"],["Bolívar","Kuba"],["Bongani","Mosambik"],["Bossner",""],["Botucal","Nicaragua"],["Brazil Trüllerie","Deutschland"],["Bremer Senatoren","Deutschland"],["Bribón",""],["Brick House","Nicaragua"],["Brun del Ré","Costa Rica"],["Bucanero","Nicaragua"],["Buena Vista","Dominikanische Republik"],["Buenaventura","Nicaragua"],["Bugatti","Dominikanische Republik"],["Byron","Costa Rica"],["Cabañas","Kuba"],["Cain","Nicaragua"],["Caldwell",""],["Camacho","Honduras"],["Canaritos","Kanaren"],["Candlelight","Deutschland"],["Canned Heat","Nicaragua"],["CAO","Nicaragua"],["Caoba","Dominikanische Republik"],["Capadura","Dominikanische Republik"],["Capitol","Nicaragua"],["Carlos & Maria","Dominikanische Republik"],["Carlos André","Dominikanische Republik"],["Casa 1910",""],["Casa Culinaria","Nicaragua"],["Casa de Alegria","Nicaragua"],["Casa de Garcia","Dominikanische Republik"],["Casa de Nicaragua","Nicaragua"],["Casa de Torres","Nicaragua"],["Casa Magna","Nicaragua"],["Casa Turrent","Mexiko"],["Casagranda","Nicaragua"],["Casdagli",""],["Castillo de Reyes","Dominikanische Republik"],["Cavalier Genève","Honduras"],["Centaur Cigars","Dominikanische Republik"],["Charatan","Nicaragua"],["Chateau Diadem","Dominikanische Republik"],["Chieftain's","Costa Rica"],["Chinchalero","Nicaragua"],["Chone","Indonesien"],["Christo","Deutschland"],["Cibao","Dominikanische Republik"],["CLE","Honduras"],["Clubmaster","Deutschland"],["Cohiba","Kuba"],["Colón","Panama"],["Condega","Nicaragua"],["Confidenciaal","Honduras"],["Cornelius & Anthony","Nicaragua"],["Corrida",""],["Costa","Nicaragua"],["Crowned Heads",""],["Cruzero","Panama"],["CSC","Nicaragua"],["Cuaba","Kuba"],["Cuervo y Sobrinos","Nicaragua"],["Cuesta-Rey","Dominikanische Republik"],["Culture",""],["Cumpay","Nicaragua"],["Cusano","Dominikanische Republik"],["Cuvee","Dominikanische Republik"],["Dalay",""],["Daniel Marshall",""],["Dannemann","Brasilien"],["Dapper","Nicaragua"],["Davidoff","Dominikanische Republik"],["DBL","Dominikanische Republik"],["De Leon","Dominikanische Republik"],["De Olifant","Niederlande"],["Despot","Nicaragua"],["Diamond Crown","Dominikanische Republik"],["Dictador","Dominikanische Republik"],["Diesel","Nicaragua"],["Dios del Sol","Honduras"],["Diplomáticos","Kuba"],["Djarum","Indonesien"],["Domaine de Lavalette",""],["Domenico","Dominikanische Republik"],["Dominican Estates","Dominikanische Republik"],["Dominico","Dominikanische Republik"],["Dominus","Costa Rica"],["Don Diego","Dominikanische Republik"],["Don Duarte","Nicaragua"],["Don Fidel","Nicaragua"],["Don José Correa",""],["Don Julio","Dominikanische Republik"],["Don Pepín García","Nicaragua"],["Don Stefano",""],["Don Tomás","Honduras"],["Don Zuarin","Nicaragua"],["Dona Flor","Brasilien"],["Dos Amigos","Nicaragua"],["Dos Jotas","Dominikanische Republik"],["Dos Santos","Kanaren"],["Drew Estate","Nicaragua"],["Dunbarton Tobacco & Trust","Nicaragua"],["Dunhill","Dominikanische Republik"],["Dutch Masters","USA"],["E.P. Carrillo","Dominikanische Republik"],["EGM","Dominikanische Republik"],["Eiroa","Honduras"],["El Batón","Nicaragua"],["El Copey","Dominikanische Republik"],["El Galán","Nicaragua"],["El Gaucho","Indonesien"],["El Rey del Mundo","Kuba"],["El Septimo","Costa Rica"],["El Sitio","Kanaren"],["El Titan de Bronze","USA"],["El Viejo Continente","Nicaragua"],["Eladio Díaz","Dominikanische Republik"],["Epic","Dominikanische Republik"],["Epicure","Ecuador"],["Espinosa","Nicaragua"],["Esteban Carreras","Nicaragua"],["Excalibur","Honduras"],["Ferio Tego","Dominikanische Republik"],["Ferruh Karakasli","Dominikanische Republik"],["Flavoroute","Dominikanische Republik"],["Flor de Copán","Honduras"],["Flor de D'Crossier","Dominikanische Republik"],["Flor de las Antillas","Nicaragua"],["Flor de Selva","Honduras"],["Flor del Sol","Honduras"],["Flor Real","Costa Rica"],["Flores y Rodríguez","Dominikanische Republik"],["Fonseca","Kuba"],["Foundation","Nicaragua"],["Fratello","Nicaragua"],["Freud","Dominikanische Republik"],["Fuente Fuente OpusX","Dominikanische Republik"],["G. De Graaff","Costa Rica"],["G.H.","Honduras"],["Garcia y Vega","USA"],["German Engineered",""],["Gilbert de Montsalvat",""],["Gispert","Kuba"],["God of Fire","Dominikanische Republik"],["Gran Habano","Honduras"],["Gran Ligero","Nicaragua"],["Griffin's","Dominikanische Republik"],["Guantanamera","Kuba"],["Gurkha","Dominikanische Republik"],["Guzmán","Dominikanische Republik"],["H. Upmann","Kuba"],["H.R.","Nicaragua"],["Handelsgold","Deutschland"],["Helvada","Nicaragua"],["Hemmys","Dominikanische Republik"],["Henk","Nicaragua"],["Henri Wintermans","Niederlande"],["Henry Clay","Honduras"],["Herr Lehmann","Deutschland"],["Herrera Estelí","Nicaragua"],["Hiram & Solomon","Dominikanische Republik"],["Horacio",""],["House of Nicaragua","Nicaragua"],["Hoyo de Monterrey","Kuba"],["HVC","Nicaragua"],["Ibis",""],["Il Padrino","Costa Rica"],["Illusione","Nicaragua"],["Inca",""],["Independence","Deutschland"],["Indian Motorcycle","Dominikanische Republik"],["Isthmus","Nicaragua"],["J. Cortès","Belgien"],["J.C. Newman","Nicaragua"],["Jamm","Brasilien"],["Jas Sum Kral","Nicaragua"],["José L. Piedra","Kuba"],["Joya de Nicaragua","Nicaragua"],["Juan Clemente","Dominikanische Republik"],["Juan López","Kuba"],["Juarez","Nicaragua"],["Kafie 1901","Honduras"],["Kaneda","Costa Rica"],["Karen Berger","Nicaragua"],["Kentucky Fire Cured","Nicaragua"],["King Edward","USA"],["Kinix","Honduras"],["Kolumbus","Kanaren"],["Kristoff","Dominikanische Republik"],["L'Atelier","Nicaragua"],["La Aroma de Cuba","Nicaragua"],["La Aroma del Caribe","Nicaragua"],["La Aurora","Dominikanische Republik"],["La Barba","Dominikanische Republik"],["La Buena Cosecha","Nicaragua"],["La Capitana","Nicaragua"],["La Chaveta","Nicaragua"],["La Estrella","Honduras"],["La Familia","Costa Rica"],["La Flor de Cano","Kuba"],["La Flor de la Isabela","Philippinen"],["La Flor de Montenegro","Costa Rica"],["La Flor Dominicana","Dominikanische Republik"],["La Galana","Honduras"],["La Galera","Dominikanische Republik"],["La Gloria Cubana","Kuba"],["La Libertad","Nicaragua"],["La Magdalena","Dominikanische Republik"],["La Palina","Honduras"],["La Rosa de Sandiego","Nicaragua"],["La Sirena","Nicaragua"],["Lampert",""],["Laura Chavin","Dominikanische Republik"],["Le Cigar","Brasilien"],["Legado","Nicaragua"],["Leite & Alves","Brasilien"],["León Jimenes","Dominikanische Republik"],["Leonel",""],["Les Privatiers",""],["Licenciados","Dominikanische Republik"],["Liga Privada","Nicaragua"],["Loáisiga","Nicaragua"],["Los Amigos","Dominikanische Republik"],["Los Statos de Luxe","Kuba"],["Luciano","Nicaragua"],["Lunatic","Nicaragua"],["Macanudo","Dominikanische Republik"],["Macarena","Mexiko"],["Malekö","Costa Rica"],["Man O' War","Nicaragua"],["Manuel Alonso","Nicaragua"],["Mara","Nicaragua"],["Maradona","Nicaragua"],["Marca Fina",""],["Maria Mancini","Honduras"],["Mata Hari","Indonesien"],["Matilde","Dominikanische Republik"],["May's","Nicaragua"],["Meerapfel",""],["Mehari's","Niederlande"],["Meine",""],["Metropolitan","Dominikanische Republik"],["Mi Querida","Nicaragua"],["Mombacho","Nicaragua"],["Monte Pascoal","Brasilien"],["Montecristo","Kuba"],["Montes",""],["Montesino","Dominikanische Republik"],["Montosa","Dominikanische Republik"],["Mustique","Dominikanische Republik"],["My Father","Nicaragua"],["New World","Nicaragua"],["Nicarao","Nicaragua"],["Nicaroma","Nicaragua"],["Nish Patel","Nicaragua"],["Nordlicht","Nicaragua"],["Notorious","Dominikanische Republik"],["Nub","Nicaragua"],["Oliva","Nicaragua"],["Olman","Costa Rica"],["Omar Rodríguez","Nicaragua"],["Oscar Valladares","Honduras"],["Padilla","Nicaragua"],["Padrón","Nicaragua"],["Palmar Arriba","Dominikanische Republik"],["Paradiso","Nicaragua"],["Parcero","Dominikanische Republik"],["Partagás","Kuba"],["Partageno","Deutschland"],["Patoro","Dominikanische Republik"],["PDR","Dominikanische Republik"],["Peñamil","Kanaren"],["Perdomo","Nicaragua"],["Perla de Calvano","Nicaragua"],["Perla del Mar","Nicaragua"],["Personales","Dominikanische Republik"],["Pichardo","Nicaragua"],["Pinar del Rio","Dominikanische Republik"],["Placeres","Honduras"],["Plasencia","Nicaragua"],["Platinum Nova","Dominikanische Republik"],["Por Larrañaga","Kuba"],["Principle Cigars","Dominikanische Republik"],["Privada Cigar Club","Nicaragua"],["Prominent","Indonesien"],["Psyko","Dominikanische Republik"],["Punch","Kuba"],["Puros Indios","Honduras"],["Quai d'Orsay","Kuba"],["Quesada","Dominikanische Republik"],["Quintero","Kuba"],["Quisqueya","Dominikanische Republik"],["Quorum","Nicaragua"],["R.A. Villamil","Dominikanische Republik"],["Rafael González","Kuba"],["Raices","Honduras"],["Ramón Allones","Kuba"],["Rancho Luna","Honduras"],["Rebellion","Honduras"],["Regalia Fina","Brasilien"],["Regius","Nicaragua"],["Reposado","Nicaragua"],["Reserva del Presidente","Nicaragua"],["Ritmeester","Niederlande"],["Rocky Patel","Honduras"],["Rodrigo de Jerez",""],["Rojas","Nicaragua"],["Roma Craft","Nicaragua"],["Romeo y Julieta","Kuba"],["Room 101",""],["Rosa Nicaragua","Nicaragua"],["Rough Rider","Dominikanische Republik"],["Saga","Dominikanische Republik"],["Saint Luis Rey","Kuba"],["Samaná","Dominikanische Republik"],["San Cristóbal de la Habana","Kuba"],["San Lotano","Nicaragua"],["San Pedro de Macorís","Dominikanische Republik"],["Sancho Panza","Kuba"],["Santa Clara","Mexiko"],["Santa Damiana","Dominikanische Republik"],["Schumacher","Nicaragua"],["Segovias de Estelí","Nicaragua"],["Siboney","Kuba"],["Silencio",""],["Simón Beltré","Dominikanische Republik"],["Skelton","Nicaragua"],["Skull 77","Costa Rica"],["Smoking Jacket","Dominikanische Republik"],["Southern Draw","Nicaragua"],["Spartanos","Nicaragua"],["Sprachlos","Deutschland"],["Stauffenberg","Honduras"],["Suerdieck","Brasilien"],["Swisher Sweets","USA"],["SYN","Dominikanische Republik"],["T. Sonthi","Nicaragua"],["Tabacalera","Philippinen"],["Tabak Especial","Dominikanische Republik"],["Tabaquería de Filipinas","Philippinen"],["Tambor Essence","Nicaragua"],["Tarusata","Indonesien"],["Tatascan","Honduras"],["Tatuaje","Nicaragua"],["Te-Amo","Mexiko"],["Teatro del Mundo","Nicaragua"],["The Bouncer","Nicaragua"],["The Traveler","Nicaragua"],["Timeless",""],["Toraño","Nicaragua"],["Tortuga","Honduras"],["Toscano","Italien"],["Total Flame","Dominikanische Republik"],["Trinidad","Kuba"],["Troya","Kuba"],["Umnum","Nicaragua"],["Undercrown","Nicaragua"],["Urtyp","Dominikanische Republik"],["Valentino Siesto","Dominikanische Republik"],["Vedado","Nicaragua"],["Vegafina","Dominikanische Republik"],["Vegas de Santiago","Costa Rica"],["Vegas Robaina","Kuba"],["Vegueros","Kuba"],["Viaje","Nicaragua"],["Victor Calvo","Nicaragua"],["Villa Vieja","Nicaragua"],["Villa Zamorano","Honduras"],["Villiger",""],["Warped","Nicaragua"],["West Tampa",""],["White Owl","USA"],["Willem II","Niederlande"],["Woermann Cigars",""],["Wolfertz","Honduras"],["Xhaxhi Bobi","Dominikanische Republik"],["Zino","Dominikanische Republik"]];

const S={humView:"stock",friendSmokes:[],feed:[],recs:[],cigars:[],smokes:[],tab:"humidor",q:"",sort:"brand",filter:{},loaded:false,err:null,user:null,photoUrls:{}};
let sb=null,editC=null,editS=null,photoFile=null,photoRemoved=false;

const $=id=>document.getElementById(id);
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const num=v=>{const n=parseFloat(v);return isFinite(n)?n:null};
const today=()=>{const d=new Date();return new Date(d.getTime()-d.getTimezoneOffset()*6e4).toISOString().slice(0,10)};
const fmtD=d=>{if(!d)return"Datum unbekannt";const [y,m,t]=d.split("-");return t+"."+m+"."+y};
const eur=n=>n.toLocaleString("de-DE",{style:"currency",currency:"EUR"});
// Sterne-Anzeige mit halben Sternen (z. B. 3,5)
const fmtR=r=>String(Math.round(r*2)/2).replace(".",",");
const stars=r=>r?`<span class="starbar" style="--p:${(Math.round(r*2)/2/5*100).toFixed(0)}%" role="img" aria-label="${fmtR(r)} von 5 Sternen">★★★★★</span>`:"";

/* Geschmacks-Rad: Aromen mit Stärke 0–5 */
const FLAVORS=[["erdig","Erdig"],["holz","Holz/Zeder"],["leder","Leder"],["wuerzig","Pfeffer/Würze"],["kakao","Kakao"],["kaffee","Kaffee"],["nussig","Nussig"],["suess","Süß/Honig"],["cremig","Cremig"],["fruchtig","Fruchtig"]];
function radarSVG(vals,opt){
  opt=opt||{};const R=88,N=FLAVORS.length,L=opt.labels!==false;
  const pt=(i,r)=>{const a=-Math.PI/2+i*2*Math.PI/N;return[Math.cos(a)*r,Math.sin(a)*r]};
  const f=n=>n.toFixed(1);
  let s=`<svg class="radar ${opt.cls||""}" viewBox="${L?"-178 -120 356 240":"-96 -96 192 192"}" role="img" aria-label="Geschmacksprofil">`;
  for(let k=1;k<=5;k++)s+=`<polygon class="rg" points="${FLAVORS.map((_,i)=>pt(i,R*k/5).map(f).join(",")).join(" ")}"/>`;
  FLAVORS.forEach((_,i)=>{const [x,y]=pt(i,R);s+=`<line class="ra" x1="0" y1="0" x2="${f(x)}" y2="${f(y)}"/>`});
  const has=FLAVORS.some(([k])=>vals[k]>0);
  if(has){
    s+=`<polygon class="rv" points="${FLAVORS.map(([k],i)=>pt(i,R*(vals[k]||0)/5).map(f).join(",")).join(" ")}"/>`;
    FLAVORS.forEach(([k],i)=>{if(vals[k]>0){const [x,y]=pt(i,R*vals[k]/5);s+=`<circle class="rp" cx="${f(x)}" cy="${f(y)}" r="3.5"/>`}});
  }
  const v2=opt.vals2;
  if(v2&&FLAVORS.some(([k])=>v2[k]>0)){s+=`<polygon class="rv2" points="${FLAVORS.map(([k],i)=>pt(i,R*(v2[k]||0)/5).map(f).join(",")).join(" ")}"/>`;FLAVORS.forEach(([k],i)=>{if(v2[k]>0){const [x,y]=pt(i,R*v2[k]/5);s+=`<circle class="rp2" cx="${f(x)}" cy="${f(y)}" r="3"/>`}})}
  if(L)FLAVORS.forEach(([k,lab],i)=>{const [x,y]=pt(i,R+14);const anc=Math.abs(x)<8?"middle":x>0?"start":"end";s+=`<text class="rl ${vals[k]>0||(v2&&v2[k]>0)?"on":""}" x="${f(x)}" y="${f(y+4)}" text-anchor="${anc}">${esc(lab)}</text>`});
  return s+`</svg>`;
}

try{const p=JSON.parse(localStorage.getItem("hum-ui")||"{}");Object.assign(S,{boxView:!!p.boxView,tab:p.tab||"humidor",sort:p.sort||"brand",filter:p.filter||{},logSort:p.logSort||"new",logFilter:p.logFilter||{}})}catch(e){}
const saveUi=()=>{try{localStorage.setItem("hum-ui",JSON.stringify({boxView:S.boxView,tab:S.tab,sort:S.sort,filter:S.filter,logSort:S.logSort,logFilter:S.logFilter}))}catch(e){}};

/* ---------- Online-Speicher ---------- */
const DB={
  async loadAll(){
    // nur eigene Zeilen (Freunde dürfen fremde Zigarren lesen, die sollen hier nicht auftauchen)
    const me=S.user.id;
    const [c,s]=await Promise.all([sb.from("cigars").select("id,data").eq("user_id",me),sb.from("smokes").select("id,data").eq("user_id",me)]);
    if(c.error)throw c.error;if(s.error)throw s.error;
    S.cigars=c.data.map(r=>({...r.data,id:r.id}));
    S.smokes=s.data.map(r=>({...r.data,id:r.id}));
    S.loaded=true;
  },
  async save(table,id,data){
    const clean={...data};delete clean.id;
    const res=id
      ?await sb.from(table).update({data:clean,updated_at:new Date().toISOString()}).eq("id",id)
      :await sb.from(table).insert({data:clean});
    if(res.error)throw res.error;
  },
  async remove(table,id){const res=await sb.from(table).delete().eq("id",id);if(res.error)throw res.error}
};

/* ---------- Fotos (privater Speicher "photos", Ordner = Nutzer-ID) ---------- */
const PHOTO_MAX=1200,PHOTO_QUALITY=.82;
function shrinkImage(file){
  return new Promise((res,rej)=>{
    const img=new Image(),url=URL.createObjectURL(file);
    img.onload=()=>{
      const k=Math.min(1,PHOTO_MAX/Math.max(img.naturalWidth,img.naturalHeight));
      const c=document.createElement("canvas");c.width=Math.round(img.naturalWidth*k);c.height=Math.round(img.naturalHeight*k);
      c.getContext("2d").drawImage(img,0,0,c.width,c.height);URL.revokeObjectURL(url);
      c.toBlob(b=>b?res(b):rej(new Error("Bild konnte nicht verarbeitet werden")),"image/jpeg",PHOTO_QUALITY);
    };
    img.onerror=()=>{URL.revokeObjectURL(url);rej(new Error("Dieses Bildformat wird nicht unterstützt"))};
    img.src=url;
  });
}
const Photos={
  async upload(file){
    const blob=await shrinkImage(file);
    const path=`${S.user.id}/${Date.now()}-${Math.random().toString(36).slice(2,8)}.jpg`;
    const {error}=await sb.storage.from("photos").upload(path,blob,{contentType:"image/jpeg",upsert:false});
    if(error)throw error;
    return path;
  },
  async remove(path){if(path){const {error}=await sb.storage.from("photos").remove([path]);if(error)console.warn(error)}},
  async loadUrls(){
    const need=[...new Set(S.cigars.map(c=>c.photo).filter(p=>p&&!S.photoUrls[p]))];
    if(!need.length)return;
    const {data,error}=await sb.storage.from("photos").createSignedUrls(need,60*60*24);
    if(error){console.warn(error);return}
    data.forEach(d=>{if(d.signedUrl)S.photoUrls[d.path]=d.signedUrl});
  }
};
async function refresh(){
  if(!S.user)return;
  try{await DB.loadAll();await Photos.loadUrls();if(S.err&&S.err.startsWith("Keine Verbindung"))S.err=null}
  catch(e){S.err="Keine Verbindung zum Online-Speicher. Prüfe dein Internet, die App versucht es weiter."}
  await Friends.load();
  render();
}

/* ---------- Freunde ----------
   Tabellen "profiles" (Name, Usertag, Bild – für alle Angemeldeten lesbar) und "friendships"
   (requester -> addressee, status pending/accepted). Freunde dürfen den Bestand des anderen lesen. */
Object.assign(S,{friends:[],reqIn:[],reqOut:[],friendsReady:false,friendsMissing:false,friendView:null,friendCigars:[],friendMsg:""});
const Friends={
  async load(){
    try{
      const me=S.user.id;
      const {data:fs,error}=await sb.from("friendships").select("id,requester,addressee,status,created_at");
      if(error)throw error;
      const ids=[...new Set(fs.map(f=>f.requester===me?f.addressee:f.requester))];
      let profs=[];
      if(ids.length){const r=await sb.from("profiles").select("user_id,name,tag,avatar").in("user_id",ids);if(r.error)throw r.error;profs=r.data}
      const P=new Map(profs.map(p=>[p.user_id,p]));
      const other=f=>{const id=f.requester===me?f.addressee:f.requester;return{fid:f.id,id,...(P.get(id)||{name:"Unbekannt",tag:""})}};
      S.friends=fs.filter(f=>f.status==="accepted").map(other).sort((a,b)=>(a.name||a.tag||"").localeCompare(b.name||b.tag||"","de"));
      S.reqIn=fs.filter(f=>f.status==="pending"&&f.addressee===me).map(other);
      S.reqOut=fs.filter(f=>f.status==="pending"&&f.requester===me).map(other);
      const av=S.friends.map(f=>f.avatar).filter(p=>p&&!S.photoUrls[p]);
      if(av.length){const {data}=await sb.storage.from("photos").createSignedUrls(av,60*60*24);(data||[]).forEach(d=>{if(d.signedUrl)S.photoUrls[d.path]=d.signedUrl})}
      // Feed: letzte Rauchnotizen der Freunde (braucht freunde-feed.sql)
      const fids=S.friends.map(f=>f.id);S.feed=[];S.recs=[];S.friendSmokes=[];
      if(fids.length){const r=await sb.from("smokes").select("id,user_id,data").in("user_id",fids);if(!r.error){S.friendSmokes=r.data.map(x=>({...x.data,id:x.id,uid:x.user_id})).sort(byDate);S.feed=S.friendSmokes.slice(0,20)}}
      const rr=await sb.from("recommendations").select("id,from_user,to_user,data,created_at");
      if(!rr.error)S.recs=rr.data.filter(x=>x.to_user===me).sort((a,b)=>(b.created_at||"").localeCompare(a.created_at||""));
      S.friendsReady=true;S.friendsMissing=false;
    }catch(e){
      // Tabellen noch nicht eingerichtet (freunde.sql) oder offline
      S.friendsMissing=/relation|does not exist|schema cache|not find/i.test((e&&e.message)||"")||(e&&(e.code==="42P01"||e.code==="PGRST205"));
      S.friendsReady=true;
    }
  },
  async add(tagRaw){
    const tag=cleanTag(tagRaw);
    if(!tag)return"Bitte einen Usertag eingeben.";
    const {data,error}=await sb.from("profiles").select("user_id,name,tag").eq("tag",tag).maybeSingle();
    if(error)return"Suche hat nicht geklappt ("+error.message+").";
    if(!data)return`Niemand mit @${tag} gefunden.`;
    if(data.user_id===S.user.id)return"Das bist du selbst 🙂";
    const known=[...S.friends,...S.reqIn,...S.reqOut].find(f=>f.id===data.user_id);
    if(known)return S.friends.includes(known)?`@${tag} ist schon dein Freund.`:`Mit @${tag} gibt es schon eine offene Anfrage.`;
    const r=await sb.from("friendships").insert({requester:S.user.id,addressee:data.user_id});
    if(r.error)return"Anfrage hat nicht geklappt ("+r.error.message+").";
    await Friends.load();
    return`Anfrage an ${data.name||"@"+tag} gesendet.`;
  },
  async accept(fid){const r=await sb.from("friendships").update({status:"accepted"}).eq("id",fid);if(r.error)throw r.error;await Friends.load()},
  async remove(fid){const r=await sb.from("friendships").delete().eq("id",fid);if(r.error)throw r.error;await Friends.load()},
  async openFriend(id){
    S.friendView=id;S.friendSub="stock";S.friendCigars=null;S.friendAll=[];render();
    const {data,error}=await sb.from("cigars").select("id,data").eq("user_id",id);
    S.friendAll=error?[]:data.map(r=>({...r.data,id:r.id,uid:id}));S.friendCigars=S.friendAll.filter(c=>(c.qty||0)>0||c.wish);
    const need=[...new Set(S.friendCigars.map(c=>c.photo).filter(p=>p&&!S.photoUrls[p]))];
    if(need.length){const {data:u}=await sb.storage.from("photos").createSignedUrls(need,60*60*24);(u||[]).forEach(d=>{if(d.signedUrl)S.photoUrls[d.path]=d.signedUrl})}
    render();
  }
};
async function syncProfile(){
  // eigenes öffentliches Profil (für die Freundesuche) aus dem Konto übernehmen
  const p=profile();if(!S.user)return null;
  const {error}=await sb.from("profiles").upsert({user_id:S.user.id,name:p.name||null,tag:p.tag||null,avatar:p.avatar||null,updated_at:new Date().toISOString()});
  return error;
}
function personHTML(f,extra){
  const u=f.avatar&&S.photoUrls[f.avatar];
  return`<div class="person"><div class="pav">${u?`<img src="${esc(u)}" alt="">`:esc(initials(f.name||f.tag)||"?")}</div><div class="pname"><b>${esc(f.name||"@"+f.tag)}</b>${f.tag?`<small>@${esc(f.tag)}</small>`:""}</div>${extra||""}</div>`;
}
function recsHTML(){
  if(!S.recs.length)return"";
  return`<h3 class="sect">Empfehlungen für dich</h3><ul class="plist">`+S.recs.map(r=>{const d=r.data||{};const f=S.friends.find(x=>x.id===r.from_user)||{name:d.from||"Freund"};const name=(d.brand||"")+(d.line?" "+d.line:"");
    return`<li class="rec"><div class="person"><div class="pav">${esc(initials(f.name||f.tag)||"?")}</div><div class="pname"><b title="${esc(name)}">${esc(name)}</b><small>von ${esc(f.name||"@"+f.tag)}${d.rating?" · "+fmt1(d.rating)+" ★":""}</small>${d.message?`<p class="recmsg">„${esc(d.message)}“</p>`:""}</div><div class="pbtns"><button class="btn sm pri" data-fr="wish" data-id="${esc(r.id)}">Auf Wunschliste</button><button class="btn sm" data-fr="recdel" data-id="${esc(r.id)}">Entfernen</button></div></div></li>`}).join("")+`</ul>`;
}
function feedHTML(){
  if(!S.feed.length)return"";
  return`<h3 class="sect">Neu bei Freunden</h3><ul class="plist feed">`+S.feed.map(s=>{const f=S.friends.find(x=>x.id===s.uid)||{name:"Freund"};const name=(s.brand||"")+(s.line?" "+s.line:"");const u=f.avatar&&S.photoUrls[f.avatar];
    return`<li class="friend" data-fr="fsmoke" data-id="${esc(s.id)}" tabindex="0"><div class="person"><div class="pav">${u?`<img src="${esc(u)}" alt="">`:esc(initials(f.name||f.tag)||"?")}</div><div class="pname"><b title="${esc(name)}">${esc(name)}</b><small>${esc(f.name||"@"+f.tag)} · ${esc(fmtD(s.date))}</small></div><div class="frate">${s.rating?stars(s.rating)+` <small>${fmt1(s.rating)}</small>`:""}</div></div></li>`}).join("")+`</ul>`;
}
function renderFriends(){
  if(S.friendView){
    const f=S.friends.find(x=>x.id===S.friendView)||{name:"Freund"};
    const all=S.friendCigars,byN=(a,b)=>((a.brand||"")+(a.line||"")).localeCompare((b.brand||"")+(b.line||""),"de");
    const withR=c=>({...c,_r:fRatingOf(c.id)});
    const stockL=(all||[]).filter(c=>!c.wish&&(c.qty||0)>0).sort(byN).map(withR),wishL=(all||[]).filter(c=>c.wish).sort(byN).map(withR);
    const logL=(S.friendSmokes||[]).filter(x=>x.uid===S.friendView);
    const stock=stockL.reduce((a,c)=>a+(c.qty||0),0),sub=S.friendSub||"stock",who=esc(f.name||"deinem Freund");
    const seg=`<div class="seg subseg" role="group" aria-label="Ansicht"><button class="segb ${sub==="stock"?"on":""}" data-fr="fsub" data-id="stock">Humidor</button><button class="segb ${sub==="wish"?"on":""}" data-fr="fsub" data-id="wish">Wunschliste${wishL.length?` <small>${wishL.length}</small>`:""}</button><button class="segb ${sub==="log"?"on":""}" data-fr="fsub" data-id="log">Tagebuch${logL.length?` <small>${logL.length}</small>`:""}</button></div>`;
    let body;
    if(all===null)body=`<div class="empty">Lade …</div>`;
    else if(sub==="wish")body=wishL.length?cardsHTML(wishL,true,true):`<div class="empty">Die Wunschliste von ${who} ist leer.</div>`;
    else if(sub==="log")body=logL.length?smokeCardsHTML(logL,true):`<div class="empty">${who} hat noch keine Rauchnotizen.</div>`;
    else body=stockL.length?cardsHTML(stockL,true):`<div class="empty">Der Humidor von ${who} ist noch leer.</div>`;
    return`<div class="fv-head"><button class="btn sm" data-fr="back">← Zurück</button>${personHTML(f,`<div class="pcount"><b>${stock}</b><small>im Humidor</small></div>`)}</div>${seg}${body}`;
  }
  if(S.friendsMissing)return`<div class="empty"><h2>Freunde sind noch nicht eingerichtet</h2><p>Dafür muss einmal die Datei <b>supabase/freunde.sql</b> in Supabase ausgeführt werden.</p></div>`;
  const p=profile();
  const myTag=p.tag?`Dein Usertag: <b>@${esc(p.tag)}</b>`:`<a href="#" data-fr="profile">Usertag festlegen</a>`;
  const reqIn=S.reqIn.map(f=>`<li>${personHTML(f,`<div class="pbtns"><button class="btn sm pri" data-fr="accept" data-id="${esc(f.fid)}">Annehmen</button><button class="btn sm" data-fr="decline" data-id="${esc(f.fid)}">Ablehnen</button></div>`)}</li>`).join("");
  const reqOut=S.reqOut.map(f=>`<li>${personHTML(f,`<div class="pbtns"><span class="muted small">wartet</span><button class="btn sm" data-fr="decline" data-id="${esc(f.fid)}">Zurückziehen</button></div>`)}</li>`).join("");
  const friends=S.friends.map(f=>`<li class="friend" data-fr="open" data-id="${esc(f.id)}" tabindex="0">${personHTML(f,`<div class="pbtns"><button class="btn sm" data-fr="open" data-id="${esc(f.id)}">Humidor ansehen</button></div>`)}</li>`).join("");
  return`<section class="card addfriend"><h3>Freund hinzufügen</h3>
      <form class="addrow" id="fAddFriend"><div class="tagfield"><span>@</span><input id="friendTag" placeholder="usertag" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Usertag des Freundes"></div><button class="btn pri">Anfrage senden</button></form>
      <p class="note" id="friendMsg">${esc(S.friendMsg||"")}</p><p class="note">${myTag}</p></section>
    ${reqIn?`<h3 class="sect">Anfragen an dich</h3><ul class="plist">${reqIn}</ul>`:""}
    ${recsHTML()}${feedHTML()}
    <h3 class="sect">Deine Freunde${S.friends.length?` <small class="muted">(${S.friends.length})</small>`:""}</h3>
    ${friends?`<ul class="plist">${friends}</ul>`:`<div class="empty"><p class="muted">Noch keine Freunde. Gib oben den Usertag eines Freundes ein und schick eine Anfrage.</p></div>`}
    ${reqOut?`<h3 class="sect">Gesendete Anfragen</h3><ul class="plist">${reqOut}</ul>`:""}`;
}
function fail(e){console.error(e);S.err="Speichern hat nicht geklappt"+(e&&e.message?" ("+e.message+")":"")+". Bitte noch einmal versuchen.";render()}

/* ---------- Darstellung ---------- */
/* Zigarren-Zeichnung als SVG: echte Proportionen (Länge in mm, Ringmaß -> Durchmesser),
   Form (gerade, Torpedo, Belicoso, Perfecto), Deckblatt- und Banderolenfarbe. Kopf rechts, Fuß links. */
function mix(a,b,t){const p=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));const A=p(a),B=p(b);return"#"+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,"0")).join("")}
let svgN=0;
/* Deckblatt-Struktur wie bei echten Zigarren, je Zigarre zufällig (aber stabil):
   - feine Blattmaserung (Rauschen, längs gestreckt)
   - Wickelnaht: das Deckblatt ist spiralförmig gewickelt, die Naht läuft schräg über den Körper
   - Blattadern: wenige feine, leicht hellere Linien, schräg, mit kleinen Verzweigungen
   - Farbflecken: weiche, leicht hellere/dunklere Stellen (Mottling)
   Alles sehr zurückhaltend, damit die Unterschiede nur dezent sichtbar sind. */
function hashStr(t){let h=2166136261;for(let i=0;i<t.length;i++)h=Math.imul(h^t.charCodeAt(i),16777619);return h>>>0}
function rng(seed){let t=seed>>>0;return()=>{t+=0x6D2B79F5;let r=Math.imul(t^t>>>15,1|t);r^=r+Math.imul(r^r>>>7,61|r);return((r^r>>>14)>>>0)/4294967296}}
function leafTexture(id,L,D,col,seed){
  const r=rng(seed),f=n=>n.toFixed(2),light=mix(col,"#ffffff",.42),dark=mix(col,"#000000",.5);
  const fx=(.06+r()*.04).toFixed(3),fy=(.3+r()*.2).toFixed(3);
  let defs=`<filter id="${id}g" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency="${fx} ${fy}" numOctaves="2" seed="${seed%997}"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 -.4"/></filter>`;
  defs+=`<filter id="${id}m" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="${f(D*.22)}"/></filter>`;
  let body=`<rect x="0" y="0" width="${f(L)}" height="${f(D)}" filter="url(#${id}g)" opacity=".15"/>`;
  // Farbflecken
  const nm=3+Math.floor(r()*4);
  for(let i=0;i<nm;i++){const cx=L*(.05+r()*.9),cy=D*(.2+r()*.6),rx=L*(.04+r()*.09),ry=D*(.25+r()*.35);body+=`<ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(rx)}" ry="${f(ry)}" fill="${r()<.5?light:dark}" opacity="${(.04+r()*.05).toFixed(2)}" filter="url(#${id}m)"/>`}
  // Wickelnaht (schräg, 1–2 Stück)
  const slope=D*(1.1+r()*.9),ns=1+Math.floor(r()*2);
  for(let i=0;i<ns;i++){const x=L*(.15+r()*.55);body+=`<path d="M${f(x+slope)} 0 C${f(x+slope*.6)} ${f(D*.35)} ${f(x+slope*.35)} ${f(D*.7)} ${f(x)} ${f(D)}" fill="none" stroke="${dark}" stroke-opacity="${(.1+r()*.07).toFixed(2)}" stroke-width="${(.22+r()*.12).toFixed(2)}"/>`}
  // Blattadern
  const nv=2+Math.floor(r()*4);
  for(let i=0;i<nv;i++){
    const x0=L*(.03+r()*.9),y0=r()<.5?-.5:D+.5,dir=y0<0?1:-1,len=D*(.6+r()*.9),ang=(r()-.5)*1.1+(r()<.5?.55:-.55);
    const x1=x0+Math.sin(ang)*len,y1=y0+dir*Math.cos(ang)*len*.9,cx=(x0+x1)/2+(r()-.5)*D*.6,cy=(y0+y1)/2;
    const op=(.08+r()*.1).toFixed(2),sw=(.18+r()*.22).toFixed(2);
    body+=`<path d="M${f(x0)} ${f(y0)} Q${f(cx)} ${f(cy)} ${f(x1)} ${f(y1)}" fill="none" stroke="${light}" stroke-opacity="${op}" stroke-width="${sw}" stroke-linecap="round"/>`;
    if(r()<.6){const t=.3+r()*.4,bx=x0+(x1-x0)*t,by=y0+(y1-y0)*t,bl=len*(.2+r()*.25),ba=ang+(r()<.5?.7:-.7);body+=`<path d="M${f(bx)} ${f(by)} l${f(Math.sin(ba)*bl)} ${f(dir*Math.cos(ba)*bl)}" fill="none" stroke="${light}" stroke-opacity="${(op*.7).toFixed(2)}" stroke-width="${(sw*.7).toFixed(2)}" stroke-linecap="round"/>`}
  }
  return{defs,body};
}
// Banderole mit Zierlinien und Medaillon
// zweite, schmalere Banderole am Fuß (ohne Medaillon)
/* Lage und Dicke der Banderolen; Position in % der Länge (0 = Fuß, 100 = Kopf), Dicke in % der Standarddicke, leer = Standard */
function bandGeom(c){
  const L=c.length||140,D=(c.ring||46)*.397,shape=c.shape||SHAPE_BY_FORMAT[c.format]||"parejo";
  const ok=x=>x!==""&&x!=null&&isFinite(x),cl=(x,w)=>Math.max(1,Math.min(L-w-1,x)),wf=v=>ok(v)?Math.max(.3,Math.min(3,v/100)):1;
  const base=Math.min(14,Math.max(8,D*.7));
  const bw=base*wf(c.bandW),w2=base*.75*wf(c.band2W),w3=base*.6*wf(c.band3W);
  const m1=L-Math.min(L*.28,D*(shape==="parejo"?2.1:3.1)),m2=Math.max(3,L*.07)+base*.375,m3=Math.max(base,m1-base*.8-D*.18);
  const c1=ok(c.bandPos)?L*c.bandPos/100:m1,c2=ok(c.band2Pos)?L*c.band2Pos/100:m2,c3=ok(c.band3Pos)?L*c.band3Pos/100:m3;
  return{bw,bx:cl(c1-bw/2,bw),w2,x2:cl(c2-w2/2,w2),w3,x3:cl(c3-w3/2,w3),bandPos:m1/L*100,band2Pos:m2/L*100,band3Pos:m3/L*100};
}
/* Schriftzug auf der Banderole (läuft wie bei echten Banderolen um die Zigarre, daher hochkant) */
function bandLabel(cx,D,bw,band,acc,text,flip){
  text=String(text||"").trim().toUpperCase();if(!text)return"";
  const same=band.toLowerCase()===acc.toLowerCase(),base=same?mix(acc,"#000000",.22):acc;
  const fs=bw*.4,tl=Math.min(D*.84,text.length*fs*.7),f=n=>n.toFixed(2);
  return`<text transform="translate(${f(cx)} ${f(D/2)}) rotate(${flip?90:-90})" text-anchor="middle" dominant-baseline="central" font-family="Georgia,'Times New Roman',serif" font-weight="700" font-size="${f(fs)}" textLength="${f(tl)}" lengthAdjust="spacingAndGlyphs" fill="${mix(base,"#ffffff",.35)}" stroke="${mix(base,"#000000",.5)}" stroke-width="${f(fs*.05)}" paint-order="stroke">${esc(text)}</text>`;
}
/* Eine Banderole an Stelle x mit Breite w; plain = einfarbig, medal = mit Medaillon (nur Hauptbanderole) */
function bandAt(x,w,D,band,acc,id,plain,text,medal,flip){
  const f=n=>n.toFixed(2);
  return`<defs><linearGradient id="${id}bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${mix(band,"#ffffff",.3)}"/><stop offset=".45" stop-color="${band}"/><stop offset="1" stop-color="${mix(band,"#000000",.4)}"/></linearGradient></defs><rect x="${f(x)}" y="0" width="${f(w)}" height="${f(D)}" fill="url(#${id}bg)"/><rect x="${f(x)}" y="0" width="${f(w)}" height="${f(D*.1)}" fill="#000" opacity=".18"/><rect x="${f(x)}" y="${f(D*.9)}" width="${f(w)}" height="${f(D*.1)}" fill="#000" opacity=".18"/>`+(plain?bandLabel(x+w/2,D,w,band,acc,text,flip):bandDeco(x,w,D,band,id+"d",acc,!medal,text,flip));
}
function bandDeco(bx,bw,D,band,id,acc,plain,text,flip){
  // Banderole: Goldkanten links/rechts, feine Zierlinie, Goldmedaillon mit farbigem Kern, leichter Glanz
  const f=n=>n.toFixed(2);
  acc=acc||"#c9a24a";
  const same=band.toLowerCase()===acc.toLowerCase();
  const base=same?mix(acc,"#000000",.22):acc;
  const g1=mix(base,"#ffffff",.55),g2=base,g3=mix(base,"#000000",.45);
  const ew=Math.max(.6,bw*.09),cx=bx+bw/2,cy=D/2;
  return`<defs><linearGradient id="${id}gd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${g1}"/><stop offset=".45" stop-color="${g2}"/><stop offset="1" stop-color="${g3}"/></linearGradient>
<radialGradient id="${id}md" cx=".4" cy=".35" r=".75"><stop offset="0" stop-color="${g1}"/><stop offset=".6" stop-color="${g2}"/><stop offset="1" stop-color="${g3}"/></radialGradient></defs>
<rect x="${f(bx)}" y="0" width="${f(ew)}" height="${f(D)}" fill="url(#${id}gd)"/><rect x="${f(bx+bw-ew)}" y="0" width="${f(ew)}" height="${f(D)}" fill="url(#${id}gd)"/>
<rect x="${f(bx+ew*1.8)}" y="0" width="${f(Math.max(.18,bw*.025))}" height="${f(D)}" fill="url(#${id}gd)" opacity=".75"/><rect x="${f(bx+bw-ew*1.8-Math.max(.18,bw*.025))}" y="0" width="${f(Math.max(.18,bw*.025))}" height="${f(D)}" fill="url(#${id}gd)" opacity=".75"/>
<ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(bw*.27)}" ry="${f(D*.25)}" fill="url(#${id}md)"/>
<ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(bw*.19)}" ry="${f(D*.175)}" fill="${same?mix(band,"#000000",.25):band}"/>
<ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(bw*.12)}" ry="${f(D*.11)}" fill="none" stroke="${g1}" stroke-width="${f(Math.max(.15,D*.012))}" opacity=".85"/>
<rect x="${f(bx)}" y="${f(D*.14)}" width="${f(bw)}" height="${f(D*.13)}" fill="#ffffff" opacity=".13"/>`.replace(plain||String(text||"").trim()?/<ellipse[\s\S]*?\/>/g:/$^/,"")+bandLabel(cx,D,bw,band,acc,text,flip);
}
function cigarPath(shape,L,D){
  const f=n=>n.toFixed(2);
  if(shape==="torpedo"||shape==="belicoso"||shape==="perfecto"){
    const t=shape==="belicoso"?L-D*1.3:L-Math.min(L*.2,D*2.2);   // Beginn der Spitze
    const k=shape==="belicoso"?.5:.65;
    const head=`H${f(t)} C${f(t+(L-t)*k)} 0 ${f(L)} ${f(D*.32)} ${f(L)} ${f(D/2)} C${f(L)} ${f(D*.68)} ${f(t+(L-t)*k)} ${f(D)} ${f(t)} ${f(D)}`;
    if(shape==="perfecto"){
      const a=L*.22;
      return`M0 ${f(D*.3)} C${f(a*.35)} ${f(D*.02)} ${f(a*.7)} 0 ${f(a)} 0 ${head} H${f(a)} C${f(a*.7)} ${f(D)} ${f(a*.35)} ${f(D*.98)} 0 ${f(D*.7)} Z`;
    }
    return`M0 0 ${head} H0 Z`;
  }
  const r=D*.6;
  return`M0 0 H${f(L-r)} C${f(L-r*.25)} 0 ${f(L)} ${f(D*.22)} ${f(L)} ${f(D/2)} C${f(L)} ${f(D*.78)} ${f(L-r*.25)} ${f(D)} ${f(L-r)} ${f(D)} H0 Z`;
}
function cigarHTML(c,scale){
  c=c||{};
  const L=c.length||140,D=(c.ring||46)*.397;
  const shape=c.shape||SHAPE_BY_FORMAT[c.format]||"parejo";
  const col=WCOL[c.wrapper]||"#8b5a33",band=colorOf(c.band,BCOL,BCOL.Gold),acc=colorOf(c.bandAccent,ACOL,ACOL.Gold);
  const id="cg"+(++svgN),w=Math.min(100,L/(scale||200)*100);
  const tex=leafTexture(id,L,D,col,hashStr(String(c.id||"")+(c.brand||"")+(c.line||"")+(c.format||"")+(c.wrapper||"")));
  const path=cigarPath(shape,L,D);
  const G=bandGeom(c),bw=G.bw,bx=G.bx;
  return`<svg class="cigsvg" viewBox="-0.5 -0.5 ${(L+1).toFixed(1)} ${(D+1).toFixed(1)}" preserveAspectRatio="xMinYMid meet" style="width:${w.toFixed(1)}%" aria-hidden="true">
<defs><linearGradient id="${id}w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${mix(col,"#ffffff",.28)}"/><stop offset=".4" stop-color="${col}"/><stop offset="1" stop-color="${mix(col,"#000000",.45)}"/></linearGradient>
<linearGradient id="${id}b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${mix(band,"#ffffff",.3)}"/><stop offset=".45" stop-color="${band}"/><stop offset="1" stop-color="${mix(band,"#000000",.4)}"/></linearGradient>
<clipPath id="${id}c"><path d="${path}"/></clipPath>${tex.defs}</defs>
<path d="${path}" fill="url(#${id}w)"/>
<g clip-path="url(#${id}c)">${tex.body}<rect x="0" y="0" width="1.3" height="${D.toFixed(2)}" fill="${mix(col,"#000000",.35)}" opacity=".7"/>
${c.band2?bandAt(G.x2,G.w2,D,colorOf(c.band2Color,BCOL,band),colorOf(c.band2Accent,ACOL,acc),id+"n2",c.band2Plain,c.band2Text,false,c.bandFlip):""}${c.band3?bandAt(G.x3,G.w3,D,colorOf(c.band3Color,BCOL,band),colorOf(c.band3Accent,ACOL,acc),id+"n3",c.band3Plain,c.band3Text,false,c.bandFlip):""}${bandAt(bx,bw,D,band,acc,id+"n1",c.bandPlain,c.bandText,true,c.bandFlip)}</g>
</svg>`;
}
/* Reifung: seit wann im Humidor, Wunschalter */
function ageInfo(c){
  if(!c||!c.bought)return null;
  const days=(Date.now()-new Date(c.bought))/864e5;if(!(days>=0))return null;
  const months=days/30.44;
  const txt=days<45?"seit "+Math.max(1,Math.round(days))+" Tg.":"seit "+Math.round(months)+" Mon.";
  const target=+c.ageMonths||0;
  return{days,months,txt,target,ready:target>0&&months>=target,left:target>0?Math.max(0,Math.ceil(target-months)):null};
}
function ratingOf(id){const r=S.smokes.filter(s=>s.cigarId===id&&s.rating);return r.length?r.reduce((a,s)=>a+s.rating,0)/r.length:null}
function match(o){const q=S.q.trim().toLowerCase();if(!q)return true;return[o.brand,o.line,o.format,o.country,o.wrapper,o.notes,o.drink].join(" ").toLowerCase().includes(q)}

function renderFigs(){
  const stock=S.cigars.reduce((a,c)=>a+(c.qty||0),0);
  const val=S.cigars.reduce((a,c)=>a+(c.qty||0)*(c.price||0),0);
  if(S.tab==="stats"&&mapMode==="wish"){const w=wishList(),n=w.reduce((a,c)=>a+(c.wantQty||1),0),cost=w.reduce((a,c)=>a+(c.wantQty||1)*(c.price||0),0);$("figs").innerHTML=`<div class="fig1"><b>${n}</b><span>gewünscht</span></div><div class="fig1 val"><b>${esc(eur(cost))}</b><span>Kosten</span></div>`}
  else if(S.tab==="stats"&&mapMode==="smoked"){const spent=S.smokes.reduce((a,s)=>a+smokePrice(s),0);$("figs").innerHTML=`<div class="fig1"><b>${S.smokes.length}</b><span>geraucht</span></div><div class="fig1 val"><b>${esc(eur(spent))}</b><span>verraucht</span></div>`}
  else $("figs").innerHTML=`<div class="fig1"><b>${stock}</b><span>im Humidor</span></div><div class="fig1 val"><b>${esc(eur(val))}</b><span>Wert</span></div>`;
  $("brands").innerHTML=[...new Set(S.cigars.map(c=>c.brand).concat(S.smokes.map(s=>s.brand)).filter(Boolean))].sort().map(b=>`<option value="${esc(b)}">`).join("");
}
/* ---------- Bestand, Filter und Sortierung ----------
   Aufgebrauchte Zigarren (Bestand 0) werden nirgends mehr angezeigt, bleiben aber gespeichert
   (Rauchnotizen verweisen auf sie). */
const inStock=()=>S.cigars.filter(c=>!c.wish&&(c.qty||0)>0);
const wishList=()=>S.cigars.filter(c=>c.wish);
const byName=(a,b)=>((a.brand||"")+(a.line||"")).localeCompare((b.brand||"")+(b.line||""),"de");
const SORTS={
  brand:byName,
  qty:(a,b)=>(b.qty||0)-(a.qty||0)||byName(a,b),
  rating:(a,b)=>(b._r||0)-(a._r||0)||byName(a,b),
  priceDesc:(a,b)=>(b.price||0)-(a.price||0)||byName(a,b),
  priceAsc:(a,b)=>((a.price??Infinity)-(b.price??Infinity))||byName(a,b),
  len:(a,b)=>(b.length||0)-(a.length||0)||byName(a,b),
  new:(a,b)=>(b.createdAt||0)-(a.createdAt||0)
};
const SORT_LABELS=[["brand","Marke A–Z"],["rating","Bewertung"],["priceDesc","Preis hoch"],["priceAsc","Preis niedrig"],["qty","Bestand"],["len","Länge"],["new","Neueste"]];
const RATE_LABELS=[["","Alle"],["3","ab 3 ★"],["4","ab 4 ★"],["4.5","ab 4,5 ★"],["5","nur 5 ★"],["none","ohne Bewertung"]];
function passesFilter(c,f){
  f=f||S.filter||{};
  if(f.rate==="none"){if(c._r)return false}
  else if(f.rate){if(!c._r||Math.round(c._r*2)/2<+f.rate)return false}
  if(f.pmin!=null&&f.pmin!==""&&!((c.price||0)>=+f.pmin))return false;
  if(f.pmax!=null&&f.pmax!==""&&!(c.price!=null&&c.price<=+f.pmax))return false;
  if(f.country&&f.country.length&&!f.country.includes(c.country||""))return false;
  if(f.strength&&f.strength.length&&!f.strength.includes(c.strength||""))return false;
  if(f.format&&f.format.length&&!f.format.includes(c.format||""))return false;
  return true;
}
// Filter-Kontext: Humidor (Zigarren im Bestand) oder Tagebuch (Rauchnotizen)
const LOG_SORT_LABELS=[["new","Neueste"],["old","Älteste"],["rating","Bewertung"],["brand","Marke A–Z"]];
const byDate=(a,b)=>(!a.date)-(!b.date)||(b.date||"").localeCompare(a.date||"")||(b.createdAt||0)-(a.createdAt||0);
const LOG_SORTS={new:byDate,old:(a,b)=>(!a.date)-(!b.date)||(a.date||"").localeCompare(b.date||"")||(a.createdAt||0)-(b.createdAt||0),rating:(a,b)=>(b.rating||0)-(a.rating||0)||byDate(a,b),brand:(a,b)=>byName(a,b)||byDate(a,b)};
const smokeRow=s=>{const c=smokeCigar(s);const h=S.cigars.find(x=>x.id===s.cigarId)||{};return{...s,country:smokeCountry(s),format:s.format||c.format,strength:s.strength||h.strength||"",_r:s.rating||0}};
const fctx=()=>S.tab==="log"
  ?{fk:"logFilter",sk:"logSort",def:"new",labels:LOG_SORT_LABELS,items:()=>S.smokes.map(smokeRow),price:false}
  :{fk:"filter",sk:"sort",def:"brand",labels:SORT_LABELS,items:inStock,price:true};
function filterCount(){
  const x=fctx(),f=S[x.fk]||{};let n=0;
  if(f.rate)n++;if(x.price&&f.pmin!=null&&f.pmin!=="")n++;if(x.price&&f.pmax!=null&&f.pmax!=="")n++;
  ["country","strength","format"].forEach(k=>{if(f[k]&&f[k].length)n++});
  if(S[x.sk]&&S[x.sk]!==x.def)n++;
  return n;
}
function setupFilter(){
  const chip=(v,l,on)=>`<button type="button" class="chip ${on?"on":""}" data-v="${esc(v)}" aria-pressed="${!!on}">${esc(l)}</button>`;
  const F=()=>{const x=fctx();if(!S[x.fk])S[x.fk]={};return S[x.fk]};
  const multi=(id,sect,key,values)=>{
    const sel=F()[key]||[];
    $(sect).hidden=values.length<2&&!sel.length;
    $(id).innerHTML=values.map(v=>chip(v,v,sel.includes(v))).join("");
  };
  const fill=()=>{
    const x=fctx(),f=F();const st=x.items();const uniq=k=>[...new Set(st.map(c=>c[k]).filter(Boolean))].sort((a,b)=>a.localeCompare(b,"de"));
    $("f-sort").innerHTML=x.labels.map(([v,l])=>chip(v,l,(S[x.sk]||x.def)===v)).join("");
    $("f-rate").innerHTML=RATE_LABELS.map(([v,l])=>chip(v,l,(f.rate||"")===v)).join("");
    $("f-priceS").hidden=!x.price;
    $("f-pmin").value=f.pmin??"";$("f-pmax").value=f.pmax??"";
    multi("f-country","f-countryS","country",uniq("country"));
    multi("f-strength","f-strengthS","strength",["Mild","Mild bis mittel","Mittel","Mittel bis kräftig","Kräftig"].filter(v=>uniq("strength").includes(v)));
    multi("f-format","f-formatS","format",uniq("format"));
  };
  const apply=()=>{saveUi();render();fill()};
  $("filterBtn").onclick=()=>{fill();$("dFilter").showModal()};
  $("f-sort").onclick=e=>{const b=e.target.closest(".chip");if(b){S[fctx().sk]=b.dataset.v;apply()}};
  $("f-rate").onclick=e=>{const b=e.target.closest(".chip");if(b){F().rate=b.dataset.v||undefined;apply()}};
  [["f-country","country"],["f-strength","strength"],["f-format","format"]].forEach(([id,key])=>{
    $(id).onclick=e=>{const b=e.target.closest(".chip");if(!b)return;const f=F();const a=new Set(f[key]||[]);a.has(b.dataset.v)?a.delete(b.dataset.v):a.add(b.dataset.v);f[key]=[...a];apply()};
  });
  ["f-pmin","f-pmax"].forEach(id=>$(id).addEventListener("input",()=>{F()[id==="f-pmin"?"pmin":"pmax"]=$(id).value;saveUi();render()}));
  $("f-reset").onclick=()=>{const x=fctx();S[x.fk]={};S[x.sk]=x.def;apply()};
  $("fFilter").onsubmit=e=>{e.preventDefault();$("dFilter").close()};
}
/* ---------- Detailansicht einer Zigarre ---------- */
let detailId=null;
function openDetail(id){
  const c=S.cigars.find(x=>x.id===id);if(!c)return;detailId=id;
  const name=(c.brand||"")+(c.line?" "+c.line:"");
  const notes=S.smokes.filter(s=>s.cigarId===id).sort(byDate);
  const r=ratingOf(id),ag=ageInfo(c),purl=c.photo&&S.photoUrls[c.photo];
  const fl=notes.filter(s=>s.flavors&&Object.keys(s.flavors).length);
  const avgF={};if(fl.length)FLAVORS.forEach(([k])=>{avgF[k]=fl.reduce((a,s)=>a+(s.flavors[k]||0),0)/fl.length});
  const facts=[["Bestand",c.wish?"Wunschliste · "+(c.wantQty||1)+" gewünscht":(c.qty||0)+" Stück"],["Format",c.format],["Maße",c.length&&c.ring?c.length+" mm × "+c.ring:""],["Stärke",c.strength],["Deckblatt",c.wrapper],["Banderole",isHex(c.band)?"":c.band],["Preis",c.price?eur(c.price):""],["Gekauft",c.bought?fmtD(c.bought)+(c.shop?" · "+c.shop:""):c.shop],["Reifung",ag?ag.txt.replace("seit","liegt seit")+(ag.target?(ag.ready?" · reif":" · noch "+ag.left+" Mon."):""):""]].filter(x=>x[1]);
  $("detailBody").innerHTML=`
    <div class="dhero">${purl?`<img class="dphoto" src="${esc(purl)}" alt="">`:""}<div class="dcig">${cigarHTML(c,Math.max(170,c.length||0))}</div>${[c.bandText,c.band2&&c.band2Text,c.band3&&c.band3Text].some(t=>String(t||"").trim())?`<button type="button" class="dflip" data-d="flip" title="Schrift auf der Banderole um 180° drehen">Schrift drehen</button>`:""}</div>
    <div class="dhead"><div><h2>${esc(name)}</h2><p class="muted">${esc(c.country||"")}</p></div>${r?`<div class="total">${stars(r)}<b>${fmt1(r)}</b></div>`:""}</div>
    <dl class="facts">${facts.map(([k,v])=>`<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>
    ${c.notes?`<p class="dnotes">${esc(c.notes)}</p>`:""}
    ${fl.length?`<h3 class="sect">Geschmacksprofil</h3>${radarSVG(avgF)}`:""}
    ${notes.length?`<h3 class="sect">Rauchnotizen <small class="muted">(${notes.length})</small></h3>${smokeCardsHTML(notes)}`:""}
    ${friendRatingsHTML(c)}
    <div class="acts dacts"><div>${moreMenu((S.friends.length?'<button type="button" class="btn" data-d="rec">Empfehlen</button>':"")+(cmpItems().length>1?'<button type="button" class="btn" data-d="compare">Vergleichen</button>':"")+(c.wish?"":'<button type="button" class="btn" data-d="wish">Auf Wunschliste</button>'))}</div><div><button type="button" class="btn" data-d="close">Schließen</button><button type="button" class="btn" data-d="edit">Bearbeiten</button>${c.wish?'<button type="button" class="btn pri" data-d="bought">Gekauft</button>':`<button type="button" class="btn pri" data-d="smoke" ${c.qty>0?"":"disabled"}>Geraucht</button>`}</div></div>`;
  if(!$("dDetail").open)$("dDetail").showModal();$("dDetail").scrollTop=0;requestAnimationFrame(()=>{$("dDetail").scrollTop=0});
}
/* Seltene Aktionen in Detailfenstern: ab zwei Knöpfen hinter „…“ */
function moreMenu(html){
  const n=(html.match(/<button/g)||[]).length;if(n<2)return html;
  return`<div class="more"><button type="button" class="btn moreb" aria-haspopup="menu" aria-expanded="false" aria-label="Weitere Aktionen">…</button><div class="moremenu" role="menu" hidden>${html.replace(/class="btn"/g,'class="mi" role="menuitem"')}</div></div>`;
}
document.addEventListener("click",e=>{
  const b=e.target.closest(".moreb");
  document.querySelectorAll(".moremenu").forEach(m=>{if(!b||m!==b.nextElementSibling){m.hidden=true;const t=m.previousElementSibling;if(t)t.setAttribute("aria-expanded","false")}});
  if(b){const m=b.nextElementSibling;m.hidden=!m.hidden;b.setAttribute("aria-expanded",String(!m.hidden))}
},true);
function setupDetail(){
  $("dDetail").addEventListener("click",e=>{
    if(e.target===$("dDetail")){$("dDetail").close();return}
    const sc=e.target.closest("[data-act=editSmoke]");if(sc){openSmokeDetail(sc.dataset.id);return}
    const fs=e.target.closest("[data-fr=fsmoke]");if(fs){openFriendSmoke(fs.dataset.id);return}
    const fd=e.target.closest("[data-d^=f]");if(fd&&fDetail){const a=fd.dataset.d;if(a==="fwish"){$("dDetail").close();addToWish(fDetail)}else if(a==="fcig")openFriendCigar(fd.dataset.id);else if(a==="fjcmp"){const x=(S.friendSmokes||[]).find(y=>y.id===fd.dataset.id),m=x&&myJointOf(x);if(m){$("dDetail").close();openJointCompare(m,x)}}return}
    const b=e.target.closest("[data-d]");if(!b)return;const c=S.cigars.find(x=>x.id===detailId);const a=b.dataset.d;
    if(a==="close")$("dDetail").close();
    else if(a==="flip"){if(!c)return;const v=!c.bandFlip;c.bandFlip=v;openDetail(c.id);(async()=>{try{await DB.save("cigars",c.id,{...c,bandFlip:v,updatedAt:Date.now()});await refresh()}catch(err){fail(err)}})()}
    else if(a==="edit"){$("dDetail").close();openCigar(c)}
    else if(a==="smoke"){$("dDetail").close();lightUp(c,()=>openSmoke(null,c.id))}
    else if(a==="bought"){$("dDetail").close();openCigar({...c,wish:false,qty:c.wantQty||1,bought:today()},{title:"Gekauft: in den Humidor"})}
    else if(a==="rec")openRec(c);
    else if(a==="wish"){$("dDetail").close();addToWish(c)}
    else if(a==="smokeWish"){const sm=S.smokes.find(x=>x.id===detailSmoke);if(!sm)return;$("dDetail").close();addToWish({...smokeCigar(sm),brand:sm.brand,line:sm.line,strength:sm.strength,price:smokePrice(sm)||null,country:smokeCountry(sm)})}
    else if(a==="compare"){$("dDetail").close();openCompare("c:"+c.id)}
    else if(a==="smokeCompare"){const sm=S.smokes.find(x=>x.id===detailSmoke);if(!sm)return;$("dDetail").close();openCompare(smokeCmpId(sm))}
    else if(a==="link"){const sm=S.smokes.find(x=>x.id===detailSmoke);if(!sm)return;$("dDetail").close();openLink(sm)}
    else if(a==="jcmp"){const sm=S.smokes.find(x=>x.id===detailSmoke);const ps=sm?jointPartners(sm):[];const x=ps.find(p=>p.id===b.dataset.id)||ps[0];if(x){$("dDetail").close();openJointCompare(sm,x)}}
    else if(a==="smokeEdit"){const sm=S.smokes.find(x=>x.id===detailSmoke);$("dDetail").close();openSmoke(sm)}
    else if(a==="toCigar"){const sm=S.smokes.find(x=>x.id===detailSmoke);if(sm&&sm.cigarId&&S.cigars.some(x=>x.id===sm.cigarId))openDetail(sm.cigarId)}
  });
}
/* ---------- Gemeinsam rauchen ----------
   Eine Rauchnotiz kann Freunde nennen (data.with = Liste von Nutzer-IDs). Die Freunde sehen das im Tagebuch
   und können mit eigener Bewertung antworten; ihre Notiz merkt sich data.jointOf = {uid, id} der Ursprungsnotiz. */
function withNames(s){const ids=s.with||[];if(!ids.length)return"";const n=ids.map(id=>id===S.user?.id?"dir":(S.friends.find(f=>f.id===id)||{}).name).filter(Boolean);return n.length?"mit "+n.join(", "):""}
const jointHidden=()=>{try{return JSON.parse(localStorage.getItem("hum-joint-hide")||"[]")}catch(e){return[]}};
function hideJoint(id){try{localStorage.setItem("hum-joint-hide",JSON.stringify([...jointHidden(),id].slice(-200)))}catch(e){}}
function pendingJoint(){
  const me=S.user&&S.user.id;if(!me||!S.friendSmokes)return[];
  const done=new Set(S.smokes.map(s=>s.jointOf&&s.jointOf.id).filter(Boolean)),hid=new Set(jointHidden());
  return S.friendSmokes.filter(x=>(x.with||[]).includes(me)&&!done.has(x.id)&&!hid.has(x.id)&&!(x.jointOf&&x.jointOf.uid===me));
}
function jointHTML(){
  const p=pendingJoint();if(!p.length)return"";
  return`<ul class="plist joint">`+p.map(x=>{const f=S.friends.find(y=>y.id===x.uid)||{name:"Ein Freund"};const name=(x.brand||"")+(x.line?" "+x.line:"");const u=f.avatar&&S.photoUrls[f.avatar];
    return`<li><div class="person"><div class="pav">${u?`<img src="${esc(u)}" alt="">`:esc(initials(f.name||f.tag)||"?")}</div><div class="pname"><b>${esc(f.name||"@"+f.tag)} hat mit dir geraucht</b><small>${esc([name,fmtD(x.date)].filter(Boolean).join(" · "))}</small></div><div class="pbtns"><button class="btn sm pri" data-fr="jointRate" data-id="${esc(x.id)}">Bewerten</button><button class="btn sm" data-fr="jointHide" data-id="${esc(x.id)}">Ausblenden</button></div></div></li>`}).join("")+`</ul>`;
}
function rateJoint(x){
  const keep=["brand","line","format","date","shape","length","ring","wrapper","band","bandAccent","band2","band2Plain","band2Color","bandPos","band2Pos","bandText","band2Text","bandPlain","bandW","band2Accent","band2W","band3","band3Color","band3Accent","band3Plain","band3Text","band3Pos","band3W","bandFlip","country","strength","price","cut","duration"];
  const v={with:[x.uid],jointOf:{uid:x.uid,id:x.id}};keep.forEach(k=>{if(x[k]!=null&&x[k]!=="")v[k]=x[k]});
  openSmoke(null,null,v);
}
/* die Notizen der anderen zu einer gemeinsamen Zigarre */
function jointPartners(s){
  if(!S.friendSmokes)return[];
  return S.friendSmokes.filter(x=>(s.jointOf&&s.jointOf.id===x.id)||(x.jointOf&&x.jointOf.id===s.id)||(s.jointOf&&x.jointOf&&x.jointOf.id===s.jointOf.id));
}
function jointDetailHTML(s){
  const ps=jointPartners(s),names=withNames(s);if(!ps.length&&!names)return"";
  const rows=ps.map(x=>{const f=S.friends.find(y=>y.id===x.uid)||{name:"Freund"};const u=f.avatar&&S.photoUrls[f.avatar];
    return`<li><div class="person"><div class="pav">${u?`<img src="${esc(u)}" alt="">`:esc(initials(f.name||f.tag)||"?")}</div><div class="pname"><b>${esc(f.name||"@"+f.tag)}</b>${x.notes?`<small class="fnote">„${esc(x.notes.length>160?x.notes.slice(0,160)+"…":x.notes)}“</small>`:""}</div><div class="frate">${x.rating?stars(x.rating)+` <small>${fmt1(x.rating)}</small>`:`<small class="muted">noch keine Bewertung</small>`}${ps.length>1?`<button type="button" class="btn sm" data-d="jcmp" data-id="${esc(x.id)}">Vergleichen</button>`:""}</div></div></li>`}).join("");
  const mine=s.rating?`<li><div class="person"><div class="pav">${esc(initials(profile().name||"Ich")||"?")}</div><div class="pname"><b>Du</b></div><div class="frate">${stars(s.rating)} <small>${fmt1(s.rating)}</small></div></div></li>`:"";
  return`<h3 class="sect">Gemeinsam geraucht${names?` <small class="muted">${esc(names)}</small>`:""}</h3>${rows?`<ul class="plist feed">${mine}${rows}</ul>`:`<p class="muted">Sobald dein Freund bewertet, steht seine Bewertung hier.</p>`}`;
}
/* ---------- Bewertung mit dem Freund vergleichen (gemeinsam gerauchte Zigarre) ---------- */
function myJointOf(x){const me=S.user&&S.user.id;return S.smokes.find(m=>(m.jointOf&&m.jointOf.id===x.id)||(x.jointOf&&x.jointOf.uid===me&&x.jointOf.id===m.id))}
function openJointCompare(m,x){
  if(!m||!x)return;
  const f=friendOf(x.uid),who=f.name||"@"+f.tag,name=(m.brand||x.brand||"")+((m.line||x.line)?" "+(m.line||x.line):"");
  const sm=m.scores||{},sx=x.scores||{},v=n=>n?fmtR(n):"–";
  const better=(a,b)=>a&&b&&a!==b?(a>b?"win":""):"";
  const rows=[["Gesamt",m.rating,x.rating,m.rating?fmt1(m.rating)+" ★":"–",x.rating?fmt1(x.rating)+" ★":"–"]]
    .concat(SCORES.filter(([k])=>sm[k]||sx[k]).map(([k,l])=>[l,sm[k],sx[k],v(sm[k]),v(sx[k])]));
  const fm=m.flavors||{},fx=x.flavors||{},hasF=Object.keys(fm).length||Object.keys(fx).length;
  const frows=FLAVORS.filter(([k])=>fm[k]||fx[k]).map(([k,l])=>`<tr><td>${fm[k]||"–"}</td><th>${esc(l)}</th><td>${fx[k]||"–"}</td></tr>`).join("");
  const extra=[["Dauer",m.duration?m.duration+" Min.":"–",x.duration?x.duration+" Min.":"–"],["Getränk",m.drink||"–",x.drink||"–"],["Schnitt",m.cut||"–",x.cut||"–"]].filter(r=>r[1]!=="–"||r[2]!=="–");
  $("cmpBody").innerHTML=`<h2>Bewertung vergleichen</h2>
    <p class="muted">${esc(name)} · ${esc(fmtD(m.date||x.date))}</p>
    <div class="cmpleg"><span class="la">Du</span><span class="lb">${esc(who)}</span></div>
    <table class="cmptab"><tr><td class="jh">Du</td><th></th><td class="jh">${esc(who)}</td></tr>${rows.map(r=>`<tr><td class="${better(r[1],r[2])}">${esc(r[3])}</td><th>${esc(r[0])}</th><td class="${better(r[2],r[1])}">${esc(r[4])}</td></tr>`).join("")}
    ${extra.map(r=>`<tr><td>${esc(r[1])}</td><th>${r[0]}</th><td>${esc(r[2])}</td></tr>`).join("")}</table>
    ${hasF?`<h3 class="sect">Geschmacksprofil</h3>${radarSVG(fm,{vals2:fx})}<table class="cmptab">${frows}</table>`:`<p class="muted">Noch keine Geschmacksangaben.</p>`}
    ${m.notes||x.notes?`<h3 class="sect">Notizen</h3><div class="jnotes"><div><b>Du</b><p>${esc(m.notes||"–")}</p></div><div><b>${esc(who)}</b><p>${esc(x.notes||"–")}</p></div></div>`:""}
    <div class="acts"><span></span><div><button type="button" class="btn pri" data-close>Schließen</button></div></div>`;
  $("cmpBody").querySelector("[data-close]").onclick=()=>$("dCompare").close();
  if(!$("dCompare").open)$("dCompare").showModal();$("dCompare").scrollTop=0;
}
/* ---------- Bewertungen der Freunde zu derselben Zigarre (gleiche Marke + Serie) ---------- */
function friendRatingsHTML(c){
  const key=x=>norm(x.brand)+"|"+norm(x.line);
  const k=key(c);if(!c.brand||!S.friendSmokes||!S.friendSmokes.length)return"";
  const list=S.friendSmokes.filter(s=>key(s)===k);if(!list.length)return"";
  const rated=list.filter(s=>s.rating),avg=rated.length?rated.reduce((a,s)=>a+s.rating,0)/rated.length:0;
  return`<h3 class="sect">Bei Freunden${avg?` <small class="muted">Ø ${fmt1(avg)}</small>`:""}</h3><ul class="plist feed">`+list.map(s=>{const f=S.friends.find(x=>x.id===s.uid)||{name:"Freund"};const u=f.avatar&&S.photoUrls[f.avatar];
    return`<li class="friend" data-fr="fsmoke" data-id="${esc(s.id)}" tabindex="0"><div class="person"><div class="pav">${u?`<img src="${esc(u)}" alt="">`:esc(initials(f.name||f.tag)||"?")}</div><div class="pname"><b>${esc(f.name||"@"+f.tag)}</b><small>${esc([fmtD(s.date),s.format].filter(Boolean).join(" · "))}</small>${s.notes?`<small class="fnote">„${esc(s.notes.length>140?s.notes.slice(0,140)+"…":s.notes)}“</small>`:""}</div><div class="frate">${s.rating?stars(s.rating)+` <small>${fmt1(s.rating)}</small>`:""}</div></div></li>`}).join("")+`</ul>`;
}
/* ---------- Auf die Wunschliste: Kopie mit Aussehen und Daten; gibt es den Wunsch schon, wird er geöffnet ---------- */
function addToWish(c){
  const k=x=>norm(x.brand)+"|"+norm(x.line)+"|"+norm(x.format);
  const ex=S.cigars.find(x=>x.wish&&k(x)===k(c));
  if(ex){openCigar(ex,{title:"Schon auf der Wunschliste"});return}
  const keep=["brand","line","format","shape","length","ring","wrapper","band","bandAccent","band2","band2Plain","band2Color","bandPos","band2Pos","bandText","band2Text","bandPlain","bandW","band2Accent","band2W","band3","band3Color","band3Accent","band3Plain","band3Text","band3Pos","band3W","bandFlip","country","strength","price","shop"];
  const v={wish:true,qty:0,wantQty:1};keep.forEach(x=>{if(c[x]!=null&&c[x]!=="")v[x]=c[x]});
  openCigar(v,{wish:true,title:"Auf die Wunschliste"});
}
/* ---------- Zwei Zigarren vergleichen ---------- */
let cmpA=null,cmpB=null;
/* Zur Auswahl stehen alle Zigarren aus dem Humidor (auch Wünsche und aufgebrauchte) und alle,
   die nur im Tagebuch stehen. Rauchnotizen zählen zu einer Zigarre, wenn sie mit ihr verknüpft sind
   oder Marke, Serie und Format übereinstimmen (fehlt das Format in der Notiz, reichen Marke und Serie). */
const cmpKey=x=>norm(x.brand)+"|"+norm(x.line)+"|"+norm(x.format);
function smokeKeyOf(s){return cmpKey({brand:s.brand,line:s.line,format:smokeCigar(s).format})}
function cmpItems(){
  const items=S.cigars.map(c=>({id:"c:"+c.id,c,hum:true}));
  const seen=new Set(S.cigars.map(cmpKey));
  S.smokes.forEach(s=>{if(s.cigarId&&S.cigars.some(c=>c.id===s.cigarId))return;const k=smokeKeyOf(s);if(seen.has(k))return;seen.add(k);
    items.push({id:"s:"+k,c:{...smokeCigar(s),brand:s.brand,line:s.line,strength:s.strength,country:smokeCountry(s)},hum:false})});
  return items.sort((x,y)=>((x.c.brand||"")+(x.c.line||"")+(x.c.format||"")).localeCompare((y.c.brand||"")+(y.c.line||"")+(y.c.format||""),"de"));
}
function smokeCmpId(s){return s.cigarId&&S.cigars.some(c=>c.id===s.cigarId)?"c:"+s.cigarId:"s:"+smokeKeyOf(s)}
function cigarStats(it){
  const c=it.c,kf=cmpKey(c),kl=norm(c.brand)+"|"+norm(c.line);
  const notes=S.smokes.filter(s=>{if(it.hum&&s.cigarId===c.id)return true;const f=smokeCigar(s).format;return f?smokeKeyOf(s)===kf:(norm(s.brand)+"|"+norm(s.line))===kl});
  const rated=notes.filter(s=>s.rating),fl=notes.filter(s=>s.flavors&&Object.keys(s.flavors).length);
  const f={};if(fl.length)FLAVORS.forEach(([k])=>{f[k]=fl.reduce((a,s)=>a+(s.flavors[k]||0),0)/fl.length});
  const prices=notes.map(s=>smokePrice(s)).filter(Boolean);
  const price=c.price||(prices.length?prices.reduce((a,x)=>a+x,0)/prices.length:null);
  const last=notes.map(s=>s.date).filter(Boolean).sort().pop();
  return{r:rated.length?rated.reduce((a,s)=>a+s.rating,0)/rated.length:null,n:notes.length,f,hasF:fl.length>0,price,last};
}
function openCompare(a,b){
  const all=cmpItems();if(all.length<2)return;
  const has=id=>all.some(x=>x.id===id);
  cmpA=a&&has(a)?a:(has(cmpA)?cmpA:all[0].id);
  cmpB=b&&has(b)&&b!==cmpA?b:(has(cmpB)&&cmpB!==cmpA?cmpB:all.find(x=>x.id!==cmpA).id);
  renderCompare();if(!$("dCompare").open)$("dCompare").showModal();$("dCompare").scrollTop=0;
}
function renderCompare(){
  const all=cmpItems(),IA=all.find(x=>x.id===cmpA),IB=all.find(x=>x.id===cmpB);if(!IA||!IB)return;
  const A=IA.c,B=IB.c,sa=cigarStats(IA),sb=cigarStats(IB),maxL=Math.max(150,A.length||0,B.length||0);
  const opt=sel=>`<optgroup label="Humidor">`+all.filter(x=>x.hum).map(o).join("")+`</optgroup>`+(all.some(x=>!x.hum)?`<optgroup label="Nur im Tagebuch">`+all.filter(x=>!x.hum).map(o).join("")+`</optgroup>`:"");
  function o(x){const c=x.c;return`<option value="${esc(x.id)}" ${x.id===(o.sel)?"selected":""}>${esc((c.brand||"")+(c.line?" "+c.line:"")+(c.format?" · "+c.format:""))}</option>`}
  const sel=v=>{o.sel=v;return opt(v)};
  const better=(x,y,hi)=>x!=null&&y!=null&&x!==""&&y!==""&&x!==y?((hi?x>y:x<y)?"win":""):"";
  const stock=(I)=>I.hum?(I.c.wish?"Wunsch":(I.c.qty||0)+" Stück"):"–";
  const rows=[
    ["Bewertung",sa.r?fmt1(sa.r)+" ★":"–",sb.r?fmt1(sb.r)+" ★":"–",better(sa.r,sb.r,true),better(sb.r,sa.r,true)],
    ["Geraucht",sa.n+"×",sb.n+"×",better(sa.n||null,sb.n||null,true),better(sb.n||null,sa.n||null,true)],
    ["Zuletzt",sa.last?fmtD(sa.last):"–",sb.last?fmtD(sb.last):"–","",""],
    ["Preis",sa.price?eur(sa.price):"–",sb.price?eur(sb.price):"–",better(sa.price,sb.price,false),better(sb.price,sa.price,false)],
    ["Format",A.format||"–",B.format||"–","",""],
    ["Maße",A.length&&A.ring?A.length+" × "+A.ring:"–",B.length&&B.ring?B.length+" × "+B.ring:"–","",""],
    ["Stärke",A.strength||"–",B.strength||"–","",""],
    ["Herkunft",A.country||"–",B.country||"–","",""],
    ["Deckblatt",A.wrapper||"–",B.wrapper||"–","",""],
    ["Im Humidor",stock(IA),stock(IB),"",""]];
  $("cmpBody").innerHTML=`<h2>Vergleich</h2>
    <div class="cmp">
      <div class="cmpcol a"><select id="cmpSelA" aria-label="Erste Zigarre">${sel(cmpA)}</select><div class="cmpcig">${cigarHTML(A,maxL)}</div></div>
      <div class="cmpcol b"><select id="cmpSelB" aria-label="Zweite Zigarre">${sel(cmpB)}</select><div class="cmpcig">${cigarHTML(B,maxL)}</div></div>
    </div>
    <table class="cmptab">${rows.map(r=>`<tr><td class="${r[3]}">${esc(r[1])}</td><th>${r[0]}</th><td class="${r[4]}">${esc(r[2])}</td></tr>`).join("")}</table>
    ${sa.hasF||sb.hasF?`<h3 class="sect">Geschmacksprofil</h3><div class="cmpleg"><span class="la">${esc(A.brand+(A.line?" "+A.line:""))}</span><span class="lb">${esc(B.brand+(B.line?" "+B.line:""))}</span></div>${radarSVG(sa.f,{vals2:sb.f})}`:""}
    <div class="acts"><span></span><div><button type="button" class="btn pri" data-close>Schließen</button></div></div>`;
  $("cmpSelA").onchange=e=>{cmpA=e.target.value;renderCompare()};
  $("cmpSelB").onchange=e=>{cmpB=e.target.value;renderCompare()};
  $("cmpBody").querySelector("[data-close]").onclick=()=>$("dCompare").close();
}
/* Anzünden: Die Zigarre brennt vom Fuß her etwa ein Drittel ab. Die Asche folgt genau der Form der Zigarre
   (gleicher Umriss als Clip), danach fällt sie ab, und die Zigarre wandert ins Tagebuch. Antippen überspringt. */
function lightUp(c,then){
  if(!c||matchMedia("(prefers-reduced-motion: reduce)").matches){then();return}
  const L=c.length||140,D=(c.ring||46)*.397,NS="http://www.w3.org/2000/svg",f=n=>n.toFixed(2);
  const d=document.createElement("div");d.className="lightup";d.setAttribute("aria-hidden","true");
  d.innerHTML=`<div class="lu-in"><div class="lu-cig">${cigarHTML(c,L)}<svg class="lu-wisp" viewBox="0 0 60 160"><path d="M30 158 C20 130 40 112 28 86 C18 62 40 44 30 10"/><path class="w2" d="M32 158 C44 132 24 116 36 90 C46 66 26 48 36 20"/></svg></div></div>`;
  d.style.setProperty("--T","2600ms");document.body.appendChild(d);
  const svg=d.querySelector("svg.cigsvg"),cid=svg.querySelector("clipPath").id,id=cid.slice(0,-1);
  svg.style.overflow="visible";
  // alles Bisherige nur rechts der Glut zeigen
  const keep=document.createElementNS(NS,"clipPath");keep.id=id+"k";keep.innerHTML=`<rect x="-1" y="-${f(D)}" width="${f(L+2)}" height="${f(D*3)}"/>`;
  svg.querySelector("defs").appendChild(keep);const kr=keep.firstChild;
  const body=document.createElementNS(NS,"g");body.setAttribute("clip-path",`url(#${id}k)`);[...svg.childNodes].filter(n=>n.nodeName!=="defs").forEach(n=>body.appendChild(n));svg.appendChild(body);
  // Asche: Ringe, Rillen, nach unten dunkler; Glut: glühender Rand
  const defs=svg.querySelector("defs"),ring=Math.max(1.4,D*.32);
  defs.insertAdjacentHTML("beforeend",`<linearGradient id="${id}ag" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cbc6bc"/><stop offset=".45" stop-color="#96918a"/><stop offset="1" stop-color="#5a5651"/></linearGradient>
<pattern id="${id}ar" width="${f(ring)}" height="${f(D)}" patternUnits="userSpaceOnUse"><rect width="${f(ring)}" height="${f(D)}" fill="url(#${id}ag)"/><rect x="${f(ring*.78)}" width="${f(ring*.22)}" height="${f(D)}" fill="#000" opacity=".16"/><path d="M0 ${f(D*.3)}h${f(ring)}M0 ${f(D*.62)}h${f(ring)}" stroke="#fff" stroke-opacity=".1" stroke-width="${f(D*.03)}"/></pattern>
<linearGradient id="${id}em" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#5a1d06" stop-opacity="0"/><stop offset=".45" stop-color="#ff5a12"/><stop offset=".75" stop-color="#ffc061"/><stop offset="1" stop-color="#7a2a0a" stop-opacity="0"/></linearGradient>
<filter id="${id}gl" x="-100%" y="-50%" width="300%" height="200%"><feGaussianBlur stdDeviation="${f(D*.08)}"/></filter>`);
  const ash=document.createElementNS(NS,"g");ash.setAttribute("class","lu-ashg");
  ash.innerHTML=`<g clip-path="url(#${cid})"><rect class="ar" x="0" y="0" width="0" height="${f(D)}" fill="url(#${id}ar)"/></g>`;
  const ember=document.createElementNS(NS,"g");
  ember.innerHTML=`<g clip-path="url(#${cid})"><rect class="em" x="0" y="0" width="${f(D*.22)}" height="${f(D)}" fill="url(#${id}em)"/></g><rect class="emg" x="0" y="${f(D*.05)}" width="${f(D*.18)}" height="${f(D*.9)}" fill="#ff7a2a" opacity="0" filter="url(#${id}gl)"/>`;
  svg.appendChild(ash);svg.appendChild(ember);
  const ar=ash.querySelector(".ar"),em=ember.querySelector(".em"),emg=ember.querySelector(".emg"),wisp=d.querySelector(".lu-wisp");
  const burn=L/3,T0=performance.now(),TB=1900,TP=350,TF=750,TT=650;let raf,done=false;
  const ease=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;
  function frame(now){
    const t=now-T0-300;
    if(t<TB){const x=burn*ease(Math.max(0,t)/TB);ar.setAttribute("width",f(x));kr.setAttribute("x",f(x-.2));em.setAttribute("x",f(x-D*.11));emg.setAttribute("x",f(x-D*.09));emg.setAttribute("opacity",(.55+.25*Math.sin(now/90)).toFixed(2));wisp.style.left=(x/L*100)+"%";wisp.style.opacity=t>200?1:0}
    else if(t<TB+TP){ar.setAttribute("width",f(burn));emg.setAttribute("opacity",(.6+.2*Math.sin(now/90)).toFixed(2))}
    else if(t<TB+TP+TF){const k=(t-TB-TP)/TF;ash.style.transform=`translate(${f(-burn*.06*k)}px,${f(D*5*k*k)}px) rotate(${f(-12*k)}deg)`;ash.style.opacity=String(1-k*k);emg.setAttribute("opacity",(.5*(1-k)+.15).toFixed(2))}
    else if(t<TB+TP+TF+TT){if(!d.classList.contains("fly"))flyToLog();}
    else{fin();return}
    raf=requestAnimationFrame(frame);
  }
  ash.style.transformBox="fill-box";ash.style.transformOrigin="50% 0";
  function flyToLog(){
    d.classList.add("fly");const tab=document.querySelector('#tabs [data-tab="log"]'),inn=d.querySelector(".lu-in");
    if(!tab){inn.style.opacity="0";return}
    const a=inn.getBoundingClientRect(),b=tab.getBoundingClientRect();
    inn.animate([{transform:"none",opacity:1},{transform:`translate(${f(b.left+b.width/2-(a.left+a.width/2))}px,${f(b.top+b.height/2-(a.top+a.height/2))}px) scale(.08)`,opacity:.2}],{duration:TT,easing:"cubic-bezier(.55,0,.75,.4)",fill:"forwards"});
    tab.animate([{transform:"scale(1)"},{transform:"scale(1.18)",offset:.85},{transform:"scale(1)"}],{duration:TT+250,easing:"ease-out"});
  }
  function fin(){if(done)return;done=true;cancelAnimationFrame(raf);d.classList.add("out");setTimeout(()=>d.remove(),350);then()}
  d.onclick=fin;raf=requestAnimationFrame(frame);
}
/* ---------- Zusammenfassung einer Rauchnotiz ---------- */
let detailSmoke=null;
function openSmokeDetail(id){
  const s=S.smokes.find(x=>x.id===id);if(!s)return;detailSmoke=id;detailId=s.cigarId||null;
  const c=smokeCigar(s),name=(s.brand||"")+(s.line?" "+s.line:""),p=smokePrice(s);
  const inHum=s.cigarId&&S.cigars.some(x=>x.id===s.cigarId);
  const sc=s.scores||{};
  const scoreRows=SCORES.filter(([k])=>sc[k]).map(([k,l])=>`<div class="hb"><span>${esc(l)}</span><div class="tr"><span style="width:${(sc[k]/5*100).toFixed(0)}%"></span></div><em>${fmtR(sc[k])}</em></div>`).join("");
  const facts=[["Format",s.format||c.format],["Maße",c.length&&c.ring?c.length+" mm × "+c.ring:""],["Herkunft",smokeCountry(s)],["Stärke",s.strength],["Deckblatt",c.wrapper],["Banderole",isHex(c.band)?"":c.band],["Dauer",s.duration?s.duration+" Min.":""],["Schnitt",s.cut],["Preis",p?eur(p):""],["Getränk",s.drink]].filter(x=>x[1]);
  const fl=s.flavors&&Object.keys(s.flavors).length;
  $("detailBody").innerHTML=`
    <div class="dhero"><div class="dcig">${cigarHTML(c,Math.max(170,c.length||0))}</div></div>
    <div class="dhead"><div><h2>${esc(name)}</h2><p class="muted">Rauchnotiz · ${esc(fmtD(s.date))}</p></div>${s.rating?`<div class="total">${stars(s.rating)}<b>${fmt1(s.rating)}</b></div>`:""}</div>
    <dl class="facts">${facts.map(([k,v])=>`<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>
    ${scoreRows?`<h3 class="sect">Bewertung</h3><div class="dscores">${scoreRows}</div>`:""}
    ${fl?`<h3 class="sect">Geschmacksprofil</h3>${radarSVG(s.flavors)}`:""}
    ${s.notes?`<h3 class="sect">Notizen</h3><p class="dnotes">${esc(s.notes)}</p>`:""}
    ${jointDetailHTML(s)}
    <div class="acts dacts"><div>${moreMenu((inHum?'<button type="button" class="btn" data-d="toCigar">Zur Zigarre</button>':"")+'<button type="button" class="btn" data-d="smokeWish">Auf Wunschliste</button>'+(cmpItems().length>1?'<button type="button" class="btn" data-d="smokeCompare">Vergleichen</button>':"")+(jointPartners(s).length?'<button type="button" class="btn" data-d="jcmp">Bewertung vergleichen</button>':"")+(S.friends.length?'<button type="button" class="btn" data-d="link">Mit Freund verknüpfen</button>':""))}</div><div><button type="button" class="btn" data-d="close">Schließen</button><button type="button" class="btn pri" data-d="smokeEdit">Bearbeiten</button></div></div>`;
  if(!$("dDetail").open)$("dDetail").showModal();$("dDetail").scrollTop=0;requestAnimationFrame(()=>{$("dDetail").scrollTop=0});
}
/* ---------- Zigarren und Rauchnotizen von Freunden ansehen (nur lesen) ---------- */
let fDetail=null;
function fRatingOf(id){const r=(S.friendSmokes||[]).filter(s=>s.cigarId===id&&s.rating);return r.length?r.reduce((a,s)=>a+s.rating,0)/r.length:null}
function friendOf(uid){return S.friends.find(x=>x.id===uid)||{name:"Freund"}}
function openFriendCigar(id){
  const c=(S.friendAll||[]).find(x=>x.id===id);if(!c)return;
  detailId=null;detailSmoke=null;
  const f=friendOf(c.uid||S.friendView),who=f.name||"@"+f.tag;
  fDetail={...c};delete fDetail.id;delete fDetail.uid;delete fDetail.photo;
  const name=(c.brand||"")+(c.line?" "+c.line:"");
  const notes=(S.friendSmokes||[]).filter(s=>s.cigarId===id).sort(byDate);
  const r=fRatingOf(id),ag=c.wish?null:ageInfo(c),purl=c.photo&&S.photoUrls[c.photo];
  const fl=notes.filter(s=>s.flavors&&Object.keys(s.flavors).length);
  const avgF={};if(fl.length)FLAVORS.forEach(([k])=>{avgF[k]=fl.reduce((a,s)=>a+(s.flavors[k]||0),0)/fl.length});
  const facts=[["Bestand",c.wish?"Wunschliste · "+(c.wantQty||1)+" gewünscht":(c.qty||0)+" Stück"],["Format",c.format],["Maße",c.length&&c.ring?c.length+" mm × "+c.ring:""],["Herkunft",c.country],["Stärke",c.strength],["Deckblatt",c.wrapper],["Banderole",isHex(c.band)?"":c.band],["Preis",c.price?eur(c.price):""],["Gekauft",c.bought?fmtD(c.bought)+(c.shop?" · "+c.shop:""):c.shop],["Reifung",ag?ag.txt.replace("seit","liegt seit"):""]].filter(x=>x[1]);
  $("detailBody").innerHTML=`
    <div class="dhero">${purl?`<img class="dphoto" src="${esc(purl)}" alt="">`:""}<div class="dcig">${cigarHTML(c,Math.max(170,c.length||0))}</div></div>
    <div class="dhead"><div><h2>${esc(name)}</h2><p class="muted">${c.wish?"Auf der Wunschliste":"Im Humidor"} von ${esc(who)}</p></div>${r?`<div class="total">${stars(r)}<b>${fmt1(r)}</b></div>`:""}</div>
    <dl class="facts">${facts.map(([k,v])=>`<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>
    ${c.notes?`<p class="dnotes">${esc(c.notes)}</p>`:""}
    ${fl.length?`<h3 class="sect">Geschmacksprofil</h3>${radarSVG(avgF)}`:""}
    ${notes.length?`<h3 class="sect">Rauchnotizen von ${esc(who)} <small class="muted">(${notes.length})</small></h3>${smokeCardsHTML(notes,true)}`:""}
    <div class="acts dacts"><div><button type="button" class="btn" data-d="fwish">Auf meine Wunschliste</button></div><div><button type="button" class="btn pri" data-d="close">Schließen</button></div></div>`;
  if(!$("dDetail").open)$("dDetail").showModal();$("dDetail").scrollTop=0;requestAnimationFrame(()=>{$("dDetail").scrollTop=0});
}
function openFriendSmoke(id){
  const s=(S.friendSmokes||[]).find(x=>x.id===id);if(!s)return;
  detailId=null;detailSmoke=null;
  const pool=S.friendAll||[],c=smokeCigar(s,pool),name=(s.brand||"")+(s.line?" "+s.line:""),p=smokePrice(s,pool);
  const f=friendOf(s.uid),who=f.name||"@"+f.tag;
  const linked=s.cigarId&&pool.some(x=>x.id===s.cigarId);
  fDetail={...c,brand:s.brand,line:s.line,strength:s.strength,price:p||null,country:smokeCountry(s)};
  const sc=s.scores||{};
  const scoreRows=SCORES.filter(([k])=>sc[k]).map(([k,l])=>`<div class="hb"><span>${esc(l)}</span><div class="tr"><span style="width:${(sc[k]/5*100).toFixed(0)}%"></span></div><em>${fmtR(sc[k])}</em></div>`).join("");
  const facts=[["Format",s.format||c.format],["Maße",c.length&&c.ring?c.length+" mm × "+c.ring:""],["Herkunft",smokeCountry(s)],["Stärke",s.strength],["Deckblatt",c.wrapper],["Banderole",isHex(c.band)?"":c.band],["Dauer",s.duration?s.duration+" Min.":""],["Schnitt",s.cut],["Preis",p?eur(p):""],["Getränk",s.drink]].filter(x=>x[1]);
  const fl=s.flavors&&Object.keys(s.flavors).length;
  const me=S.user&&S.user.id,withMe=(s.with||[]).includes(me);
  $("detailBody").innerHTML=`
    <div class="dhero"><div class="dcig">${cigarHTML(c,Math.max(170,c.length||0))}</div></div>
    <div class="dhead"><div><h2>${esc(name)}</h2><p class="muted">Rauchnotiz von ${esc(who)} · ${esc(fmtD(s.date))}${withMe?" · mit dir":""}</p></div>${s.rating?`<div class="total">${stars(s.rating)}<b>${fmt1(s.rating)}</b></div>`:""}</div>
    <dl class="facts">${facts.map(([k,v])=>`<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>
    ${scoreRows?`<h3 class="sect">Bewertung</h3><div class="dscores">${scoreRows}</div>`:""}
    ${fl?`<h3 class="sect">Geschmacksprofil</h3>${radarSVG(s.flavors)}`:""}
    ${s.notes?`<h3 class="sect">Notizen</h3><p class="dnotes">${esc(s.notes)}</p>`:""}
    <div class="acts dacts"><div>${linked?`<button type="button" class="btn" data-d="fcig" data-id="${esc(s.cigarId)}">Zur Zigarre</button>`:""}${myJointOf(s)?`<button type="button" class="btn" data-d="fjcmp" data-id="${esc(s.id)}">Bewertung vergleichen</button>`:""}<button type="button" class="btn" data-d="fwish">Auf meine Wunschliste</button></div><div><button type="button" class="btn pri" data-d="close">Schließen</button></div></div>`;
  if(!$("dDetail").open)$("dDetail").showModal();$("dDetail").scrollTop=0;requestAnimationFrame(()=>{$("dDetail").scrollTop=0});
}
/* ---------- Nachträglich verknüpfen: eigene Rauchnotiz gehört zu der eines Freundes ----------
   Die eigene Notiz merkt sich data.jointOf = {uid, id}; der Freund sieht die Verknüpfung automatisch mit,
   weil beide Seiten in jointPartners() in beide Richtungen gesucht werden. */
let linkSmoke=null;
function linkCandidates(s){
  const day=x=>new Date(x||0).getTime()/864e5,bk=norm(s.brand)+"|"+norm(s.line);
  return(S.friendSmokes||[]).map(x=>({x,sc:((norm(x.brand)+"|"+norm(x.line))===bk?0:60)+Math.min(Math.abs(day(x.date)-day(s.date)),365)})).sort((a,b)=>a.sc-b.sc).slice(0,40).map(o=>o.x);
}
function openLink(s){
  linkSmoke=s.id;const list=linkCandidates(s),cur=s.jointOf&&s.jointOf.id;
  const isOn=x=>x.id===cur||(x.jointOf&&x.jointOf.id===s.id);
  $("linkBody").innerHTML=`<h2>Gemeinsam geraucht</h2><p class="muted">Wähle die Rauchnotiz deines Freundes, die zu deiner gehört. Danach seht ihr beide die Bewertung des anderen.</p>`+
    (list.length?`<ul class="plist feed linklist">`+list.map(x=>{const f=friendOf(x.uid),u=f.avatar&&S.photoUrls[f.avatar],name=(x.brand||"")+(x.line?" "+x.line:"");
      return`<li class="friend ${isOn(x)?"on":""}" data-link="${esc(x.id)}" tabindex="0"><div class="person"><div class="pav">${u?`<img src="${esc(u)}" alt="">`:esc(initials(f.name||f.tag)||"?")}</div><div class="pname"><b title="${esc(name)}">${esc(name)}</b><small>${esc(f.name||"@"+f.tag)} · ${esc(fmtD(x.date))}</small></div><div class="frate">${isOn(x)?'<small class="linked">verknüpft</small>':x.rating?stars(x.rating)+` <small>${fmt1(x.rating)}</small>`:""}</div></div></li>`}).join("")+`</ul>`
    :`<div class="empty">Deine Freunde haben noch keine Rauchnotizen.</div>`)+
    `<div class="acts"><span>${cur?'<button type="button" class="btn" data-unlink>Verknüpfung lösen</button>':""}</span><div><button type="button" class="btn" data-lclose>Abbrechen</button></div></div>`;
  $("dLink").showModal();$("dLink").scrollTop=0;
}
async function setLink(s,x){
  const d={...s};delete d.id;
  if(x){d.jointOf={uid:x.uid,id:x.id};d.with=[...new Set([...(d.with||[]),x.uid])]}else d.jointOf=null;
  d.updatedAt=Date.now();
  try{await DB.save("smokes",s.id,d);await refresh();toast(x?"Verknüpft":"Verknüpfung gelöst");openSmokeDetail(s.id)}catch(err){fail(err)}
}
function setupLink(){
  const go=e=>{
    const s=S.smokes.find(x=>x.id===linkSmoke);
    if(e.target===$("dLink")||e.target.closest("[data-lclose]")){$("dLink").close();if(s)openSmokeDetail(s.id);return}
    if(!s)return;
    if(e.target.closest("[data-unlink]")){$("dLink").close();setLink(s,null);return}
    const li=e.target.closest("[data-link]");if(!li)return;
    const x=(S.friendSmokes||[]).find(y=>y.id===li.dataset.link);if(!x)return;
    $("dLink").close();setLink(s,x);
  };
  $("dLink").addEventListener("click",go);
  $("dLink").addEventListener("keydown",e=>{if((e.key==="Enter"||e.key===" ")&&e.target.matches("[data-link]")){e.preventDefault();go(e)}});
}
/* ---------- Empfehlen ---------- */
let recCigar=null;
function openRec(c){
  recCigar=c;$("r-what").textContent=(c.brand||"")+(c.line?" "+c.line:"");$("r-err").textContent="";$("r-msg").value="";
  $("r-to").innerHTML=S.friends.map(f=>`<option value="${esc(f.id)}">${esc(f.name||"@"+f.tag)}</option>`).join("");
  $("dRec").showModal();
}
function setupRec(){
  $("fRec").onsubmit=async e=>{
    e.preventDefault();const c=recCigar;if(!c)return;
    const data={brand:c.brand,line:c.line,format:c.format,shape:c.shape,length:c.length,ring:c.ring,wrapper:c.wrapper,band:c.band,country:c.country,strength:c.strength,price:c.price,rating:ratingOf(c.id)||null,message:$("r-msg").value.trim(),from:profile().name||profile().tag||""};
    const {error}=await sb.from("recommendations").insert({to_user:$("r-to").value,data});
    if(error){$("r-err").textContent=/relation|does not exist|schema/i.test(error.message)?"Empfehlungen sind noch nicht eingerichtet (supabase/freunde-feed.sql).":"Senden hat nicht geklappt ("+error.message+").";return}
    $("dRec").close();toast("Empfehlung gesendet");
  };
}
function toast(t){const d=document.createElement("div");d.className="toast";d.textContent=t;document.body.appendChild(d);setTimeout(()=>d.classList.add("out"),1800);setTimeout(()=>d.remove(),2400)}
/* ---------- Rauch-Effekt ---------- */
function smokePuff(){
  if(matchMedia("(prefers-reduced-motion: reduce)").matches)return;
  const d=document.createElement("div");d.className="puff";d.setAttribute("aria-hidden","true");
  d.innerHTML='<svg viewBox="0 0 120 220"><path d="M60 210 C40 170 80 150 60 110 C42 75 78 55 62 15"/><path d="M52 210 C30 175 66 160 46 118 C30 85 58 70 44 35"/><path d="M68 210 C88 172 56 150 78 112 C96 80 70 60 84 28"/></svg>';
  document.body.appendChild(d);setTimeout(()=>d.remove(),4200);
}
/* Gut bewertete Zigarre (ab 4 Sternen) nur noch 1× im Humidor: Hinweis mit „Auf Wunschliste“ */
const LOW_KEY="hum-lowhide";
const lowHidden=()=>{try{return JSON.parse(localStorage.getItem(LOW_KEY)||"[]")}catch(e){return[]}};
const lowKey=c=>c.id+":"+(c.updatedAt||0);
function lowStock(){
  const hid=lowHidden(),k=x=>norm((x.brand||"")+" "+(x.line||""));
  return inStock().filter(c=>c.qty===1).map(c=>({c,r:ratingOf(c.id)})).filter(x=>x.r>=4&&!hid.includes(lowKey(x.c))&&!wishList().some(w=>k(w)===k(x.c))).sort((a,b)=>b.r-a.r);
}
function lowStockHTML(){
  const l=lowStock();if(!l.length)return"";
  return`<section class="lowbox" aria-label="Fast aufgebraucht">`+l.slice(0,3).map(({c,r})=>{const n=(c.brand||"")+(c.line?" "+c.line:"");return`<div class="lowrow"><div class="lowtxt"><b>Nur noch eine ${esc(n)}</b><small>${stars(r)} ${fmt1(r)} · eine deiner besten</small></div><div class="lowbtns"><button class="btn sm pri" data-act="lowWish" data-id="${esc(c.id)}">Auf Wunschliste</button><button class="btn sm" data-act="lowHide" data-id="${esc(c.id)}" aria-label="Hinweis ausblenden">Später</button></div></div>`}).join("")+`</section>`;
}
function renderHumidor(){
  const seg0=`<div class="seg subseg" role="group" aria-label="Ansicht"><button class="segb ${S.humView==="wish"?"":"on"}" data-hv="stock">Humidor</button><button class="segb ${S.humView==="wish"?"on":""}" data-hv="wish">Wunschliste${wishList().length?` <small>${wishList().length}</small>`:""}</button></div>`;
  const seg=`<div class="humbar">${seg0}${S.humView==="wish"?"":`<div class="seg subseg" role="group" aria-label="Darstellung"><button class="segb ${S.boxView?"":"on"}" data-bv="0">Karten</button><button class="segb ${S.boxView?"on":""}" data-bv="1">Humidor</button></div>`}</div>`;
  if(S.humView==="wish"){const w=wishList().filter(match).sort(byName);return seg+(w.length?cardsHTML(w,false,true):`<div class="empty"><h2>Die Wunschliste ist leer</h2><p class="muted">Hier landen Zigarren, die du noch kaufen oder probieren möchtest.</p><button class="btn pri" data-act="addWish">+ Wunsch</button></div>`)}
  if(!inStock().length)return seg+`<div class="empty">${cigarHTML({length:124,ring:50,wrapper:"Colorado"},124*1.6)}<h2>Der Humidor ist leer</h2><p class="muted">Leg deine erste Zigarre an, mit Marke, Format und Anzahl.</p><button class="btn pri" data-act="addCigar">+ Erste Zigarre</button></div>`;
  const list=inStock().filter(match).map(c=>({...c,_r:ratingOf(c.id)})).filter(passesFilter);
  list.sort(SORTS[S.sort]||SORTS.brand);
  if(!list.length)return seg+`<div class="empty"><h2>Keine Treffer</h2><p class="muted">Zu deiner Suche oder deinen Filtern passt nichts.</p><button class="btn" data-act="clearFilter">Suche und Filter zurücksetzen</button></div>`;
  return seg+(S.q||filterCount()?"":lowStockHTML())+(S.boxView?boxHTML(list):cardsHTML(list));
}
/* Kistenansicht: der Humidor als Zigarrenkiste, je Zigarre ein Fach mit so vielen Zigarren wie vorhanden (max. 6 gezeichnet) */
/* Humidor-Ansicht: offener Humidor leicht von oben, Deckel hinten aufgeklappt, innen Zedernholz.
   Jede Sorte liegt als Reihe nebeneinander; Antippen hebt die oberste Zigarre heraus und zeigt das Datenblatt. */
function boxHTML(list){
  const maxL=Math.max(...list.map(c=>c.length||140)),total=list.reduce((a,c)=>a+(c.qty||0),0);
  return`<div class="hum3d"><div class="hum">
  <div class="hum-lid"><div class="hum-lid-in"><div class="hygro" aria-hidden="true"><i></i></div><div class="plate">Mein Humidor<small>${total} ${total===1?"Zigarre":"Zigarren"}</small></div></div></div>
  <div class="hum-box"><div class="hum-tray">`+list.map(c=>{
    const q=c.qty||0,n=Math.min(q,8),name=(c.brand||"")+(c.line?" "+c.line:"");
    return`<div class="hslot"><button type="button" class="hstack" data-act="boxPick" data-id="${esc(c.id)}" aria-label="${esc(name+", "+q+" Stück")}">${Array.from({length:n},(_,i)=>`<div class="hc">${cigarHTML({...c,id:String(c.id)+"#"+i},maxL)}</div>`).join("")}</button><div class="htag"><b title="${esc(name)}">${esc(name)}</b><span>${q}×</span></div></div>`;
  }).join("")+`</div></div></div></div>`;
}
/* Zigarre aus dem Humidor nehmen: anheben, leicht drehen, zur Mitte schweben, dann Datenblatt */
function liftOut(el,then){
  if(!el||matchMedia("(prefers-reduced-motion: reduce)").matches){then();return}
  const r=el.getBoundingClientRect(),g=el.cloneNode(true);g.className="liftghost";
  Object.assign(g.style,{left:r.left+"px",top:r.top+"px",width:r.width+"px",height:r.height+"px"});
  document.body.appendChild(g);el.style.visibility="hidden";
  const dx=innerWidth/2-(r.left+r.width/2),dy=innerHeight*.32-(r.top+r.height/2),sc=Math.min(2.2,innerWidth*.7/r.width);
  g.animate([{transform:"none",filter:"drop-shadow(0 2px 1.5px rgba(0,0,0,.45))"},
    {transform:"translateY(-18px) rotate(-3deg) scale(1.06)",filter:"drop-shadow(0 16px 12px rgba(0,0,0,.5))",offset:.4},
    {transform:`translate(${dx}px,${dy}px) scale(${sc})`,filter:"drop-shadow(0 26px 18px rgba(0,0,0,.4))",opacity:0}],
    {duration:750,easing:"cubic-bezier(.35,.6,.3,1)",fill:"forwards"});
  setTimeout(()=>{then();setTimeout(()=>{g.remove();el.style.visibility=""},250)},620);
}
/* Einheitliche Kästen: jede Karte hat feste Höhe und feste Zeilen; zu lange Texte enden mit „…“ */
function cardsHTML(list,ro,wish){
  const maxL=Math.max(180,...list.map(c=>c.length||0));
  return`<div class="cards">`+list.map(c=>{
    if(c._r===undefined)c={...c,_r:ratingOf(c.id)};
    const name=(c.brand||"")+(c.line?" "+c.line:"");
    const dims=wish?[c.format,c.shop].filter(Boolean).join(" · "):[c.format,c.strength].filter(Boolean).join(" · ");
    const purl=c.photo&&S.photoUrls[c.photo];
    const ag=!wish&&!ro?ageInfo(c):null;
    const sub=[c.country,ag?ag.txt:""].filter(Boolean).join(" · ");
    return`<article class="ccard ${ro?"ro":""}" tabindex="0" ${ro?`data-fr="fcig"`:`data-act="editCigar"`} data-id="${esc(c.id)}">
      <div class="ctop">${purl?`<img class="cthumb" src="${esc(purl)}" alt="" loading="lazy">`:""}<div class="cname"><b title="${esc(name)}">${esc(name)}</b><small>${esc(sub)||"&nbsp;"}</small></div>${wish?`<div class="qty wq">${c.wantQty||1}×<small>${c.price?esc(eur(c.price)):"&nbsp;"}</small></div>`:`<div class="qty">${c.qty||0}<small>${ag&&ag.ready?`<span class="ripe">reif</span>`:"&nbsp;"}</small></div>`}</div>
      <div class="tray">${cigarHTML(c,maxL)}</div>
      <div class="cfoot"><div class="cmeta"><div class="dim">${esc(dims)||"&nbsp;"}</div><div class="rate">${c._r?stars(c._r):"&nbsp;"}</div></div>${ro?"":wish?`<button class="btn sm pri" data-act="bought" data-id="${esc(c.id)}">Gekauft</button>`:`<button class="btn sm" data-act="smoke" data-id="${esc(c.id)}" ${c.qty>0?"":"disabled"}>Geraucht</button>`}</div>
    </article>`}).join("")+`</div>`;
}
function renderLog(){
  if(!S.smokes.length)return jointHTML()+`<div class="empty"><h2>Noch keine Rauchnotizen</h2><p class="muted">Halte fest, was du geraucht hast und wie sie dir geschmeckt hat.</p><button class="btn pri" data-act="addSmoke">+ Rauchnotiz</button></div>`;
  const list=S.smokes.filter(match).map(smokeRow).filter(c=>passesFilter(c,S.logFilter));
  list.sort(LOG_SORTS[S.logSort]||LOG_SORTS.new);
  const jt=jointHTML();
  if(!list.length)return jt+`<div class="empty"><h2>Keine Treffer</h2><p class="muted">Zu deiner Suche oder deinen Filtern passt nichts.</p><button class="btn" data-act="clearFilter">Suche und Filter zurücksetzen</button></div>`;
  return jt+smokeCardsHTML(list);
}
function smokeCardsHTML(list,ro){
  const pool=ro?S.friendAll:null;
  const maxL=Math.max(180,...list.map(s=>smokeCigar(s,pool).length||0));
  return `<div class="cards">`+list.map(s=>{
    const name=(s.brand||"")+(s.line?" "+s.line:"");
    const sp=smokePrice(s,pool);const meta=[s.format,s.duration?s.duration+" Min.":"",sp?eur(sp):"",s.cut,s.drink?"mit "+s.drink:"",ro?"":withNames(s)].filter(Boolean).join(" · ");
    const fl=s.flavors&&Object.keys(s.flavors).length;
    return `<article class="ccard lcard ${fl?"hasw":""} ${ro?"ro":""}" tabindex="0" ${ro?`data-fr="fsmoke"`:`data-act="editSmoke"`} data-id="${esc(s.id)}">
      <div class="ctop"><div class="cname"><b title="${esc(name)}">${esc(name)}</b><small>${esc(fmtD(s.date))}</small></div>${fl?`<div class="lwheel">${radarSVG(s.flavors,{labels:false})}</div>`:""}</div>
      <div class="rate">${s.rating?stars(s.rating)+` <small>${fmt1(s.rating)}</small>`:"&nbsp;"}</div>
      <div class="dim">${esc(meta)||"&nbsp;"}</div>
      <p class="lnotes">${esc(s.notes||"")}</p>
      <div class="tray ltray">${cigarHTML(smokeCigar(s,pool),maxL)}</div>
    </article>`}).join("")+`</div>`;
}
// Zigarrendaten einer Notiz (eigene Angaben, sonst aus dem Humidor, sonst aus dem Format)
function smokeCigar(s,pool){const c=(pool||S.cigars).find(x=>x.id===s.cigarId)||{};const o={};["format","shape","length","ring","wrapper","band","bandAccent","band2Color","bandPos","band2Pos","bandText","band2Text","bandW","band2Accent","band2W","band3Color","band3Accent","band3Text","band3Pos","band3W","country"].forEach(k=>o[k]=s[k]||c[k]||"");o.band2=s.band2!=null?s.band2:!!c.band2;o.band2Plain=s.band2Plain!=null?s.band2Plain:!!c.band2Plain;["bandPlain","band3","band3Plain","bandFlip"].forEach(k=>o[k]=s[k]!=null?s[k]:!!c[k]);if(!o.length){const f=FORMATS.find(x=>x[0]===o.format);if(f&&f[1]){o.length=f[1];o.ring=o.ring||f[2]}}return o}
// Preis einer Rauchnotiz: eigener Preis, sonst Preis der Zigarre im Humidor
function smokePrice(s,pool){if(s.price!=null&&s.price!=="")return +s.price||0;const c=(pool||S.cigars).find(x=>x.id===s.cigarId);return c&&c.price?+c.price:0}
function smokeCountry(s){const c=smokeCigar(s).country;if(c)return c;const b=BRANDS.find(x=>norm(x[0])===norm(s.brand));return b?b[1]:""}
function bars(title,rows,fmt,cls){
  if(!rows.length)return"";const m=Math.max(...rows.map(r=>r[1]));
  return`<div class="card ${cls||""}"><h3>${title}</h3>`+rows.map(r=>`<div class="hb"><span>${esc(r[0])}</span><div class="tr"><span style="width:${(r[1]/m*100).toFixed(1)}%"></span></div><em>${esc(fmt?fmt(r[1]):r[1])}</em></div>`).join("")+`</div>`;
}
function renderStats(){
  if(S.q.trim()&&(S.cigars.length||S.smokes.length))return statSearchHTML(S.q.trim());
  if(!S.cigars.length&&!S.smokes.length)return`<div class="empty"><h2>Noch keine Statistik</h2><p class="muted">Sobald Zigarren im Humidor liegen oder du Rauchnotizen schreibst, siehst du hier deine Auswertungen.</p><button class="btn pri" data-act="addCigar">+ Erste Zigarre</button></div>`;
  const md=mapMode,seg=`<div class="seg subseg statseg" role="group" aria-label="Statistik für"><button class="segb ${md==="stock"?"on":""}" data-mapmode="stock">Humidor</button><button class="segb ${md==="smoked"?"on":""}" data-mapmode="smoked">Geraucht</button><button class="segb ${md==="wish"?"on":""}" data-mapmode="wish">Wunschliste${wishList().length?` <small>${wishList().length}</small>`:""}</button></div>`;
  const cv=countryHTML(),yr=yearHTML();
  if(md==="wish")return yr+seg+wishStatsHTML(cv);
  const stock={};S.cigars.forEach(c=>{if(!c.wish&&c.qty>0)stock[c.brand]=(stock[c.brand]||0)+c.qty});
  const smk={};S.smokes.forEach(s=>{if(s.brand)smk[s.brand]=(smk[s.brand]||0)+1});
  const sm=md==="smoked";
  const brandCard=sm?donutCard("Geraucht nach Marke",smk,"geraucht"):donutCard("Bestand nach Marke",stock,"im Humidor");
  return yr+seg+`<div class="stats-top">${cv.card}${brandCard}</div>${cv.view}`+(sm?podiumHTML():"")+`<div class="stats">`+spentCard()+(sm?"":ripeCard())+reorderCard()+(sm?flavorStatsHTML()+countryRatingCard():"")+storageCard()+(sm?monthCard():"")+`</div>`;
}
/* Geraucht pro Monat: Säulen ab dem Monat der ersten Notiz (höchstens 12 Monate) */
function monthCard(){
  const ds=S.smokes.map(s=>(s.date||"").slice(0,7)).filter(Boolean).sort();if(!ds.length)return"";
  const now=new Date(),mn=["Jan","Feb","Mär","Apr","Mai","Jun","Jul","Aug","Sep","Okt","Nov","Dez"],keys=[];
  for(let i=11;i>=0;i--){const d=new Date(now.getFullYear(),now.getMonth()-i,1),k=d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0");if(k>=ds[0])keys.push(k)}
  if(!keys.length)return"";
  const cnt={};ds.forEach(k=>cnt[k]=(cnt[k]||0)+1);const max=Math.max(1,...keys.map(k=>cnt[k]||0));
  return`<div class="card monthcard"><h3>Geraucht pro Monat</h3><div class="cols" style="--n:${keys.length}">`+keys.map(k=>{const v=cnt[k]||0;return`<div class="col" title="${mn[+k.slice(5)-1]} ${k.slice(0,4)}: ${v}"><em>${v||""}</em><span class="bar"><i style="height:${(v/max*100).toFixed(1)}%"></i></span><small>${mn[+k.slice(5)-1]}${k.slice(5)==="01"||k===keys[0]?" "+k.slice(2,4):""}</small></div>`}).join("")+`</div></div>`;
}
/* Suche in der Statistik: alles zu einer Marke oder Serie auf einen Blick */
function statSearchHTML(q){
  const nq=norm(q),hit=o=>norm([o.brand,o.line,o.country].filter(Boolean).join(" ")).includes(nq);
  const sm=S.smokes.filter(s=>hit({...s,country:smokeCountry(s)})).sort(byDate),st=inStock().filter(hit).sort(byName),wi=wishList().filter(hit).sort(byName);
  if(!sm.length&&!st.length&&!wi.length)return`<div class="empty"><h2>Nichts zu „${esc(q)}“</h2><p class="muted">Such nach einer Marke, einer Serie oder einem Land.</p><button class="btn" data-act="clearFilter">Suche zurücksetzen</button></div>`;
  const rated=sm.filter(s=>s.rating),avg=rated.length?rated.reduce((a,s)=>a+s.rating,0)/rated.length:0;
  const spent=sm.reduce((a,s)=>a+smokePrice(s),0),dur=sm.filter(s=>s.duration),best=rated.slice().sort((a,b)=>b.rating-a.rating)[0];
  const last=sm.find(s=>s.date);
  const fig=(v,l)=>`<div class="sfig"><b>${v}</b><span>${l}</span></div>`;
  const head=`<section class="card ssum"><h3>„${esc(q)}“</h3><div class="sfigs">${fig(sm.length,"geraucht")}${avg?fig(fmt1(avg)+" ★","Ø Bewertung"):""}${fig(st.reduce((a,c)=>a+(c.qty||0),0),"im Humidor")}${wi.length?fig(wi.length,"auf Wunschliste"):""}${spent?fig(esc(eur(spent)),"ausgegeben"):""}${dur.length?fig(Math.round(dur.reduce((a,s)=>a+ +s.duration,0)/dur.length)+" Min.","Ø Dauer"):""}</div>${best||last?`<p class="ksub">${best?`Am besten: <b>${esc((best.brand||"")+(best.line?" "+best.line:""))}</b> mit ${fmt1(best.rating)} ★`:""}${best&&last?" · ":""}${last?`zuletzt am ${esc(fmtD(last.date))}`:""}</p>`:""}</section>`;
  const fl=sm.filter(s=>s.flavors&&Object.keys(s.flavors).length),avgF={};
  if(fl.length)FLAVORS.forEach(([k])=>{avgF[k]=fl.reduce((a,s)=>a+(s.flavors[k]||0),0)/fl.length});
  return head+(fl.length?`<div class="stats"><div class="card"><h3>Geschmacksprofil</h3>${radarSVG(avgF)}</div></div>`:"")
    +(sm.length?`<h3 class="sect">Rauchnotizen <small class="muted">(${sm.length})</small></h3>${smokeCardsHTML(sm)}`:"")
    +(st.length?`<h3 class="sect">Im Humidor</h3>${cardsHTML(st)}`:"")
    +(wi.length?`<h3 class="sect">Auf der Wunschliste</h3>${cardsHTML(wi,false,true)}`:"");
}
/* Jahresrückblick: im Dezember für das laufende Jahr, im Januar für das Vorjahr */
function yearHTML(){
  const now=new Date(),m=now.getMonth();if(m!==11&&m!==0)return"";
  const y=String(m===11?now.getFullYear():now.getFullYear()-1),sm=S.smokes.filter(s=>(s.date||"").startsWith(y));
  if(!sm.length)return"";
  const nm=s=>(s.brand||"")+(s.line?" "+s.line:"");
  const cnt=f=>{const o={};sm.forEach(s=>{const k=f(s);if(k)o[k]=(o[k]||0)+1});return Object.entries(o).sort((a,b)=>b[1]-a[1])[0]};
  const g={};sm.filter(s=>s.rating).forEach(s=>{const k=norm(nm(s));(g[k]=g[k]||{n:nm(s),r:[]}).r.push(s.rating)});
  const fav=Object.values(g).map(e=>({n:e.n,r:e.r.reduce((a,b)=>a+b,0)/e.r.length,c:e.r.length})).sort((a,b)=>b.r-a.r||b.c-a.c)[0];
  const brand=cnt(s=>s.brand),land=cnt(s=>smokeCountry(s)),mon=cnt(s=>(s.date||"").slice(5,7));
  const spent=sm.reduce((a,s)=>a+smokePrice(s),0),mins=sm.reduce((a,s)=>a+(+s.duration||0),0);
  const MN=["Januar","Februar","März","April","Mai","Juni","Juli","August","September","Oktober","November","Dezember"];
  const it=(l,v,sub)=>v?`<div class="yit"><span>${l}</span><b>${v}</b>${sub?`<small>${sub}</small>`:""}</div>`:"";
  return`<section class="card yearcard"><div class="yhead"><span class="ykick">Dein Jahr</span><h3>${y}</h3></div><div class="ybig"><div><b>${sm.length}</b><span>${sm.length===1?"Zigarre":"Zigarren"} geraucht</span></div>${spent?`<div><b>${esc(eur(spent))}</b><span>verraucht</span></div>`:""}${mins>=60?`<div><b>${Math.round(mins/60)} Std.</b><span>Rauchzeit</span></div>`:""}</div><div class="ygrid">`
    +it("Lieblingszigarre",fav&&esc(fav.n),fav&&`${fmt1(fav.r)} ★`)+it("Häufigste Marke",brand&&esc(brand[0]),brand&&brand[1]+"×")+it("Häufigstes Land",land&&esc(land[0]),land&&land[1]+"×")+it("Stärkster Monat",mon&&MN[+mon[0]-1],mon&&mon[1]+(mon[1]===1?" Zigarre":" Zigarren"))
    +`</div></section>`;
}
/* Wunschliste: was fehlt noch, was kostet es, woher kommt es */
function wishStatsHTML(cv){
  const w=wishList();
  if(!w.length)return`<div class="empty"><h2>Die Wunschliste ist leer</h2><p class="muted">Merk dir Zigarren, die du noch probieren willst. Hier siehst du dann, was sie kosten und woher sie kommen.</p><button class="btn pri" data-act="addWish">+ Wunsch</button></div>`;
  const nm=c=>c.brand+(c.line?" "+c.line:"");
  const n=w.reduce((a,c)=>a+(c.wantQty||1),0),priced=w.filter(c=>c.price),cost=priced.reduce((a,c)=>a+(c.wantQty||1)*c.price,0);
  const br={};w.forEach(c=>{if(c.brand)br[c.brand]=(br[c.brand]||0)+(c.wantQty||1)});
  const kpi=`<div class="card kpi"><h3>Wunschliste</h3><div class="kbig">${w.length} ${w.length===1?"Sorte":"Sorten"}</div><p class="ksub">zusammen <b>${n} Stück</b></p>${priced.length?`<p class="ksub">kostet etwa <b>${esc(eur(cost))}</b>${priced.length<w.length?` (${w.length-priced.length} ohne Preis)`:""}</p>`:""}</div>`;
  const dear=priced.slice().sort((a,b)=>b.price-a.price).slice(0,5);
  const dearC=dear.length?`<div class="card"><h3>Teuerste Wünsche</h3><ol class="rank">`+dear.map(c=>`<li><span class="rn" title="${esc(nm(c))}">${esc(nm(c))}</span><span class="rv">${esc(eur(c.price))}${(c.wantQty||1)>1?" × "+c.wantQty:""}</span></li>`).join("")+`</ol></div>`:"";
  const tried=w.map(c=>{const k=norm(nm(c)),r=S.smokes.filter(s=>s.rating&&norm((s.brand||"")+(s.line?" "+s.line:""))===k);return r.length?{c,r:r.reduce((a,s)=>a+s.rating,0)/r.length,n:r.length}:null}).filter(Boolean).sort((a,b)=>b.r-a.r);
  const triedC=`<div class="card"><h3>Schon probiert</h3>`+(tried.length?`<ul class="rank">`+tried.slice(0,6).map(t=>`<li><span class="rn" title="${esc(nm(t.c))}">${esc(nm(t.c))}</span><span class="rv">${stars(t.r)} · ${t.n}×</span></li>`).join("")+`</ul>`:`<p class="ksub">Noch keiner deiner Wünsche steht im Tagebuch.</p>`)+`</div>`;
  const st={};w.forEach(c=>{if(c.strength)st[c.strength]=(st[c.strength]||0)+1});
  const order=["Mild","Mild bis mittel","Mittel","Mittel bis kräftig","Kräftig"];
  const strC=bars("Stärke",order.filter(k=>st[k]).map(k=>[k,st[k]]),null);
  const sh={};w.forEach(c=>{if(c.shop)sh[c.shop]=(sh[c.shop]||0)+1});
  const shopC=bars("Wo kaufen?",Object.entries(sh).sort((a,b)=>b[1]-a[1]).slice(0,6),null);
  return`<div class="stats-top">${cv.card}${donutCard("Wünsche nach Marke",br,"gewünscht")}</div>${cv.view}<div class="stats">${kpi}${triedC}${dearC}${strC}${shopC}</div>`;
}
/* Top 3 als Podest: Durchschnitt je Zigarre (Marke + Serie), Bild aus der best bewerteten Notiz */
function podiumHTML(){
  const g={};S.smokes.filter(s=>s.rating).forEach(s=>{const k=norm((s.brand||"")+" "+(s.line||""));(g[k]=g[k]||[]).push(s)});
  const top=Object.values(g).map(l=>({avg:l.reduce((a,s)=>a+s.rating,0)/l.length,n:l.length,best:l.slice().sort((a,b)=>b.rating-a.rating)[0]})).sort((a,b)=>b.avg-a.avg||b.n-a.n).slice(0,3);
  if(!top.length)return"";
  const maxL=Math.max(...top.map(t=>smokeCigar(t.best).length||140));
  const pos=[[1,"p2"],[0,"p1"],[2,"p3"]];
  return`<section class="card podcard"><h3>Deine Top 3</h3><div class="podium">`+pos.map(([i,cls])=>{const t=top[i];if(!t)return`<div class="pod ${cls} emptypod"></div>`;
    const s=t.best,name=(s.brand||"")+(s.line?" "+s.line:"");
    return`<div class="pod ${cls}"><div class="pcig">${cigarHTML(smokeCigar(s),maxL)}</div><div class="pname" title="${esc(name)}">${esc(name)}</div><div class="pstars">${stars(t.avg)} <small>${fmt1(t.avg)}</small></div><div class="pblock"><span>${i+1}</span></div></div>`}).join("")+`</div></section>`;
}
/* Marken als Ringdiagramm mit Legende */
const DONUT_COLORS=["#b8925a","#7f9c86","#d4b483","#a35d3d","#5d7f6c","#e0c9a0","#8a6a44","#c27a56","#9fb0a5","#6b4c34"];
function donutCard(title,obj,unit){
  let rows=Object.entries(obj).filter(r=>r[1]>0).sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0],"de"));
  if(!rows.length)return`<div class="card brandcard"><h3>${title}</h3><div class="empty">Noch nichts da.</div></div>`;
  if(rows.length>9){const rest=rows.slice(8).reduce((a,r)=>a+r[1],0);rows=rows.slice(0,8).concat([["Weitere",rest]])}
  const total=rows.reduce((a,r)=>a+r[1],0),R=52,C=2*Math.PI*R;let off=0;
  const arcs=rows.map((r,i)=>{const len=r[1]/total*C;const gap=rows.length>1?Math.min(2,len/3):0;const el=`<circle r="${R}" cx="70" cy="70" fill="none" stroke="${DONUT_COLORS[i%DONUT_COLORS.length]}" stroke-width="18" stroke-dasharray="${(len-gap).toFixed(2)} ${(C-len+gap).toFixed(2)}" stroke-dashoffset="${(-off).toFixed(2)}" transform="rotate(-90 70 70)"><title>${esc(r[0])}: ${r[1]}</title></circle>`;off+=len;return el}).join("");
  const legend=rows.map((r,i)=>`<li><i style="background:${DONUT_COLORS[i%DONUT_COLORS.length]}"></i><span class="ln" title="${esc(r[0])}">${esc(r[0])}</span><b>${r[1]}</b><small>${Math.round(r[1]/total*100)} %</small></li>`).join("");
  return`<div class="card brandcard donutcard"><h3>${title}</h3><div class="donutwrap"><svg viewBox="0 0 140 140" class="donut" role="img" aria-label="${esc(title)}"><circle r="${R}" cx="70" cy="70" fill="none" stroke="var(--line)" stroke-width="18"/>${arcs}<text x="70" y="68" text-anchor="middle" class="dn">${total}</text><text x="70" y="86" text-anchor="middle" class="du">${esc(unit)}</text></svg><ul class="legend">${legend}</ul></div></div>`;
}
/* Weitere Statistiken */
const DAY=864e5;
const fmtDays=d=>d<60?Math.round(d)+" Tage":(d/30.4).toFixed(1).replace(".",",")+" Monate";
function countryRatingCard(){
  const g={};S.smokes.filter(s=>s.rating).forEach(s=>{const c=smokeCountry(s);if(c)(g[c]=g[c]||[]).push(s.rating)});
  const rows=Object.entries(g).map(([k,v])=>[k,v.reduce((a,b)=>a+b,0)/v.length]).sort((a,b)=>b[1]-a[1]);
  return bars("Ø Bewertung je Land",rows,v=>fmt1(v)+" ★");
}
function storageCard(){
  const d=S.smokes.map(s=>{const c=S.cigars.find(x=>x.id===s.cigarId);if(!c||!c.bought||!s.date)return null;const days=(new Date(s.date)-new Date(c.bought))/DAY;return days>=0?{days,name:(c.brand||"")+(c.line?" "+c.line:"")}:null}).filter(Boolean);
  if(!d.length)return"";
  const avg=d.reduce((a,x)=>a+x.days,0)/d.length,max=d.slice().sort((a,b)=>b.days-a.days)[0];
  return`<div class="card kpi"><h3>Lagerdauer</h3><div class="kbig">Ø ${fmtDays(avg)}</div><p class="ksub">Am längsten: <b>${esc(max.name)}</b> · ${fmtDays(max.days)}</p></div>`;
}
function spentCard(){
  if(mapMode!=="smoked")return"";
  const p=S.smokes.map(s=>smokePrice(s)).filter(x=>x>0);if(!p.length)return"";
  const sum=p.reduce((a,b)=>a+b,0),y=String(new Date().getFullYear());
  const sy=S.smokes.filter(s=>(s.date||"").startsWith(y)).reduce((a,s)=>a+smokePrice(s),0);
  return`<div class="card kpi"><h3>Verraucht</h3><div class="kbig">${esc(eur(sum))}</div><p class="ksub">davon ${y}: <b>${esc(eur(sy))}</b></p><p class="ksub">Ø ${esc(eur(sum/p.length))} pro Zigarre</p></div>`;
}
function ripeCard(){
  const rows=inStock().map(c=>({c,a:ageInfo(c)})).filter(x=>x.a&&x.a.target).sort((x,y)=>(x.a.left||0)-(y.a.left||0)).slice(0,6);
  if(!rows.length)return"";
  return`<div class="card"><h3>Reifung</h3><ul class="rank">`+rows.map(({c,a})=>`<li><span class="rn">${esc(c.brand+(c.line?" "+c.line:""))}</span><span class="rv">${a.ready?'<span class="ripe">reif</span>':"noch "+a.left+" Mon."}</span></li>`).join("")+`</ul></div>`;
}
function reorderCard(){
  const rows=S.cigars.filter(c=>!c.wish).map(c=>({...c,_r:ratingOf(c.id)})).filter(c=>(c.qty||0)<=2&&c._r>=4).sort((a,b)=>b._r-a._r).slice(0,6);
  if(!rows.length)return"";
  return`<div class="card"><h3>Nachkaufen?</h3><ul class="rank">`+rows.map(c=>`<li><span class="rn" title="${esc(c.brand+(c.line?" "+c.line:""))}">${esc(c.brand+(c.line?" "+c.line:""))}</span><span class="rv">${stars(c._r)} · ${(c.qty||0)?"noch "+c.qty:"aufgebraucht"}</span></li>`).join("")+`</ul></div>`;
}
function flavorStatsHTML(){
  const w=S.smokes.filter(s=>s.flavors&&Object.keys(s.flavors).length);if(!w.length)return"";
  const avg={};FLAVORS.forEach(([k])=>{avg[k]=w.reduce((a,s)=>a+(s.flavors[k]||0),0)/w.length});
  return`<div class="card"><h3>Dein Geschmacksprofil</h3>${radarSVG(avg)}</div>`;
}
/* Gelbe Markierung unter dem aktiven Bereich: gleitet beim Wechsel hinüber und dehnt sich dabei kurz (wie beim iPhone) */
let tabPos=null;
function moveTabIndicator(anim){
  const ind=$("tabInd"),b=document.querySelector(`#tabs button[data-tab="${S.tab}"]`);if(!ind||!b||!b.offsetWidth)return;
  const mob=matchMedia("(max-width:760px)").matches,t=mob?b.querySelector(".ti"):b;
  const to={x:b.offsetLeft+(mob?t.offsetLeft:0),y:b.offsetTop+(mob?t.offsetTop:0),w:t.offsetWidth,h:t.offsetHeight};
  ind.style.top=to.y+"px";ind.style.height=to.h+"px";ind.style.width=to.w+"px";ind.style.transform=`translateX(${to.x}px)`;ind.style.opacity=1;
  const from=tabPos;tabPos=to;
  if(!anim||!from||from.x===to.x||!ind.animate||matchMedia("(prefers-reduced-motion:reduce)").matches)return;
  if(ind._a)ind._a.cancel();
  const l=Math.min(from.x,to.x),r=Math.max(from.x+from.w,to.x+to.w),fw=from.w+(r-l-from.w)*.55,right=to.x>from.x;
  const mid={x:right?from.x+(r-l-fw)*.55:to.x+(r-l-fw)*.45,w:fw};
  ind._a=ind.animate([
    {transform:`translateX(${from.x}px) scaleY(1)`,width:from.w+"px"},
    {transform:`translateX(${mid.x}px) scaleY(.86)`,width:mid.w+"px",offset:.42},
    {transform:`translateX(${to.x}px) scaleY(1)`,width:to.w+"px"}
  ],{duration:mob?480:420,easing:"cubic-bezier(.3,.9,.3,1)"});
}
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>moveTabIndicator());
let animNext=true;
function render(){
  renderFigs();
  document.querySelectorAll("#tabs button").forEach(b=>b.setAttribute("aria-selected",b.dataset.tab===S.tab));
  moveTabIndicator(render.tabAnim);render.tabAnim=false;
  $("bar").hidden=S.tab==="friends";$("q").placeholder=S.tab==="stats"?"Marke, Serie oder Land suchen":"Suchen";$("filterBtn").hidden=S.tab!=="humidor"&&S.tab!=="log";
  $("fab").hidden=S.tab==="stats"||S.tab==="friends";
  const fc=filterCount();$("filterBadge").hidden=!fc;$("filterBadge").textContent=fc;$("filterBtn").classList.toggle("on",!!fc);
  $("msg").innerHTML=S.err?`<div class="warn">${esc(S.err)}</div>`:"";
  if(!S.loaded){$("view").innerHTML=`<div class="empty">Lade deine Zigarren …</div>`;return}
  const keepTag=S.tab==="friends"&&$("friendTag")?$("friendTag").value:"";
  $("view").innerHTML=S.tab==="humidor"?renderHumidor():S.tab==="log"?renderLog():S.tab==="friends"?renderFriends():renderStats();
  if(keepTag&&$("friendTag"))$("friendTag").value=keepTag;
  if(S.tab==="stats")drawMap();
  if(animNext&&S.loaded){animNext=false;const v=$("view");v.classList.remove("enter");void v.offsetWidth;v.querySelectorAll(".ccard,.card,.plist>li,.empty").forEach((el,i)=>el.style.setProperty("--i",Math.min(i,10)));v.classList.add("enter");clearTimeout(render._t);render._t=setTimeout(()=>v.classList.remove("enter"),2400)}
}

/* ---------- Herkunftsländer mit Karte (Statistik) ----------
   Karte zeigt nur die eigenen Länder (zoom- und verschiebbar). Je nach Ansicht: Länder im Humidor, im Tagebuch oder auf der Wunschliste. Antippen zeigt die Zigarren. */
const COUNTRY_ISO={"kuba":"192","cuba":"192","dominikanische republik":"214","dom. rep.":"214","dom rep":"214","domrep":"214","dominican republic":"214","nicaragua":"558","honduras":"340","mexiko":"484","mexico":"484","ecuador":"218","brasilien":"076","brazil":"076","costa rica":"188","kanaren":"724","kanarische inseln":"724","spanien":"724","deutschland":"276","usa":"840","vereinigte staaten":"840","panama":"591","peru":"604","indonesien":"360","philippinen":"608","kamerun":"120","jamaika":"388","puerto rico":"630","schweiz":"756","großbritannien":"826","grossbritannien":"826","england":"826","vereinigtes königreich":"826","uk":"826","italien":"380","niederlande":"528","kolumbien":"170","guatemala":"320","dänemark":"208","belgien":"056","el salvador":"222","venezuela":"862","argentinien":"032","china":"156","indien":"356","japan":"392"};
const MAP_LIBS=["https://cdn.jsdelivr.net/npm/d3@7.9.0/dist/d3.min.js","https://cdn.jsdelivr.net/npm/topojson-client@3.1.0/dist/topojson-client.min.js"];
const MAP_DATA="https://cdn.jsdelivr.net/npm/world-atlas@2.0.2/countries-110m.json";
let WORLD=null,mapLoading=null;
const isoOf=name=>COUNTRY_ISO[norm(String(name||"").trim())]||null;
let mapMode="stock";
function countryStock(){
  const m=new Map();
  const add=(n,q)=>{n=(n||"").trim();if(!n)return;const k=norm(n);const e=m.get(k)||{name:n,qty:0,sorts:0,iso:isoOf(n)};e.qty+=q;e.sorts++;m.set(k,e)};
  if(mapMode==="smoked")S.smokes.forEach(s=>add(smokeCountry(s),1));
  else if(mapMode==="wish")wishList().forEach(c=>add(c.country,c.wantQty||1));
  else inStock().forEach(c=>add(c.country,c.qty||0));
  return[...m.values()].sort((a,b)=>b.qty-a.qty||b.sorts-a.sorts);
}
function countryHTML(){
  const md=mapMode,list=countryStock();
  const unit=md==="smoked"?"geraucht":md==="wish"?"gewünscht":"im Humidor";
  const title=md==="smoked"?"Geraucht nach Land":md==="wish"?"Wünsche nach Land":"Humidor nach Land";
  const max=Math.max(1,...list.map(e=>e.qty)),total=list.reduce((a,e)=>a+e.qty,0);
  const rows=list.map(e=>{const on=S.mapCountry&&norm(S.mapCountry)===norm(e.name);return`<button class="crow ${on?"on":""}" data-country="${on?"":esc(e.name)}" aria-pressed="${on}"><span class="cn">${esc(e.name)}</span><span class="tr"><span style="width:${(e.qty/max*100).toFixed(1)}%"></span></span><b>${e.qty}</b><small>${Math.round(e.qty/total*100)} %</small></button>`}).join("");
  const card=`<section class="card countrycard mapcard"><h3>${title}</h3>${list.length?`<div class="worldmap" id="worldmap"><div class="maploading">Karte wird geladen …</div></div><p class="ksub chead">${list.length} ${list.length===1?"Land":"Länder"} · ${total} ${unit}</p><div class="crows">${rows}</div>`:`<div class="empty"><p class="muted">Noch keine Herkunft eingetragen. Trag bei deinen Zigarren das Land ein, dann erscheint es hier auf der Karte.</p></div>`}</section>`;
  let view="";
  if(S.mapCountry){
    const k=norm(S.mapCountry);
    const sel=md==="smoked"?S.smokes.filter(s=>norm(smokeCountry(s))===k).sort((a,b)=>(b.date||"").localeCompare(a.date||"")):md==="wish"?wishList().filter(c=>norm(c.country)===k):inStock().filter(c=>norm(c.country)===k);
    view=`<section class="countryview"><div class="cvhead"><h3>${esc(S.mapCountry)}</h3><button class="btn sm" data-country="">Schließen</button></div>${sel.length?(md==="smoked"?smokeCardsHTML(sel):md==="wish"?cardsHTML(sel,false,true):cardsHTML(sel)):`<div class="empty">Keine Zigarren aus ${esc(S.mapCountry)}.</div>`}</section>`;
  }
  return{card,view};
}

function loadScript(src){return new Promise((res,rej)=>{const s=document.createElement("script");s.src=src;s.onload=res;s.onerror=()=>rej(new Error("Laden fehlgeschlagen"));document.head.appendChild(s)})}
async function ensureMap(){
  if(WORLD)return;
  if(!mapLoading)mapLoading=(async()=>{
    for(const src of MAP_LIBS)await loadScript(src);
    WORLD=await (await fetch(MAP_DATA)).json();
  })().catch(e=>{mapLoading=null;throw e});
  await mapLoading;
}
async function drawMap(){
  const box=$("worldmap");if(!box)return;
  try{await ensureMap()}catch(e){box.innerHTML=`<div class="maploading">Die Karte braucht eine Internetverbindung.</div>`;return}
  if(!document.body.contains(box))return;
  const d3=window.d3;
  const feats=topojson.feature(WORLD,WORLD.objects.countries).features.filter(f=>f.id!=="010");
  const stock=countryStock();const byIso=new Map();
  stock.forEach(e=>{if(e.iso){const o=byIso.get(e.iso)||{name:e.name,qty:0};o.qty+=e.qty;byIso.set(e.iso,o)}});
  const max=Math.max(1,...[...byIso.values()].map(o=>o.qty));
  const css=getComputedStyle(document.documentElement);
  const base=css.getPropertyValue("--line").trim()||"#2a4236",hot=css.getPropertyValue("--brass").trim()||"#b8925a";
  const low=css.getPropertyValue("--maplow").trim()||"#4c5a45";
  const fill=iso=>{const o=byIso.get(iso);if(!o)return base;const t=.2+.8*Math.sqrt(o.qty/max);return mix(low,hot,t)};
  const W=box.clientWidth||600,H=Math.round(W*(W<600?.62:.5));
  box.innerHTML="";
  const svg=d3.select(box).append("svg").attr("viewBox",`0 0 ${W} ${H}`).attr("role","img").attr("aria-label","Karte nach Herkunft");
  const proj=d3.geoNaturalEarth1().fitExtent([[4,4],[W-4,H-4]],{type:"FeatureCollection",features:feats});
  const path=d3.geoPath(proj);
  const g=svg.append("g");
  const selIso=S.mapCountry?isoOf(S.mapCountry):null;
  g.selectAll("path").data(feats).join("path")
    .attr("d",path).attr("fill",f=>fill(f.id))
    .attr("class",f=>(byIso.has(f.id)?"has":"")+(f.id===selIso?" sel":""))
    .on("click",(ev,f)=>{const o=byIso.get(f.id);if(o){S.mapCountry=o.name;render();const cv=document.querySelector(".countryview");if(cv)setTimeout(()=>cv.scrollIntoView({behavior:"smooth",block:"start"}),50)}})
    .append("title").text(f=>{const o=byIso.get(f.id);return o?`${o.name}: ${o.qty} ${mapMode==="smoked"?"geraucht":mapMode==="wish"?"gewünscht":"Stück"}`:(f.properties&&f.properties.name)||""});
  const zoom=d3.zoom().scaleExtent([1,12]).translateExtent([[0,0],[W,H]]).on("zoom",ev=>g.attr("transform",ev.transform));
  svg.call(zoom);
  const mine=feats.filter(f=>byIso.has(f.id));
  if(mine.length){
    const [[x0,y0],[x1,y1]]=path.bounds({type:"FeatureCollection",features:mine});
    const pad=W*.035,k=Math.min(12,.9/Math.max((x1-x0+pad)/W,(y1-y0+pad)/H));
    const t=d3.zoomIdentity.translate(W/2,H/2).scale(Math.max(1,k)).translate(-(x0+x1)/2,-(y0+y1)/2);
    svg.call(zoom.transform,t);
  }
}

/* ---------- Formulare ---------- */
function fillSelects(){
  const fo=FORMATS.map(f=>`<option value="${esc(f[0])}">${esc(f[0])}${f[1]?` (${f[1]} × ${f[2]})`:""}</option>`).join("");
  $("c-format").innerHTML='<option value="">–</option>'+fo;$("s-format").innerHTML='<option value="">–</option>'+fo;
  buildSwatches("c-wrapperSw","c-wrapper",WRAPPERS);buildPicker("c-bandSw","c-band",BCOL,prevCigar);buildSwatches("s-wrapperSw","s-wrapper",WRAPPERS,prevSmoke);buildPicker("s-bandSw","s-band",BCOL,prevSmoke);buildPicker("c-accSw","c-bandAccent",ACOL,prevCigar);buildPicker("s-accSw","s-bandAccent",ACOL,prevSmoke);["c","s"].forEach(p=>{const pv=p==="c"?prevCigar:prevSmoke;buildPicker(p+"-b2Sw",p+"-band2Color",BCOL,pv);buildPicker(p+"-b2AccSw",p+"-band2Accent",ACOL,pv);buildPicker(p+"-b3Sw",p+"-band3Color",BCOL,pv);buildPicker(p+"-b3AccSw",p+"-band3Accent",ACOL,pv);[p+"-bandPlain",p+"-band2",p+"-band2Plain",p+"-band3",p+"-band3Plain",p+"-bandFlip"].forEach(id=>$(id).addEventListener("change",pv));
    BAND_SLIDERS.map(k=>p+"-"+k).forEach(id=>$(id).addEventListener("input",()=>{$(id).dataset.set="1";pv()}));
    $(p+"-look").addEventListener("click",e=>{const b=e.target.closest("[data-reset]");if(b){$(b.dataset.reset).dataset.set="";pv()}});
    $(p+"-copyFrom").onchange=()=>copyLook(p);[p+"-bandText",p+"-band2Text",p+"-band3Text"].forEach(id=>$(id).addEventListener("input",pv));
    $(p+"-lookBtn").onclick=()=>{fillCopy(p);$(p+"-look").showModal();$(p+"-look").scrollTop=0;pv()};
    $(p+"-look").addEventListener("close",pv)});
  $("s-scores").innerHTML=SCORES.map(([k,l])=>`<div class="srow"><span class="slab">${esc(l)}</span><div class="stars" data-k="${k}" tabindex="0" role="slider" aria-label="${esc(l)}" aria-valuemin="0" aria-valuemax="5">${[1,2,3,4,5].map(i=>`<button type="button" class="star" data-r="${i}" tabindex="-1" aria-hidden="true">★</button>`).join("")}</div><span class="sval" data-v="${k}"></span></div>`).join("");
}
/* Bewertung: sechs Einzelwertungen (0–5, halbe Sterne); Gesamtwertung = Durchschnitt der vergebenen */
const SCORES=[["look","Aussehen"],["aroma","Aroma"],["draw","Zug"],["taste","Geschmack"],["burn","Abbrand"],["band","Banderole"]];
let scores={},legacyRating=0;
const totalOf=sc=>{const v=Object.values(sc||{}).filter(x=>x>0);return v.length?Math.round(v.reduce((a,b)=>a+b,0)/v.length*10)/10:0};
const fmt1=r=>Number(r).toFixed(1).replace(".",",");
function setScore(k,r){
  r=Math.max(0,Math.min(5,Math.round(r*2)/2));
  if(r)scores[k]=r;else delete scores[k];
  drawScores();
}
function drawScores(){
  $("s-scores").querySelectorAll(".stars").forEach(g=>{const r=scores[g.dataset.k]||0;
    g.querySelectorAll(".star").forEach(b=>{const i=+b.dataset.r;b.classList.toggle("on",r>=i);b.classList.toggle("half",r===i-.5)});
    g.setAttribute("aria-valuenow",r);g.setAttribute("aria-valuetext",r?fmtR(r)+" von 5":"keine");
    $("s-scores").querySelector(`[data-v="${g.dataset.k}"]`).textContent=r?fmtR(r):"–";
  });
  const t=Object.keys(scores).length?totalOf(scores):legacyRating;
  $("s-total").innerHTML=t?`${stars(t)}<b>${fmt1(t)}</b>`:`<span class="muted">–</span>`;
}
/* Geschmacks-Rad im Formular */
let flav={};
function drawFlavor(){
  $("s-wheel").innerHTML=radarSVG(flav,{cls:"edit"});
  $("s-flavRows").innerHTML=FLAVORS.map(([k,lab])=>`<div class="frow"><span>${esc(lab)}</span><div class="fdots">${[1,2,3,4,5].map(n=>`<button type="button" class="fdot ${(flav[k]||0)>=n?"on":""}" data-k="${k}" data-n="${n}" aria-label="${esc(lab)} ${n} von 5"></button>`).join("")}</div></div>`).join("");
}
function setupFlavor(){
  $("s-flavRows").onclick=e=>{const b=e.target.closest(".fdot");if(!b)return;const k=b.dataset.k,n=+b.dataset.n;flav[k]=(flav[k]===n)?n-1:n;if(!flav[k])delete flav[k];drawFlavor()};
  $("s-wheel").onclick=e=>{
    const svg=$("s-wheel").querySelector("svg");if(!svg)return;
    const p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;const q=p.matrixTransform(svg.getScreenCTM().inverse());
    const N=FLAVORS.length;let a=Math.atan2(q.y,q.x)+Math.PI/2;if(a<0)a+=2*Math.PI;
    const i=Math.round(a/(2*Math.PI/N))%N,d=Math.hypot(q.x,q.y);
    const v=Math.max(0,Math.min(5,Math.round(d/88*5)));const k=FLAVORS[i][0];
    if(v)flav[k]=v;else delete flav[k];drawFlavor();
  };
}
let cigarWish=false;
function openCigar(c,opt){
  opt=opt||{};cigarWish=!!(opt.wish||(c&&c.wish));
  editC=c&&c.id?c:null;$("dCigarH").textContent=opt.title||(cigarWish?(editC?"Wunsch bearbeiten":"Wunsch hinzufügen"):(editC?"Zigarre bearbeiten":"Zigarre hinzufügen"));$("c-del").hidden=!editC;
  ["c-qtyL","c-boughtL","c-ageL"].forEach(id=>$(id).hidden=cigarWish);$("c-wantL").hidden=!cigarWish;
  const v=c||(cigarWish?{qty:0}:{qty:1,bought:today()});
  $("c-age").value=v.ageMonths??"";$("c-want").value=v.wantQty||1;
  ["brand","line","format","shape","country","length","ring","strength","qty","price","bought","shop","notes"].forEach(k=>$("c-"+k).value=v[k]??"");
  setSwatch("c-wrapperSw","c-wrapper",v.wrapper||"");setSwatch("c-bandSw","c-band",v.band||"");setSwatch("c-accSw","c-bandAccent",v.bandAccent||"");$("c-band2").checked=!!v.band2;setLook("c",v);closeBrandCombo();
  photoFile=null;photoRemoved=false;$("c-photoFile").value="";
  showPhotoPreview(c&&c.photo?S.photoUrls[c.photo]:null);
  prevCigar();$("dCigar").showModal();
}
let previewUrl=null;
function showPhotoPreview(src){
  const img=$("c-photoImg");img.hidden=!src;if(src)img.src=src;else img.removeAttribute("src");
  $("c-photoDel").hidden=!src;
  $("c-photoPick").firstChild.textContent=src?"Foto ändern":"Foto hinzufügen";
}
const SMOKE_CIGAR=["shape","country","length","ring","wrapper","band","strength"];
/* Aussehen-Fenster: gemeinsame Logik für Humidor ("c") und Tagebuch ("s") */
const BAND_SLIDERS=["bandPos","band2Pos","band3Pos","bandW","band2W","band3W"];
function lookOf(p){const g=id=>$(p+"-"+id),pos=id=>g(id).dataset.set?+g(id).value:"";return{length:num(g("length").value),ring:num(g("ring").value),wrapper:g("wrapper").value,band:g("band").value,bandAccent:g("bandAccent").value,bandPlain:g("bandPlain").checked,
  band2:g("band2").checked,band2Plain:g("band2Plain").checked,band2Color:g("band2Color").value,band2Accent:g("band2Accent").value,
  band3:g("band3").checked,band3Plain:g("band3Plain").checked,band3Color:g("band3Color").value,band3Accent:g("band3Accent").value,
  bandPos:pos("bandPos"),band2Pos:pos("band2Pos"),band3Pos:pos("band3Pos"),bandW:pos("bandW"),band2W:pos("band2W"),band3W:pos("band3W"),
  bandFlip:g("bandFlip").checked,bandText:g("bandText").value.trim(),band2Text:g("band2Text").value.trim(),band3Text:g("band3Text").value.trim(),shape:g("shape").value,format:g("format").value}}
function lookSave(p){const c=lookOf(p),o={};["bandPlain","band2","band2Plain","band2Color","band2Accent","band3","band3Plain","band3Color","band3Accent","bandFlip","bandText","band2Text","band3Text",...BAND_SLIDERS].forEach(k=>o[k]=c[k]);return o}
function renderLook(p){const c=lookOf(p),d=bandGeom(c);BAND_SLIDERS.forEach(k=>{const el=$(p+"-"+k);if(!el.dataset.set)el.value=/W$/.test(k)?100:Math.round(d[k])});$(p+"-b2opts").hidden=!c.band2;$(p+"-b3opts").hidden=!c.band3;$(p+"-prev").innerHTML=cigarHTML(c,220);if($(p+"-look").open)$(p+"-prevBig").innerHTML=cigarHTML(c,Math.max(150,c.length||140))}
function setLook(p,v){
  setSwatch(p+"-b2Sw",p+"-band2Color",v.band2Color||"");setSwatch(p+"-b2AccSw",p+"-band2Accent",v.band2Accent||"");
  setSwatch(p+"-b3Sw",p+"-band3Color",v.band3Color||"");setSwatch(p+"-b3AccSw",p+"-band3Accent",v.band3Accent||"");
  ["bandText","band2Text","band3Text"].forEach(k=>$(p+"-"+k).value=v[k]||"");
  ["bandPlain","band2","band2Plain","band3","band3Plain","bandFlip"].forEach(k=>$(p+"-"+k).checked=!!v[k]);
  BAND_SLIDERS.forEach(k=>{const el=$(p+"-"+k),x=v[k];if(x!==""&&x!=null&&isFinite(x)){el.value=x;el.dataset.set="1"}else el.dataset.set=""})}
function prevSmoke(){renderLook("s")}
function fillCopy(p){
  const self=p==="c"&&editC?editC.id:null;
  const list=S.cigars.filter(c=>c.id!==self&&(c.wrapper||c.band||c.bandAccent||c.band2||c.band3||c.bandText)).sort((a,b)=>((a.brand||"")+(a.line||"")+(a.format||"")).localeCompare((b.brand||"")+(b.line||"")+(b.format||""),"de"));
  $(p+"-copyFrom").innerHTML=`<option value="">Zigarre wählen …</option>`+list.map(c=>`<option value="${esc(c.id)}">${esc(c.brand+(c.line?" "+c.line:"")+(c.format?" · "+c.format:""))}</option>`).join("");
  $(p+"-copyL").hidden=!list.length;
}
function copyLook(p){
  const sel=$(p+"-copyFrom"),c=S.cigars.find(x=>x.id===sel.value);sel.value="";if(!c)return;
  setSwatch(p+"-wrapperSw",p+"-wrapper",c.wrapper||"");setSwatch(p+"-bandSw",p+"-band",c.band||"");setSwatch(p+"-accSw",p+"-bandAccent",c.bandAccent||"");$(p+"-band2").checked=!!c.band2;setLook(p,c);
  (p==="c"?prevCigar:prevSmoke)();toast("Aussehen übernommen");
}
function setSmokeCigar(v){["shape","country","length","ring","strength","price"].forEach(k=>$("s-"+k).value=v[k]??"");setSwatch("s-wrapperSw","s-wrapper",v.wrapper||"");setSwatch("s-bandSw","s-band",v.band||"");setSwatch("s-accSw","s-bandAccent",v.bandAccent||"");$("s-band2").checked=!!v.band2;setLook("s",v);prevSmoke()}
function prevCigar(){renderLook("c")}

/* Farbauswahl (Deckblatt, Banderole) */
/* Farbkreis für Banderolen: Winkel = Farbton, Abstand zur Mitte = Sättigung, Regler = Helligkeit.
   Gespeichert wird die Farbe als #rrggbb im bisherigen Feld; alte Namen (z. B. "Gold") gelten weiter. */
const isHex=v=>/^#[0-9a-f]{6}$/i.test(String(v||""));
const colorOf=(v,map,def)=>map[v]||(isHex(v)?v:def);
function hsvHex(h,s,v){const f=n=>{const k=(n+h/60)%6;return v-v*s*Math.max(0,Math.min(k,4-k,1))};return"#"+[5,3,1].map(n=>Math.round(f(n)*255).toString(16).padStart(2,"0")).join("")}
function hexHsv(hex){const [r,g,b]=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255),mx=Math.max(r,g,b),mn=Math.min(r,g,b),d=mx-mn;
  let h=0;if(d){h=mx===r?((g-b)/d)%6:mx===g?(b-r)/d+2:(r-g)/d+4;h*=60;if(h<0)h+=360}return{h,s:mx?d/mx:0,v:mx}}
let wheelImg=null;
function wheelData(N){
  if(wheelImg)return wheelImg;const c=document.createElement("canvas");c.width=c.height=N;const x=c.getContext("2d"),im=x.createImageData(N,N),R=N/2;
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){const dx=i+.5-R,dy=j+.5-R,r=Math.hypot(dx,dy)/R,k=(j*N+i)*4;if(r>1){im.data[k+3]=0;continue}
    const h=(Math.atan2(dy,dx)*180/Math.PI+360)%360,hex=hsvHex(h,Math.min(1,r),1);im.data[k]=parseInt(hex.slice(1,3),16);im.data[k+1]=parseInt(hex.slice(3,5),16);im.data[k+2]=parseInt(hex.slice(5,7),16);im.data[k+3]=r>.985?Math.round(255*(1-r)/.015):255}
  return wheelImg=im;
}
function buildPicker(box,input,map,onChange){
  const el=$(box),N=220;el.className="cpick";el.removeAttribute("role");
  el.innerHTML=`<div class="cw"><canvas width="${N}" height="${N}" aria-label="Farbkreis"></canvas><span class="cw-dot" hidden></span></div>
    <div class="cw-side"><span class="cw-now"></span><label class="cw-l">Helligkeit<input type="range" min="8" max="100" value="100"></label><button type="button" class="btn sm cw-reset">Zurücksetzen</button></div>`;
  const cv=el.querySelector("canvas"),dot=el.querySelector(".cw-dot"),now=el.querySelector(".cw-now"),rg=el.querySelector("input");
  cv.getContext("2d").putImageData(wheelData(N),0,0);
  let h=0,s=0,v=1;
  const show=()=>{const val=$(input).value,hex=val?colorOf(val,map,""):"";dot.hidden=!hex;now.style.background=hex||"transparent";now.classList.toggle("none",!hex);
    if(hex){const a=h*Math.PI/180;dot.style.left=(50+Math.cos(a)*s*50)+"%";dot.style.top=(50+Math.sin(a)*s*50)+"%";dot.style.background=hex}
    rg.value=Math.round(v*100);rg.style.background=`linear-gradient(90deg,#000,${hsvHex(h,s,1)})`};
  const apply=()=>{$(input).value=hsvHex(h,s,v);show();onChange()};
  const pick=e=>{const r=cv.getBoundingClientRect(),dx=e.clientX-r.left-r.width/2,dy=e.clientY-r.top-r.height/2;h=(Math.atan2(dy,dx)*180/Math.PI+360)%360;s=Math.min(1,Math.hypot(dx,dy)/(r.width/2));apply()};
  cv.addEventListener("pointerdown",e=>{e.preventDefault();cv.setPointerCapture(e.pointerId);pick(e)});
  cv.addEventListener("pointermove",e=>{if(cv.hasPointerCapture(e.pointerId))pick(e)});
  rg.addEventListener("input",()=>{v=+rg.value/100;if($(input).value)apply();else show()});
  el.querySelector(".cw-reset").onclick=()=>{$(input).value="";v=1;show();onChange()};
  el._set=val=>{const hex=val?colorOf(val,map,""):"";if(hex){({h,s,v}=hexHsv(hex))}else{h=0;s=0;v=1}show()};
  el._set("");
}
function buildSwatches(box,input,items,onChange){
  $(box).innerHTML=items.map(([name,col,desc])=>`<button type="button" class="sw" role="radio" aria-checked="false" data-v="${esc(name)}"><i style="background:${col}"></i>${esc(desc?desc+" ("+name+")":name)}</button>`).join("");
  $(box).onclick=e=>{const b=e.target.closest(".sw");if(!b)return;const v=$(input).value===b.dataset.v?"":b.dataset.v;setSwatch(box,input,v);(onChange||prevCigar)()};
}
function setSwatch(box,input,v){if($(box)._set){$(input).value=v||"";$(box)._set(v||"");return}$(input).value=v||"";$(box).querySelectorAll(".sw").forEach(b=>b.setAttribute("aria-checked",b.dataset.v===v))}

/* Marken-Auswahl mit Suche */
const norm=s=>String(s||"").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"");
function brandOptions(){
  const own=[...new Set(S.cigars.map(c=>c.brand).concat(S.smokes.map(s=>s.brand)).filter(Boolean))];
  const known=new Map(BRANDS.map(b=>[norm(b[0]),b]));
  own.forEach(b=>{if(!known.has(norm(b)))known.set(norm(b),[b,""])});
  return[...known.values()].sort((a,b)=>a[0].localeCompare(b[0],"de"));
}
/* Herkunft: feste Länderliste. Ältere Einträge mit anderer Schreibweise bleiben erhalten (eigene Option). */
const COUNTRIES=["Kuba","Dominikanische Republik","Nicaragua","Honduras","Mexiko","Ecuador","Brasilien","Costa Rica","Panama","Peru","Kolumbien","Guatemala","El Salvador","Jamaika","Puerto Rico","USA","Kanaren","Spanien","Deutschland","Niederlande","Belgien","Schweiz","Italien","Großbritannien","Dänemark","Philippinen","Indonesien","Kamerun","Mosambik","Indien","China","Japan","Argentinien","Venezuela"];
function setupCountrySelect(id){
  const el=$(id),all=[...new Set(COUNTRIES.concat(BRANDS.map(b=>b[1]).filter(Boolean)))].sort((a,b)=>a.localeCompare(b,"de"));
  el.innerHTML=`<option value="">–</option>`+all.map(c=>`<option>${esc(c)}</option>`).join("")+`<option value="__other">Anderes Land …</option>`;
  const d=Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype,"value");
  const add=v=>{if(v&&![...el.options].some(o=>o.value===v)){const o=new Option(v,v);el.add(o,el.options[el.options.length-1])}};
  Object.defineProperty(el,"value",{configurable:true,get(){const v=d.get.call(el);return v==="__other"?"":v},set(v){v=v==null?"":String(v).trim();add(v);d.set.call(el,v);el.dataset.last=v}});
  el.addEventListener("change",()=>{if(d.get.call(el)!=="__other"){el.dataset.last=el.value;return}const v=(prompt("Welches Land?")||"").trim();el.value=v||el.dataset.last||""});
}
function setupBrandCombo(inputId,listId,countryId){
  const inp=$(inputId),list=$(listId);let items=[],active=-1;
  const close=()=>{list.hidden=true;inp.setAttribute("aria-expanded","false");active=-1};
  const pick=i=>{const it=items[i];if(!it)return;inp.value=it[0];if(countryId&&it[1]&&!$(countryId).value)$(countryId).value=it[1];close()};
  const show=()=>{
    const q=norm(inp.value.trim());
    const all=brandOptions();
    items=q?all.filter(b=>norm(b[0]).includes(q)).sort((a,b)=>(norm(b[0]).startsWith(q)-norm(a[0]).startsWith(q))):all;
    if(q&&!all.some(b=>norm(b[0])===q))items=items.concat([[inp.value.trim(),"",true]]);
    active=items.length&&q?0:-1;
    list.innerHTML=items.map((b,i)=>`<li role="option" data-i="${i}" aria-selected="${i===active}" class="${b[2]?"new":""}">${b[2]?`„${esc(b[0])}“ übernehmen`:esc(b[0])+(b[1]?`<small>${esc(b[1])}</small>`:"")}</li>`).join("");
    list.hidden=!items.length;inp.setAttribute("aria-expanded",String(!list.hidden));
  };
  const mark=()=>list.querySelectorAll("li").forEach((li,i)=>{li.setAttribute("aria-selected",i===active);if(i===active)li.scrollIntoView({block:"nearest"})});
  inp.addEventListener("focus",show);
  inp.addEventListener("input",show);
  inp.addEventListener("keydown",e=>{
    if(list.hidden&&e.key==="ArrowDown"){show();return}
    if(e.key==="ArrowDown"){e.preventDefault();active=Math.min(items.length-1,active+1);mark()}
    else if(e.key==="ArrowUp"){e.preventDefault();active=Math.max(0,active-1);mark()}
    else if(e.key==="Enter"&&!list.hidden&&active>=0){e.preventDefault();pick(active)}
    else if(e.key==="Escape"&&!list.hidden){e.preventDefault();close()}
  });
  list.addEventListener("pointerdown",e=>{const li=e.target.closest("li");if(li){e.preventDefault();pick(+li.dataset.i)}});
  inp.addEventListener("blur",()=>setTimeout(close,120));
  return close;
}
let closeBrandCombo=()=>{},closeSmokeCombo=()=>{};
let smokeWith=[];
let smokeJoint=null;
function drawWith(){const box=$("s-with");$("s-withL").hidden=!S.friends.length;box.innerHTML=S.friends.map(f=>`<button type="button" class="chip ${smokeWith.includes(f.id)?"on":""}" aria-pressed="${smokeWith.includes(f.id)}" data-id="${esc(f.id)}">${esc(f.name||"@"+f.tag)}</button>`).join("")}
function openSmoke(s,cigarId,prefill){
  editS=s||null;$("dSmokeH").textContent=s?"Rauchnotiz bearbeiten":"Rauchnotiz";$("s-del").hidden=!s;
  const opts=S.cigars.filter(c=>(c.qty||0)>0||(s&&c.id===s.cigarId)).sort((a,b)=>((a.brand||"")+(a.line||"")).localeCompare((b.brand||"")+(b.line||""),"de")).map(c=>`<option value="${esc(c.id)}">${esc(c.brand+(c.line?" "+c.line:"")+(c.format?" · "+c.format:""))} (${c.qty||0}×)</option>`).join("");
  $("s-cigar").innerHTML=`<option value="">Nicht aus dem Humidor</option>`+opts;
  const v=s||(prefill?{date:today(),...prefill}:{date:today(),cigarId:cigarId||""});smokeJoint=!s&&prefill&&prefill.jointOf?prefill.jointOf:null;smokeWith=[...(v.with||[])];drawWith();
  ["brand","line","format","date","cut","notes"].forEach(k=>$("s-"+k).value=v[k]??"");setDateUnknown(!!(s&&!s.date));setSmokeCigar(v);$("s-dur").value=v.duration??"";closeSmokeCombo();
  $("s-cigar").value=v.cigarId||"";if(!s&&cigarId)fromCigar();
  $("s-take").checked=!s;$("s-takeL").hidden=!!s||!$("s-cigar").value;
  scores={...(v.scores||{})};legacyRating=v.scores?0:(v.rating||0);drawScores();flav={...(v.flavors||{})};drawFlavor();$("dSmoke").showModal();
}
function setDateUnknown(on){const d=$("s-date"),b=$("s-dateUnk");d.disabled=on;d.required=!on;if(on)d.value="";else if(!d.value)d.value=today();b.classList.toggle("on",on);b.setAttribute("aria-pressed",on)}
function fromCigar(){const c=S.cigars.find(x=>x.id===$("s-cigar").value);if(c){$("s-brand").value=c.brand||"";$("s-line").value=c.line||"";$("s-format").value=c.format||"";setSmokeCigar(c)}$("s-takeL").hidden=!!editS||!c}
function confirmBtn(b,go){
  if(b.dataset.sure!=="1"){b.dataset.sure="1";b.textContent="Wirklich löschen?";setTimeout(()=>{b.dataset.sure="";b.textContent="Löschen"},4000);return}
  b.dataset.sure="";b.textContent="Löschen";go();
}

function wireUi(){
  fillSelects();
  $("c-format").onchange=()=>{const f=FORMATS.find(x=>x[0]===$("c-format").value);if(f&&f[1]){$("c-length").value=f[1];$("c-ring").value=f[2]}prevCigar()};
  ["c-length","c-ring"].forEach(id=>$(id).addEventListener("input",prevCigar));
  $("c-shape").addEventListener("change",prevCigar);
  setupCountrySelect("c-country");setupCountrySelect("s-country");
  closeBrandCombo=setupBrandCombo("c-brand","c-brandList","c-country");
  $("s-cigar").onchange=fromCigar;
  $("s-with").onclick=e=>{const b=e.target.closest(".chip");if(!b)return;const id=b.dataset.id;smokeWith=smokeWith.includes(id)?smokeWith.filter(x=>x!==id):[...smokeWith,id];drawWith()};
  $("s-dateUnk").onclick=()=>setDateUnknown(!$("s-date").disabled);
  ["s-length","s-ring"].forEach(id=>$(id).addEventListener("input",prevSmoke));$("s-shape").addEventListener("change",prevSmoke);
  $("s-format").addEventListener("change",()=>{const f=FORMATS.find(x=>x[0]===$("s-format").value);if(f&&f[1]){$("s-length").value=f[1];$("s-ring").value=f[2]}prevSmoke()});
  // Klick auf linke Sternhälfte = halber Stern, rechte = ganzer; nochmal derselbe Wert = keine Bewertung
  $("s-scores").onclick=e=>{const b=e.target.closest(".star");if(!b)return;const g=b.closest(".stars");const r=b.getBoundingClientRect();const v=+b.dataset.r-(e.clientX-r.left<r.width/2?.5:0);setScore(g.dataset.k,v===(scores[g.dataset.k]||0)?0:v)};
  $("s-scores").onkeydown=e=>{const g=e.target.closest(".stars");if(!g)return;const k=g.dataset.k,c=scores[k]||0;if(e.key==="ArrowRight"||e.key==="ArrowUp"){e.preventDefault();setScore(k,c+.5)}else if(e.key==="ArrowLeft"||e.key==="ArrowDown"){e.preventDefault();setScore(k,c-.5)}};
  closeSmokeCombo=setupBrandCombo("s-brand","s-brandList","s-country");
  setupFlavor();
  document.querySelectorAll("[data-close]").forEach(b=>b.onclick=()=>b.closest("dialog").close());

  $("fCigar").onsubmit=async e=>{
    e.preventDefault();
    const d={brand:$("c-brand").value.trim(),line:$("c-line").value.trim(),format:$("c-format").value,shape:$("c-shape").value,country:$("c-country").value.trim(),length:num($("c-length").value),ring:num($("c-ring").value),wrapper:$("c-wrapper").value,band:$("c-band").value,bandAccent:$("c-bandAccent").value,band2:$("c-band2").checked,...lookSave("c"),strength:$("c-strength").value,wantQty:cigarWish?Math.max(1,Math.round(num($("c-want").value)||1)):null,qty:cigarWish?0:Math.max(0,Math.round(num($("c-qty").value)||0)),price:num($("c-price").value),bought:cigarWish?"":$("c-bought").value,ageMonths:cigarWish?null:num($("c-age").value),wish:cigarWish,shop:$("c-shop").value.trim(),notes:$("c-notes").value.trim(),createdAt:editC?.createdAt||Date.now(),updatedAt:Date.now()};
    const oldPhoto=editC?.photo||null;d.photo=oldPhoto;
    const file=photoFile,removed=photoRemoved;
    $("dCigar").close();
    try{
      if(file){S.err="Foto wird hochgeladen …";render();d.photo=await Photos.upload(file)}
      else if(removed)d.photo=null;
      await DB.save("cigars",editC?.id,d);
      if(oldPhoto&&oldPhoto!==d.photo)await Photos.remove(oldPhoto);
      S.err=null;await refresh();
    }catch(err){fail(err)}
  };
  $("c-photoFile").onchange=e=>{
    const f=e.target.files&&e.target.files[0];if(!f)return;
    photoFile=f;photoRemoved=false;
    if(previewUrl)URL.revokeObjectURL(previewUrl);previewUrl=URL.createObjectURL(f);showPhotoPreview(previewUrl);
  };
  $("c-photoDel").onclick=()=>{photoFile=null;photoRemoved=true;$("c-photoFile").value="";showPhotoPreview(null)};
  $("c-del").onclick=()=>confirmBtn($("c-del"),async()=>{$("dCigar").close();try{const p=editC.photo;await DB.remove("cigars",editC.id);await Photos.remove(p);await refresh()}catch(err){fail(err)}});
  $("fSmoke").onsubmit=async e=>{
    e.preventDefault();
    const cid=$("s-cigar").value;
    const hasScores=Object.keys(scores).length>0;
    const d={...(editS||{}),cigarId:cid||null,brand:$("s-brand").value.trim(),line:$("s-line").value.trim(),format:$("s-format").value,date:$("s-date").disabled?"":$("s-date").value,
      with:smokeWith.length?[...smokeWith]:null,...(smokeJoint?{jointOf:smokeJoint}:{}),scores:hasScores?{...scores}:null,rating:hasScores?totalOf(scores):(legacyRating||null),
      shape:$("s-shape").value,country:$("s-country").value.trim(),length:num($("s-length").value),ring:num($("s-ring").value),wrapper:$("s-wrapper").value,band:$("s-band").value,bandAccent:$("s-bandAccent").value,band2:$("s-band2").checked,...lookSave("s"),strength:$("s-strength").value,
      duration:num($("s-dur").value),price:num($("s-price").value),cut:$("s-cut").value,notes:$("s-notes").value.trim(),flavors:Object.keys(flav).length?{...flav}:null,
      createdAt:editS?.createdAt||Date.now(),updatedAt:Date.now()};delete d.id;
    const take=!editS&&cid&&$("s-take").checked;$("dSmoke").close();
    try{
      await DB.save("smokes",editS?.id,d);
      if(take){const c=S.cigars.find(x=>x.id===cid);if(c&&c.qty>0)await DB.save("cigars",cid,{...c,qty:c.qty-1,updatedAt:Date.now()})}
      S.err=null;if(!editS){S.tab="log";saveUi();animNext=true;smokePuff()}
      await refresh();
      if(take){const c=S.cigars.find(x=>x.id===cid),r=c&&ratingOf(c.id);if(c&&c.qty===1&&r>=4)setTimeout(()=>toast("Nur noch eine "+(c.brand||"")+(c.line?" "+c.line:"")+" im Humidor"),900)}
    }catch(err){fail(err)}
  };
  $("s-del").onclick=()=>confirmBtn($("s-del"),async()=>{$("dSmoke").close();try{await DB.remove("smokes",editS.id);await refresh()}catch(err){fail(err)}});

  $("tabs").onclick=e=>{const b=e.target.closest("button");if(b){render.tabAnim=b.dataset.tab!==S.tab;S.tab=b.dataset.tab;S.friendView=null;S.friendMsg="";saveUi();animNext=true;render();window.scrollTo(0,0);if(S.tab==="friends")Friends.load().then(render)}};
  window.addEventListener("resize",()=>moveTabIndicator());
  $("q").oninput=e=>{S.q=e.target.value;render()};
  setupFilter();
  $("fab").onclick=()=>S.tab==="log"?openSmoke():openCigar(null,{wish:S.tab==="humidor"&&S.humView==="wish"});
  const act=e=>{
    const fr=e.target.closest("[data-fr]");
    if(fr&&!(fr.tagName==="LI"&&e.target.closest("button"))){
      e.preventDefault();const a=fr.dataset.fr,id=fr.dataset.id;
      if(a==="back"){S.friendView=null;render();return}
      if(a==="fsub"){S.friendSub=id;animNext=true;render();return}
      if(a==="fcig"){openFriendCigar(id);return}
      if(a==="fsmoke"){openFriendSmoke(id);return}
      if(a==="jointRate"){const j=S.friendSmokes.find(x=>x.id===id);if(j)rateJoint(j);return}
      if(a==="jointHide"){hideJoint(id);render();return}
      if(a==="profile"){$("acctBtn").click();return}
      if(a==="open"){Friends.openFriend(id);window.scrollTo(0,0);return}
      if(a==="wish"){const r=S.recs.find(x=>x.id===id);if(r){const d=r.data||{};const w={brand:d.brand,line:d.line,format:d.format,shape:d.shape,length:d.length,ring:d.ring,wrapper:d.wrapper,band:d.band,country:d.country,strength:d.strength,price:d.price,notes:d.message?"Empfehlung: "+d.message:"",wish:true,qty:0,createdAt:Date.now(),updatedAt:Date.now()};(async()=>{try{await DB.save("cigars",null,w);await sb.from("recommendations").delete().eq("id",id);await refresh();toast("Auf der Wunschliste")}catch(err){fail(err)}})()}return}
      if(a==="recdel"){(async()=>{await sb.from("recommendations").delete().eq("id",id);await Friends.load();render()})();return}
      (async()=>{try{fr.disabled=true;if(a==="accept")await Friends.accept(id);else if(a==="decline")await Friends.remove(id);render()}catch(err){fail(err)}})();
      return;
    }
    const ch=e.target.closest("[data-country]");
    if(ch){S.mapCountry=ch.dataset.country||null;render();if(S.mapCountry){const cv=document.querySelector(".countryview");if(cv)cv.scrollIntoView({behavior:"smooth",block:"start"})}return}
    const bvb=e.target.closest("[data-bv]");
    if(bvb){const on=bvb.dataset.bv==="1";if(S.boxView!==on){S.boxView=on;saveUi();animNext=true;render()}return}
    const hv=e.target.closest("[data-hv]");
    if(hv){if(S.humView!==hv.dataset.hv){S.humView=hv.dataset.hv;animNext=true;render()}return}
    const mm=e.target.closest("[data-mapmode]");
    if(mm){if(mapMode!==mm.dataset.mapmode){mapMode=mm.dataset.mapmode;S.mapCountry=null;animNext=true;render()}return}
    const b=e.target.closest("[data-act]");if(!b)return;
    if(b.tagName==="ARTICLE"&&e.target.closest("button"))return;
    const a=b.dataset.act,id=b.dataset.id;
    if(a==="addCigar")openCigar();else if(a==="addSmoke")openSmoke();else if(a==="addWish")openCigar(null,{wish:true});
    else if(a==="bought"){const c=S.cigars.find(x=>x.id===id);if(c)openCigar({...c,wish:false,qty:c.wantQty||1,bought:today()},{title:"Gekauft: in den Humidor"})}
    else if(a==="editCigar")openDetail(id);
    else if(a==="boxPick")liftOut(b.querySelector(".hc"),()=>openDetail(id));
    else if(a==="smoke")lightUp(S.cigars.find(x=>x.id===id),()=>openSmoke(null,id));
    else if(a==="editSmoke")openSmokeDetail(id);
    else if(a==="lowWish"){const c=S.cigars.find(x=>x.id===id);if(c)addToWish(c)}
    else if(a==="lowHide"){const c=S.cigars.find(x=>x.id===id);if(c){const h=lowHidden().slice(-50);h.push(lowKey(c));try{localStorage.setItem(LOW_KEY,JSON.stringify(h))}catch(err){}render()}}
    else if(a==="clearFilter"){const x=fctx();S[x.fk]={};S[x.sk]=x.def;S.q="";$("q").value="";saveUi();render()}
  };
  $("view").onclick=act;
  /* Handy: nach links/rechts wischen wechselt den Bereich */
  let sw=null;
  document.querySelector("main.wrap").addEventListener("touchstart",e=>{
    if(e.touches.length!==1||!matchMedia("(max-width:760px)").matches||e.target.closest(".worldmap,input,textarea,select,.seg,.hbox,[data-noswipe]")){sw=null;return}
    const t=e.touches[0];sw={x:t.clientX,y:t.clientY,t:Date.now()};
  },{passive:true});
  document.querySelector("main.wrap").addEventListener("touchend",e=>{
    if(!sw)return;const t=e.changedTouches[0],dx=t.clientX-sw.x,dy=t.clientY-sw.y,dt=Date.now()-sw.t;sw=null;
    if(Math.abs(dx)<70||Math.abs(dx)<Math.abs(dy)*1.8||dt>700)return;
    const tabs=[...document.querySelectorAll("#tabs button")],i=tabs.findIndex(b=>b.dataset.tab===S.tab),n=tabs[i+(dx<0?1:-1)];
    if(n)n.click();
  },{passive:true});
  $("view").addEventListener("submit",async e=>{
    if(e.target.id!=="fAddFriend")return;e.preventDefault();
    const btn=e.target.querySelector("button");btn.disabled=true;
    try{S.friendMsg=await Friends.add($("friendTag").value);if(/gesendet/.test(S.friendMsg))$("friendTag").value=""}catch(err){S.friendMsg="Das hat nicht geklappt."}
    btn.disabled=false;render();
  });
  $("view").onkeydown=e=>{if((e.key==="Enter"||e.key===" ")&&e.target.matches("article[data-act],article[data-fr],li[data-fr]")){e.preventDefault();act(e)}};

  setupAccount();setupDetail();setupRec();setupLink();
  $("a-out").onclick=async()=>{$("dAcct").close();await sb.auth.signOut()};
  $("a-export").onclick=()=>{
    const blob=new Blob([JSON.stringify({exportiert:new Date().toISOString(),cigars:S.cigars,smokes:S.smokes},null,2)],{type:"application/json"});
    const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="humidor-sicherung-"+today()+".json";a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);
  };

  // Abgleich: beim Zurückkehren in die App und jede Minute neu laden
  document.addEventListener("visibilitychange",()=>{if(!document.hidden)refresh()});
  window.addEventListener("focus",refresh);
  setInterval(()=>{if(!document.hidden)refresh()},60000);
}

/* ---------- Anmeldung ---------- */
function lmsg(t,err){$("l-msg").textContent=t||"";$("l-msg").classList.toggle("err",!!err)}
function authError(e){
  const m=(e&&e.message)||"";
  if(/Invalid login/i.test(m))return"E-Mail oder Passwort stimmt nicht.";
  if(/Email not confirmed/i.test(m))return"Bitte bestätige zuerst deine E-Mail (Link im Postfach).";
  if(/already registered/i.test(m))return"Für diese E-Mail gibt es schon ein Konto. Bitte anmelden.";
  if(/Password should be/i.test(m))return"Das Passwort muss mindestens 6 Zeichen haben.";
  return"Das hat nicht geklappt"+(m?": "+m:"")+".";
}
/* ---------- Farbschemata ---------- */
const THEMES={
  A:{name:"Zigarrenkiste",desc:"hell, Zedernholz, Dunkelrot",bg:"#f3ece0",card:"#fbf7f0",accent:"#8c2f2a",ink:"#2a1d14",meta:"#f3ece0",font:"Libre Caslon Display",
     fonts:"family=Libre+Caslon+Display&family=Libre+Caslon+Text:wght@400;700&family=Source+Sans+3:wght@400;500;600"},
  B:{name:"Clubraum",desc:"Ledergrün, Messing",bg:"#13241d",card:"#1a2f26",accent:"#b8925a",ink:"#ece4d4",meta:"#0e1c16",font:"EB Garamond",
     fonts:"family=EB+Garamond:wght@500;600&family=IBM+Plex+Sans:wght@400;500;600"},
  C:{name:"Tabak & Papier",desc:"modern, weiß, Tabakbraun",bg:"#f6f5f2",card:"#1d1d1b",accent:"#a0522d",ink:"#f6f5f2",meta:"#1d1d1b",font:"Newsreader",
     fonts:"family=Newsreader:opsz,wght@6..72,500;6..72,600&family=Public+Sans:wght@400;500;600"},
  D:{name:"Mitternacht",desc:"Nachtblau, mattes Gold",bg:"#0f1626",card:"#172033",accent:"#c9a45c",ink:"#e9e2d0",meta:"#0b111e",font:"Marcellus",
     fonts:"family=Marcellus&family=Karla:wght@400;500;600;700"},
  E:{name:"Cognac",desc:"warmes Braun, Kupfer",bg:"#211510",card:"#2c1d16",accent:"#c8834f",ink:"#f1e4d3",meta:"#1a100c",font:"Cormorant Garamond",
     fonts:"family=Cormorant+Garamond:wght@500;600;700&family=Lato:wght@400;700"},
  F:{name:"Bordeaux",desc:"tiefes Weinrot, Champagner",bg:"#2a1218",card:"#361a21",accent:"#d9bf8c",ink:"#f3e6dc",meta:"#210d12",font:"Playfair Display",
     fonts:"family=Playfair+Display:wght@500;600&family=Work+Sans:wght@400;500;600"},
  G:{name:"Havanna",desc:"hell, Sand, Kolonialgrün",bg:"#f1e9da",card:"#fbf6ec",accent:"#2f6b5b",ink:"#2b2620",meta:"#f1e9da",font:"Fraunces",
     fonts:"family=Fraunces:opsz,wght@9..144,500;9..144,600&family=Nunito+Sans:wght@400;600;700"},
  H:{name:"Graphit",desc:"schlicht, Anthrazit, Bernstein",bg:"#161718",card:"#1f2123",accent:"#e0a33a",ink:"#ecebe8",meta:"#111213",font:"DM Serif Display",
     fonts:"family=DM+Serif+Display&family=DM+Sans:wght@400;500;600"}
};
let currentTheme="B";
function applyTheme(t){
  if(!THEMES[t])t="B";
  currentTheme=t;
  document.documentElement.setAttribute("data-theme",t);
  const href="https://fonts.googleapis.com/css2?"+THEMES[t].fonts+"&display=swap";
  if($("fontLink").getAttribute("href")!==href)$("fontLink").setAttribute("href",href);
  const m=document.querySelector('meta[name="theme-color"]');if(m)m.setAttribute("content",THEMES[t].meta);
  try{localStorage.setItem("hum-theme",t)}catch(e){}
  if(S.loaded)render();
}
try{applyTheme(localStorage.getItem("hum-theme")||"B")}catch(e){applyTheme("B")}

/* ---------- Profil (gespeichert im Benutzerkonto: name, tag, avatar, theme) ---------- */
const profile=()=>S.user?.user_metadata||{};
const initials=n=>String(n||"").trim().split(/\s+/).map(w=>w[0]).join("").slice(0,2).toUpperCase();
async function avatarUrl(path){
  if(!path)return null;
  if(S.photoUrls[path])return S.photoUrls[path];
  const {data}=await sb.storage.from("photos").createSignedUrls([path],60*60*24);
  const u=data&&data[0]&&data[0].signedUrl;if(u)S.photoUrls[path]=u;return u||null;
}
async function renderAvatar(el,path,name,fallbackIcon){
  const u=await avatarUrl(path).catch(()=>null);
  if(u)el.innerHTML=`<img src="${esc(u)}" alt="">`;
  else if(name)el.textContent=initials(name);
  else el.innerHTML=fallbackIcon||"";
}
/* Standard-Profilbilder (als SVG eingebaut, gespeichert als "preset:1" … "preset:3") */
const PRESET_AVATARS={
  1:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><linearGradient id="a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a06a40"/><stop offset=".5" stop-color="#7a4a2a"/><stop offset="1" stop-color="#4a2c18"/></linearGradient><radialGradient id="e" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffb066"/><stop offset="1" stop-color="#ff7a2a" stop-opacity="0"/></radialGradient></defs><rect width="100" height="100" fill="#1a2f26"/><circle cx="50" cy="50" r="40" fill="none" stroke="#b8925a" stroke-width="1.5" opacity=".6"/><g transform="rotate(-25 50 52)"><rect x="18" y="45" width="66" height="13" rx="6.5" fill="url(#a)"/><rect x="18" y="45" width="9" height="13" rx="2" fill="#9a9690"/><rect x="26" y="45" width="2" height="13" fill="#ff8a3a"/><rect x="62" y="45" width="7" height="13" fill="#c9a24a"/><circle cx="27" cy="51.5" r="7" fill="url(#e)" opacity=".7"/></g><path d="M30 36 C26 28 34 24 30 16" fill="none" stroke="#ece4d4" stroke-opacity=".45" stroke-width="1.4" stroke-linecap="round"/></svg>',
  2:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><linearGradient id="w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8a5634"/><stop offset="1" stop-color="#5a341c"/></linearGradient></defs><rect width="100" height="100" fill="#3a2416"/><path d="M22 44 L50 32 L78 44 Z" fill="#6e4426" stroke="#c9a24a" stroke-width="1.2"/><rect x="22" y="44" width="56" height="30" rx="2" fill="url(#w)" stroke="#c9a24a" stroke-width="1.2"/><rect x="45" y="52" width="10" height="7" rx="1.5" fill="#c9a24a"/><path d="M26 50 H74 M26 68 H74" stroke="#c9a24a" stroke-opacity=".5" stroke-width=".8"/></svg>',
  3:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="#0f1626"/><ellipse cx="50" cy="40" rx="20" ry="11" fill="none" stroke="#ece4d4" stroke-opacity=".5" stroke-width="3.5"/><ellipse cx="58" cy="26" rx="11" ry="6" fill="none" stroke="#ece4d4" stroke-opacity=".3" stroke-width="2.5"/><path d="M38 64 h28 l-2 18 h-24 z" fill="#c9a45c" opacity=".9"/><path d="M40 70 h24" stroke="#0f1626" stroke-opacity=".35" stroke-width="1.5"/><rect x="20" y="78" width="42" height="7" rx="3.5" fill="#7a4a2a"/><rect x="50" y="78" width="5" height="7" fill="#c9a45c"/></svg>',
  4:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="#4a1b1e"/><circle cx="50" cy="30" r="22" fill="#f2a541" opacity=".12"/><rect x="47" y="42" width="6" height="44" rx="2" fill="#e6cfa3"/><ellipse cx="50" cy="40" rx="5.5" ry="7" fill="#9a3a2e"/><path d="M50 10 C61 22 59 31 50 34 C41 31 39 22 50 10 Z" fill="#f2a541"/><path d="M50 19 C55 26 54 30 50 31.5 C46 30 45 26 50 19 Z" fill="#ffe3a3"/></svg>',
  5:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="#22262a"/><rect x="14" y="37" width="72" height="26" rx="13" fill="#b9bec4"/><rect x="14" y="37" width="72" height="9" rx="4.5" fill="#dfe3e7" opacity=".6"/><circle cx="27" cy="50" r="6.5" fill="#22262a"/><circle cx="73" cy="50" r="6.5" fill="#22262a"/><circle cx="50" cy="50" r="10" fill="#22262a"/><circle cx="50" cy="50" r="8" fill="#7a4a2a"/><circle cx="50" cy="50" r="5" fill="none" stroke="#a06a40" stroke-width="1"/></svg>',
  6:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="#17262e"/><path d="M33 62 h34 l-2.4 20 h-29.2 z" fill="#c7832f" opacity=".85"/><rect x="42" y="56" width="11" height="11" rx="2" fill="#ffffff" opacity=".3" transform="rotate(12 47 61)"/><path d="M30 42 h40 l-4.5 42 h-31 z" fill="none" stroke="#dbe4e8" stroke-opacity=".75" stroke-width="2.2" stroke-linejoin="round"/><g transform="rotate(-14 62 40)"><rect x="44" y="36" width="44" height="9" rx="4.5" fill="#7a4a2a"/><rect x="74" y="36" width="5" height="9" fill="#c9a24a"/><rect x="44" y="36" width="5" height="9" rx="2" fill="#9a9690"/></g></svg>',
  7:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="#2a1c15"/><circle cx="56" cy="52" r="32" fill="#6b4a35"/><circle cx="56" cy="52" r="22" fill="#33241b"/><circle cx="56" cy="52" r="22" fill="none" stroke="#000" stroke-opacity=".25" stroke-width="3"/><rect x="6" y="46" width="44" height="10" rx="5" fill="#8b5a33"/><rect x="16" y="46" width="5" height="10" fill="#c9a24a"/><rect x="44" y="46" width="11" height="10" rx="3" fill="#a7a49d"/><rect x="43" y="46" width="2" height="10" fill="#e07a3a"/></svg>',
  8:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="#1d3529"/><path d="M50 12 C78 30 79 66 50 89 C21 66 22 30 50 12 Z" fill="#8a6a2f"/><path d="M50 12 C78 30 79 66 50 89 Z" fill="#000" opacity=".12"/><path d="M50 16 V87" stroke="#d8b46a" stroke-opacity=".55" stroke-width="1.4"/><path d="M50 34 L36 26 M50 46 L31 38 M50 58 L32 52 M50 70 L37 66 M50 34 L64 26 M50 46 L69 38 M50 58 L68 52 M50 70 L63 66" stroke="#d8b46a" stroke-opacity=".35" stroke-width="1"/></svg>',
  9:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="#141414"/><rect x="0" y="39" width="100" height="22" fill="#7a4a2a"/><rect x="0" y="39" width="100" height="6" fill="#ffffff" opacity=".08"/><rect x="34" y="39" width="32" height="22" fill="#8c2f2a"/><rect x="34" y="39" width="3" height="22" fill="#c9a24a"/><rect x="63" y="39" width="3" height="22" fill="#c9a24a"/><circle cx="50" cy="50" r="13" fill="#c9a24a"/><circle cx="50" cy="50" r="10" fill="#8c2f2a"/><circle cx="50" cy="50" r="6.5" fill="none" stroke="#e8cd8a" stroke-width="1.2"/></svg>'
};
Object.entries(PRESET_AVATARS).forEach(([k,v])=>{S.photoUrls["preset:"+k]="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(v)});
const PERSON_ICON=`<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><circle cx="12" cy="8" r="4" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>`;
function refreshHeaderAvatar(){const p=profile();renderAvatar($("acctBtn"),p.avatar,p.name,PERSON_ICON)}
const cleanTag=t=>String(t||"").trim().replace(/^@+/,"").toLowerCase().replace(/[^a-z0-9_.]/g,"").slice(0,24);

function setupAccount(){
  let pic=null,picPreset=null,picRemoved=false,saved=false,startTheme="B",picUrl=null;
  $("a-themes").innerHTML=Object.entries(THEMES).map(([k,t])=>`<button type="button" class="theme" role="radio" aria-checked="false" data-theme="${k}">
    <span class="tdot" style="background:linear-gradient(135deg,${t.bg} 0 50%,${t.accent} 50% 100%)"></span><span class="tname" title="${esc(t.desc)}">${esc(t.name)}</span></button>`).join("");
  const markTheme=()=>$("a-themes").querySelectorAll(".theme").forEach(b=>b.setAttribute("aria-checked",b.dataset.theme===currentTheme));
  // Schriften für die Vorschau einmal laden
  const pl=document.createElement("link");pl.rel="stylesheet";pl.href="https://fonts.googleapis.com/css2?family=Libre+Caslon+Display&family=Newsreader:opsz,wght@6..72,500&family=Marcellus&family=EB+Garamond:wght@500&display=swap";document.head.appendChild(pl);
  $("a-themes").onclick=e=>{const b=e.target.closest(".theme");if(!b)return;applyTheme(b.dataset.theme);markTheme()};
  const showPreview=()=>{
    const name=$("a-name").value.trim(),tag=cleanTag($("a-tag").value);
    $("a-showName").textContent=name||"Dein Name";
    $("a-showTag").textContent=tag?"@"+tag:"@usertag";
  };
  ["a-name","a-tag"].forEach(id=>$(id).addEventListener("input",showPreview));
  $("a-tag").addEventListener("blur",()=>{$("a-tag").value=cleanTag($("a-tag").value)});
  const showPic=async()=>{
    const p=profile(),av=$("a-avatar");
    $("a-presets").querySelectorAll(".preset").forEach(b=>b.setAttribute("aria-pressed",String(picPreset?b.dataset.p===String(picPreset):(!pic&&!picRemoved&&p.avatar==="preset:"+b.dataset.p))));
    if(picPreset)av.innerHTML=`<img src="${S.photoUrls["preset:"+picPreset]}" alt="">`;
    else if(pic){if(picUrl)URL.revokeObjectURL(picUrl);picUrl=URL.createObjectURL(pic);av.innerHTML=`<img src="${picUrl}" alt="">`}
    else if(picRemoved||!p.avatar)av.textContent=initials($("a-name").value)||"?";
    else await renderAvatar(av,p.avatar,$("a-name").value,"?");
    $("a-picDel").hidden=!(pic||picPreset||(!picRemoved&&p.avatar));
  };
  $("a-picFile").onchange=e=>{const f=e.target.files&&e.target.files[0];if(!f)return;pic=f;picPreset=null;picRemoved=false;showPic()};
  $("a-presets").innerHTML=Object.keys(PRESET_AVATARS).map(k=>`<button type="button" class="preset" data-p="${k}" aria-pressed="false" aria-label="Standardbild ${k}"><img src="${S.photoUrls["preset:"+k]}" alt=""></button>`).join("");
  $("a-presets").onclick=e=>{const b=e.target.closest(".preset");if(!b)return;picPreset=+b.dataset.p;pic=null;picRemoved=false;$("a-picFile").value="";showPic()};
  $("a-picDel").onclick=()=>{pic=null;picPreset=null;picRemoved=true;$("a-picFile").value="";showPic()};
  $("acctBtn").onclick=()=>{
    $("a-msg").textContent="";
    const p=profile();saved=false;pic=null;picPreset=null;picRemoved=false;$("a-picFile").value="";startTheme=currentTheme;
    $("a-mail").textContent=S.user?.email||"";
    $("a-name").value=p.name||"";$("a-tag").value=p.tag||"";
    showPreview();showPic();markTheme();$("dAcct").showModal();
  };
  $("dAcct").addEventListener("close",()=>{if(!saved&&currentTheme!==startTheme)applyTheme(startTheme)});
  $("fAcct").onsubmit=async e=>{
    e.preventDefault();
    const p=profile();let avatar=p.avatar||null;const old=avatar;
    const btn=$("fAcct").querySelector(".btn.pri");btn.disabled=true;btn.textContent="Speichere …";
    try{
      if(picPreset)avatar="preset:"+picPreset;else if(pic)avatar=await Photos.upload(pic);else if(picRemoved)avatar=null;
      const tag=cleanTag($("a-tag").value),name=$("a-name").value.trim();
      if(tag&&tag.length<2)throw new Error("Der Usertag braucht mindestens 2 Zeichen");
      // Usertag im öffentlichen Profil reservieren (muss eindeutig sein)
      const pe=await sb.from("profiles").upsert({user_id:S.user.id,name:name||null,tag:tag||null,avatar:avatar||null,updated_at:new Date().toISOString()});
      if(pe.error&&pe.error.code==="23505")throw new Error(`@${tag} ist schon vergeben, bitte einen anderen wählen`);
      const {data,error}=await sb.auth.updateUser({data:{name,tag,avatar,theme:currentTheme}});
      if(error)throw error;
      if(old&&old!==avatar&&!old.startsWith("preset:"))Photos.remove(old);
      S.user=data.user;saved=true;$("dAcct").close();refreshHeaderAvatar();if(S.tab==="friends")render();
    }catch(err){$("a-msg").textContent=(err&&err.message)||"Speichern hat nicht geklappt."}
    finally{btn.disabled=false;btn.textContent="Speichern"}
  };
}

/* ---------- Startbildschirm ---------- */
const splashT0=Date.now();
function hideSplash(){const sp=$("splash");if(!sp||sp.classList.contains("out"))return;const phone=matchMedia("(max-width:760px)").matches;setTimeout(()=>{sp.classList.add("out");setTimeout(()=>sp.remove(),1200)},Math.max(0,(phone?2600:1300)-(Date.now()-splashT0)))}
setTimeout(hideSplash,5000);
function showApp(user){
  S.user=user;
  if(user){const t=user.user_metadata&&user.user_metadata.theme;if(t&&t!==currentTheme)applyTheme(t);refreshHeaderAvatar();syncProfile().catch(()=>{})}
  $("login").hidden=!!user;$("app").hidden=!user;
  if(user){S.loaded=false;render();refresh().then(hideSplash)}else{S.cigars=[];S.smokes=[];S.loaded=false;hideSplash()}
}

(async function start(){
  const cfg=window.HUMIDOR_CONFIG||{};
  $("login").hidden=false;
  if(!cfg.url||!cfg.key||!window.supabase){
    $("fLogin").querySelectorAll("input,button").forEach(x=>x.disabled=true);
    hideSplash();lmsg(!window.supabase?"Keine Internetverbindung: Die App braucht Internet für den Abgleich.":"Der Online-Speicher ist noch nicht eingerichtet (app/config.js).",true);
    return;
  }
  sb=window.supabase.createClient(cfg.url,cfg.key,{auth:{persistSession:true,autoRefreshToken:true}});
  wireUi();
  $("fLogin").onsubmit=async e=>{
    e.preventDefault();lmsg("Melde an …");
    const {error}=await sb.auth.signInWithPassword({email:$("l-mail").value.trim(),password:$("l-pass").value});
    if(error)lmsg(authError(error),true);else lmsg("");
  };
  $("l-up").onclick=async()=>{
    if(!$("fLogin").reportValidity())return;
    lmsg("Erstelle Konto …");
    const {data,error}=await sb.auth.signUp({email:$("l-mail").value.trim(),password:$("l-pass").value,options:{emailRedirectTo:location.protocol.startsWith("http")?location.href.split("#")[0]:undefined}});
    if(error)return lmsg(authError(error),true);
    if(!data.session)lmsg("Fast geschafft: Bitte bestätige den Link in deiner E-Mail und melde dich dann hier an.");
  };
  sb.auth.onAuthStateChange((_ev,session)=>showApp(session?.user||null));
  const {data}=await sb.auth.getSession();
  showApp(data.session?.user||null);
})();
