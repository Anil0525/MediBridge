/* MediBridge – script.js
   Plain JavaScript, no libraries, no API key.
   Flow: Language -> Mode -> (Staff picks instruction) -> Patient sees + hears it -> Understanding check */
"use strict";

/* ========== 1. LANGUAGES ==========
   c = short code, n = name written in its own language, v = locale used by text-to-speech */
var LANGS = [
  {c:"te", n:"తెలుగు",  h:"నమస్కారం", v:"te-IN"},
  {c:"hi", n:"हिन्दी",    h:"नमस्ते", v:"hi-IN"},
  {c:"en", n:"English", h:"Hello", v:"en-IN"},
  {c:"ta", n:"தமிழ்",   h:"வணக்கம்", v:"ta-IN"},
  {c:"kn", n:"ಕನ್ನಡ",   h:"ನಮಸ್ಕಾರ", v:"kn-IN"}
];

/* ========== 2. PATIENT SCREEN TEXTS (one set per language) ========== */
var UI = {
  te:{listen:"వినండి", slow:"నెమ్మదిగా", quiz:"అర్థమైందా?", ok:"సరైన సమాధానం! 👍 బాగా అర్థమైంది.", retry:"మళ్లీ ప్రయత్నించండి",
      none:"దయచేసి వేచి ఉండండి. సిబ్బంది మీకు సూచన చూపిస్తారు.",
      novoice:"ఈ పరికరంలో తెలుగు వాయిస్ లేదు. దయచేసి సిబ్బందిని అడగండి.",
      disc:"ఈ యాప్ డాక్టర్ ఇచ్చిన సూచనలను వివరిస్తుంది. ఇది వైద్య సలహాకు బదులు కాదు."},
  hi:{listen:"सुनें", slow:"धीरे", quiz:"क्या आप समझ गए?", ok:"सही जवाब! 👍 आप समझ गए।", retry:"फिर से कोशिश करें",
      none:"कृपया प्रतीक्षा करें। स्टाफ आपको निर्देश दिखाएगा।",
      novoice:"इस डिवाइस में हिंदी आवाज़ उपलब्ध नहीं है। कृपया स्टाफ से पूछें।",
      disc:"यह ऐप डॉक्टर द्वारा दिए गए निर्देश समझाता है। यह चिकित्सा सलाह का विकल्प नहीं है।"},
  ta:{listen:"கேளுங்கள்", slow:"மெதுவாக", quiz:"புரிந்ததா?", ok:"சரியான பதில்! 👍 நன்றாகப் புரிந்தது.", retry:"மீண்டும் முயற்சி செய்யுங்கள்",
      none:"தயவுசெய்து காத்திருங்கள். பணியாளர் உங்களுக்கு அறிவுரையைக் காட்டுவார்.",
      novoice:"இந்த சாதனத்தில் தமிழ் குரல் இல்லை. தயவுசெய்து பணியாளரிடம் கேளுங்கள்.",
      disc:"இந்த செயலி மருத்துவர் வழங்கிய அறிவுரைகளை விளக்குகிறது. இது மருத்துவ ஆலோசனைக்கு மாற்று அல்ல."},
  kn:{listen:"ಕೇಳಿ", slow:"ನಿಧಾನವಾಗಿ", quiz:"ಅರ್ಥವಾಯಿತೇ?", ok:"ಸರಿಯಾದ ಉತ್ತರ! 👍 ಚೆನ್ನಾಗಿ ಅರ್ಥವಾಯಿತು.", retry:"ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ",
      none:"ದಯವಿಟ್ಟು ಕಾಯಿರಿ. ಸಿಬ್ಬಂದಿ ನಿಮಗೆ ಸೂಚನೆಯನ್ನು ತೋರಿಸುತ್ತಾರೆ.",
      novoice:"ಈ ಸಾಧನದಲ್ಲಿ ಕನ್ನಡ ಧ್ವನಿ ಇಲ್ಲ. ದಯವಿಟ್ಟು ಸಿಬ್ಬಂದಿಯನ್ನು ಕೇಳಿ.",
      disc:"ಈ ಆ್ಯಪ್ ವೈದ್ಯರು ನೀಡಿದ ಸೂಚನೆಗಳನ್ನು ವಿವರಿಸುತ್ತದೆ. ಇದು ವೈದ್ಯಕೀಯ ಸಲಹೆಗೆ ಪರ್ಯಾಯವಲ್ಲ."},
  en:{listen:"Listen", slow:"Slowly", quiz:"Did you understand?", ok:"Correct! 👍 You understood.", retry:"Try again",
      none:"Please wait. The staff will show you the instruction.",
      novoice:"No English voice on this device. Please ask the staff.",
      disc:"This app explains doctor-provided instructions. It does not replace medical advice."}
};
/* label for the "listen to all instructions" button */
UI.te.all = "అన్నీ వినండి"; UI.hi.all = "सब सुनें"; UI.ta.all = "அனைத்தும் கேளுங்கள்";
UI.kn.all = "ಎಲ್ಲವನ್ನೂ ಕೇಳಿ"; UI.en.all = "Listen to all";
var DISC_EN = UI.en.disc;

/* ========== 3. WORD BANK for the understanding-check questions and answers ==========
   Each key has one text per language. Instructions below point to these keys. */
var LEX = {
  /* questions */
  qWhen :{te:"మందు ఎప్పుడు తీసుకోవాలి?", hi:"दवा कब लेनी है?", ta:"மருந்தை எப்போது சாப்பிட வேண்டும்?", kn:"ಔಷಧಿಯನ್ನು ಯಾವಾಗ ತೆಗೆದುಕೊಳ್ಳಬೇಕು?", en:"When should you take the medicine?"},
  qTimes:{te:"రోజుకు ఎన్ని సార్లు వేసుకోవాలి?", hi:"दिन में कितनी बार लेनी है?", ta:"ஒரு நாளைக்கு எத்தனை முறை சாப்பிட வேண்டும்?", kn:"ದಿನಕ್ಕೆ ಎಷ್ಟು ಬಾರಿ ತೆಗೆದುಕೊಳ್ಳಬೇಕು?", en:"How many times a day?"},
  qDrink:{te:"ఎక్కువగా ఏమి తాగాలి?", hi:"ज़्यादा क्या पीना है?", ta:"அதிகமாக என்ன குடிக்க வேண்டும்?", kn:"ಹೆಚ್ಚು ಏನು ಕುಡಿಯಬೇಕು?", en:"What should you drink more?"},
  qDo   :{te:"మీరు ఏమి చేయాలి?", hi:"आपको क्या करना है?", ta:"நீங்கள் என்ன செய்ய வேண்டும்?", kn:"ನೀವು ಏನು ಮಾಡಬೇಕು?", en:"What should you do?"},
  qBack :{te:"మళ్లీ ఎప్పుడు రావాలి?", hi:"दोबारा कब आना है?", ta:"மீண்டும் எப்போது வர வேண்டும்?", kn:"ಮತ್ತೆ ಯಾವಾಗ ಬರಬೇಕು?", en:"When should you come again?"},
  /* answer options */
  after :{te:"భోజనం తర్వాత", hi:"खाने के बाद", ta:"சாப்பிட்ட பிறகு", kn:"ಊಟದ ನಂತರ", en:"After food"},
  before:{te:"భోజనం ముందు", hi:"खाने से पहले", ta:"சாப்பிடுவதற்கு முன்", kn:"ಊಟದ ಮೊದಲು", en:"Before food"},
  night :{te:"రాత్రి పడుకునే ముందు", hi:"रात को सोने से पहले", ta:"இரவு தூங்குவதற்கு முன்", kn:"ರಾತ್ರಿ ಮಲಗುವ ಮೊದಲು", en:"At night before sleeping"},
  morning:{te:"ఉదయం", hi:"सुबह", ta:"காலை", kn:"ಬೆಳಿಗ್ಗೆ", en:"In the morning"},
  two   :{te:"2 సార్లు", hi:"2 बार", ta:"2 முறை", kn:"2 ಬಾರಿ", en:"2 times"},
  three :{te:"3 సార్లు", hi:"3 बार", ta:"3 முறை", kn:"3 ಬಾರಿ", en:"3 times"},
  water :{te:"నీళ్లు", hi:"पानी", ta:"தண்ணீர்", kn:"ನೀರು", en:"Water"},
  cola  :{te:"కూల్ డ్రింక్", hi:"कोल्ड ड्रिंक", ta:"குளிர்பானம்", kn:"ಕೂಲ್ ಡ್ರಿಂಕ್", en:"Cold drink"},
  rest  :{te:"విశ్రాంతి తీసుకోవాలి", hi:"आराम करना है", ta:"ஓய்வு எடுக்க வேண்டும்", kn:"ವಿಶ್ರಾಂತಿ ತೆಗೆದುಕೊಳ್ಳಬೇಕು", en:"Take rest"},
  play  :{te:"ఆటలు ఆడాలి", hi:"खेलना है", ta:"விளையாட வேண்டும்", kn:"ಆಟ ಆಡಬೇಕು", en:"Play games"},
  d3    :{te:"3 రోజుల తర్వాత", hi:"3 दिन बाद", ta:"3 நாட்களுக்குப் பிறகு", kn:"3 ದಿನಗಳ ನಂತರ", en:"After 3 days"},
  d10   :{te:"10 రోజుల తర్వాత", hi:"10 दिन बाद", ta:"10 நாட்களுக்குப் பிறகு", kn:"10 ದಿನಗಳ ನಂತರ", en:"After 10 days"},
  daily :{te:"రోజూ మందు వేసుకోవాలి", hi:"रोज़ दवा लेनी है", ta:"தினமும் மருந்து சாப்பிட வேண்டும்", kn:"ಪ್ರತಿದಿನ ಔಷಧಿ ತೆಗೆದುಕೊಳ್ಳಬೇಕು", en:"Take medicine every day"},
  skip  :{te:"కొన్ని రోజులు మానేయవచ్చు", hi:"कुछ दिन छोड़ सकते हैं", ta:"சில நாட்கள் விட்டுவிடலாம்", kn:"ಕೆಲವು ದಿನ ಬಿಡಬಹುದು", en:"Skip some days"}
};

/* ========== 4. PRE-APPROVED SAMPLE INSTRUCTIONS (8) ==========
   t  = instruction text in every language
   q  = question key, ok = correct answer key, no = wrong answer key (all from LEX) */
var INS = [
  {id:"after", med:true,  icon:"🍽️💊", q:"qWhen",  ok:"after",  no:"before", t:{
    te:"భోజనం చేసిన తర్వాత మందు తీసుకోండి.", hi:"खाना खाने के बाद दवा लें।", ta:"சாப்பிட்ட பிறகு மருந்து சாப்பிடுங்கள்.", kn:"ಊಟದ ನಂತರ ಔಷಧಿ ತೆಗೆದುಕೊಳ್ಳಿ.", en:"Take medicine after food."}},
  {id:"before", med:true, icon:"🥄💊", q:"qWhen",  ok:"before", no:"after",  t:{
    te:"భోజనానికి ముందు మందు తీసుకోండి.", hi:"खाने से पहले दवा लें।", ta:"சாப்பிடுவதற்கு முன் மருந்து சாப்பிடுங்கள்.", kn:"ಊಟದ ಮೊದಲು ಔಷಧಿ ತೆಗೆದುಕೊಳ್ಳಿ.", en:"Take medicine before food."}},
  {id:"twice", med:true,  icon:"💊✌️", q:"qTimes", ok:"two",    no:"three",  t:{
    te:"రోజుకు 2 సార్లు ఒక మాత్ర వేసుకోండి.", hi:"दिन में 2 बार एक गोली लें।", ta:"ஒரு நாளைக்கு 2 முறை ஒரு மாத்திரை சாப்பிடுங்கள்.", kn:"ದಿನಕ್ಕೆ 2 ಬಾರಿ ಒಂದು ಮಾತ್ರೆ ತೆಗೆದುಕೊಳ್ಳಿ.", en:"Take one tablet 2 times a day."}},
  {id:"night", med:true,  icon:"🌙💊", q:"qWhen",  ok:"night",  no:"morning",t:{
    te:"రాత్రి పడుకునే ముందు మందు తీసుకోండి.", hi:"रात को सोने से पहले दवा लें।", ta:"இரவு தூங்குவதற்கு முன் மருந்து சாப்பிடுங்கள்.", kn:"ರಾತ್ರಿ ಮಲಗುವ ಮೊದಲು ಔಷಧಿ ತೆಗೆದುಕೊಳ್ಳಿ.", en:"Take medicine at night before sleeping."}},
  {id:"water",  icon:"💧",   q:"qDrink", ok:"water",  no:"cola",   t:{
    te:"ఎక్కువగా నీళ్లు తాగండి.", hi:"ज़्यादा पानी पिएँ।", ta:"அதிகமாக தண்ணீர் குடியுங்கள்.", kn:"ಹೆಚ್ಚು ನೀರು ಕುಡಿಯಿರಿ.", en:"Drink plenty of water."}},
  {id:"rest",   icon:"🛌",   q:"qDo",    ok:"rest",   no:"play",   t:{
    te:"విశ్రాంతి తీసుకోండి.", hi:"आराम करें।", ta:"ஓய்வு எடுங்கள்.", kn:"ವಿಶ್ರಾಂತಿ ತೆಗೆದುಕೊಳ್ಳಿ.", en:"Take rest."}},
  {id:"back",   icon:"📅",   q:"qBack",  ok:"d3",     no:"d10",    t:{
    te:"3 రోజుల తర్వాత మళ్లీ రండి.", hi:"3 दिन बाद दोबारा आएँ।", ta:"3 நாட்களுக்குப் பிறகு மீண்டும் வாருங்கள்.", kn:"3 ದಿನಗಳ ನಂತರ ಮತ್ತೆ ಬನ್ನಿ.", en:"Come again after 3 days."}},
  {id:"noskip", med:true, icon:"🚫💊", q:"qDo",    ok:"daily",  no:"skip",   t:{
    te:"మందులు మానవద్దు.", hi:"दवा बीच में न छोड़ें।", ta:"மருந்தை விட்டுவிடாதீர்கள்.", kn:"ಔಷಧಿಯನ್ನು ಬಿಡಬೇಡಿ.", en:"Do not skip the medicine."}}
];

/* ===== medicine tag: colour sticker the staff puts on the strip =====
   Staff only labels WHICH medicine an instruction is for; the app never suggests medicines or doses. */
var COLORS = [{k:"red",h:"#e53935"},{k:"yellow",h:"#fdd835"},{k:"blue",h:"#1e88e5"},{k:"green",h:"#43a047"},{k:"purple",h:"#8e24aa"}];
UI.te.match = "ఈ రంగు స్టిక్కర్ ఉన్న మందు";
UI.hi.match = "इस रंग के स्टिकर वाली दवा";
UI.ta.match = "இந்த நிற ஸ்டிக்கர் உள்ள மருந்து";
UI.kn.match = "ಈ ಬಣ್ಣದ ಸ್ಟಿಕ್ಕರ್ ಇರುವ ಔಷಧಿ";
UI.en.match = "Medicine with this colour sticker";
function colorHex(k){ for (var i=0;i<COLORS.length;i++){ if (COLORS[i].k===k) return COLORS[i].h; } return ""; }
function esc(t){ return String(t).replace(/[&<>"]/g, function(m){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[m]; }); }
function entryIndex(u){ for (var i=0;i<S.sel.length;i++){ if (S.sel[i].uid===u) return i; } return -1; }

UI.te.scan = "మీ ఫోన్‌లో చూడటానికి స్కాన్ చేయండి";
UI.hi.scan = "अपने फ़ोन पर देखने के लिए स्कैन करें";
UI.ta.scan = "உங்கள் போனில் பார்க்க ஸ்கேன் செய்யுங்கள்";
UI.kn.scan = "ನಿಮ್ಮ ಫೋನ್‌ನಲ್ಲಿ ನೋಡಲು ಸ್ಕ್ಯಾನ್ ಮಾಡಿ";
UI.en.scan = "Scan to see this on your phone";

/* ========== 5. APP STATE ==========
   lang = chosen language, sel = instruction picked by staff, shown = instruction sent to the patient screen */
var S = {lang:"te", sel:[], shown:[], idx:0, uid:0, qr:false};   /* qr = opened by scanning a card (patient-only view) */   /* sel = staff selection (list of ids), shown = list sent to patient, idx = current one */
var SCREENS = ["sLang", "sMode", "sStaff", "sPatient"];

/* ----- small helpers ----- */
function $(id){ return document.getElementById(id); }
function getLang(c){ for (var i=0;i<LANGS.length;i++){ if (LANGS[i].c===c) return LANGS[i]; } return null; }
/* the entry (instruction + medicine tag) the patient is looking at right now, and its instruction */
function curE(){ return S.shown[S.idx] || null; }
function cur(){ var e = curE(); return e ? getIns(e.id) : null; }
function getIns(id){ for (var i=0;i<INS.length;i++){ if (INS[i].id===id) return INS[i]; } return null; }

/* localStorage is used ONLY to remember the chosen language (demo preference) */
function loadPrefs(){
  try { var s = localStorage.getItem("mb_lang"); if (s && getLang(s)) S.lang = s; } catch(e){}
}
function savePrefs(){
  try { localStorage.setItem("mb_lang", S.lang); } catch(e){}
}

/* ========== 6. SCREEN NAVIGATION ========== */
function go(id){
  SCREENS.forEach(function(s){ $(s).hidden = (s !== id); });
  $("nav").hidden = (id === "sLang") || S.qr;
  stopSpeech();
  if (id === "sStaff") renderStaff();
  if (id === "sPatient") renderPatient();
  window.scrollTo(0, 0);
}

function setLang(c){
  S.lang = c;
  savePrefs();
  $("curLang").textContent = getLang(c).n;
}

/* ========== 7. LANGUAGE SCREEN ========== */
function renderLangGrid(){
  $("langGrid").innerHTML = LANGS.map(function(l){
    return '<button type="button" class="langBtn'+(l.c===S.lang?' on':'')+'" data-c="'+l.c+'" lang="'+l.c+'"><span class="hello">'+l.h+'</span><b>'+l.n+'</b></button>';
  }).join("");
}

/* ========== 7b. QR CARD ==========
   The QR code holds a web link to THIS app plus the chosen language and instruction ids, e.g.
   https://site/index.html#l=te&i=after:red:TabA,water::
   No patient information is stored: only instruction ids, colour and the medicine name typed by staff. */
function canShare(){
  return /^https?:$/.test(location.protocol) && !/^(localhost|127\.|0\.0\.0\.0|\[::1\])/.test(location.hostname);
}
function shareURL(list, c){
  var parts = list.map(function(e){ return e.id + ":" + (e.color||"") + ":" + encodeURIComponent(e.name||""); });
  return location.origin + location.pathname + "#l=" + c + "&i=" + parts.join(",");
}
function qrHTML(list, c){
  if (!canShare())
    return '<p class="cardNote noprint">QR code appears when the app is opened from its online (hosted) web link.</p>';
  try {
    var q = qrcode(0, "M");                 /* 0 = pick the smallest size automatically */
    q.addData(shareURL(list, c)); q.make();
    return '<div class="qr">' + q.createSvgTag({scalable:true, cellSize:4, margin:16})   /* margin = white border (quiet zone) scanners need */ + '<small lang="'+c+'">'+UI[c].scan+'</small></div>';
  } catch(err){
    return '<p class="cardNote noprint">QR code could not be made (too many instructions or too long a name).</p>';
  }
}

/* when a patient scans the QR, open straight into the patient screen with those instructions */
function loadFromHash(){
  var p = {};
  location.hash.replace(/^#/, "").split("&").forEach(function(kv){
    var j = kv.indexOf("="); if (j > 0) p[kv.slice(0, j)] = kv.slice(j + 1);
  });
  if (!p.i || !p.l || !getLang(p.l)) return false;
  var list = [];
  p.i.split(",").slice(0, 8).forEach(function(x){
    var f = x.split(":");
    if (!getIns(f[0])) return;                              /* ignore unknown ids (only approved instructions) */
    var name = ""; try { name = decodeURIComponent(f[2] || "").slice(0, 30); } catch(e){}
    list.push({uid: ++S.uid, id: f[0], color: colorHex(f[1] || "") ? f[1] : "", name: name});
  });
  if (!list.length) return false;
  S.lang = p.l; S.shown = list; S.idx = 0; S.qr = true;
  return true;
}

/* ========== 8. HOSPITAL STAFF MODE ========== */
function cardHTML(list, c){
  /* QR code sits right under the header so it is always visible and easy to scan */
  var h = '<div class="cardHead"><b>MediBridge</b><span>Understand Your Doctor. In Your Language.</span></div>'
        + qrHTML(list, c);
  list.forEach(function(e, k){
    var ins = getIns(e.id);
    h += '<div class="crow"><span class="cn">'+(k+1)+'</span><span class="ci">'+ins.icon+'</span><div>';
    if (e.color || e.name){
      h += '<p class="mtag">' + (e.color ? '<span class="dot" style="background:'+colorHex(e.color)+'"></span>' : '')
         + (e.name ? '<b>'+esc(e.name)+'</b>' : '') + '</p>';
    }
    h += '<p class="cardMain" lang="'+c+'">'+ins.t[c]+'</p>'
       + (c !== "en" ? '<p class="cardEn">'+ins.t.en+'</p>' : '')
       + (e.color ? '<p class="cardEn" lang="'+c+'">'+UI[c].match+'</p>' : '') + '</div></div>';
  });
  h += '<p class="cardNote" lang="'+c+'">'+UI[c].disc+'</p>';
  if (c !== "en") h += '<p class="cardNote">'+DISC_EN+'</p>';
  return h + '<p class="cardNote">Sample demo card · No real patient information</p>';
}

function renderStaff(){
  /* language chips */
  $("chips").innerHTML = LANGS.map(function(l){
    return '<button type="button" class="chip'+(l.c===S.lang?' on':'')+'" data-c="'+l.c+'" lang="'+l.c+'">'+l.n+'</button>';
  }).join("");
  /* instruction tiles (staff read English); the number shows how many times it was added */
  var count = {};
  S.sel.forEach(function(e){ count[e.id] = (count[e.id] || 0) + 1; });
  $("list").innerHTML = INS.map(function(i){
    var n = count[i.id] || 0;
    return '<button type="button" class="item'+(n?' sel':'')+'" data-id="'+i.id+'">'
         + (n ? '<span class="bdg">'+n+'</span>' : '')
         + '<span class="ic">'+i.icon+'</span><span>'+i.t.en+'</span></button>';
  }).join("");
  renderSelList();
  renderPreview();
}

/* list of added instructions, each with a medicine tag (colour + name) and a remove button */
function renderSelList(){
  $("selWrap").hidden = !S.sel.length;
  $("selList").innerHTML = S.sel.map(function(e, k){
    var i = getIns(e.id);
    var h = '<div class="srow" data-u="'+e.uid+'"><div class="shead"><span class="cn">'+(k+1)+'</span>'
          + '<span class="ci">'+i.icon+'</span><span class="sx">'+i.t.en+'</span>'
          + '<button type="button" class="rm" aria-label="Remove">✕</button></div>';
    if (i.med){
      h += '<div class="tagrow"><span class="tl">Medicine tag:</span>';
      COLORS.forEach(function(c){
        h += '<button type="button" class="dotb'+(e.color===c.k?' on':'')+'" data-k="'+c.k+'" style="background:'+c.h+'" aria-label="'+c.k+'"></button>';
      });
      h += '<input class="nm" type="text" maxlength="30" placeholder="Name on the strip (optional)" value="'+esc(e.name)+'"></div>';
    }
    return h + '</div>';
  }).join("");
}

/* preview / printable card (lists every added instruction) */
function renderPreview(){
  var n = S.sel.length;
  $("printCard").innerHTML = n ? cardHTML(S.sel, S.lang)
                               : '<p class="cardEn">Tap instructions to add them to the patient card.</p>';
  $("showBtn").textContent = "▶ Show to Patient" + (n ? " ("+n+")" : "");
  $("showBtn").disabled = !n;
  $("printBtn").disabled = !n;
  $("clearBtn").disabled = !n;
}

/* ========== 9. PATIENT MODE ========== */
function renderPatient(){
  var c = S.lang, u = UI[c], ins = cur(), many = S.shown.length > 1;
  $("pBack").hidden = S.qr;          /* a patient who scanned the QR sees no staff controls */
  $("pEmpty").hidden = !!ins;
  $("pBody").hidden = !ins;
  if (!ins){ $("pEmpty").textContent = u.none; $("pEmpty").lang = c; return; }

  /* when staff sent several instructions: show "1 / 3" with previous / next */
  $("pNav").hidden = !many;
  $("pAll").hidden = !many;
  if (many){
    $("pCount").textContent = (S.idx+1) + " / " + S.shown.length;
    $("pPrev").disabled = (S.idx === 0);
    $("pNext").disabled = (S.idx === S.shown.length-1);
  }
  $("lblAll").textContent = u.all;

  $("pIcon").textContent = ins.icon;
  $("pText").textContent = ins.t[c];
  $("pText").lang = c;
  /* medicine tag: big colour dot + name, so the patient can match the sticker on the strip */
  var e = curE(), t = $("pTag");
  t.hidden = !(e.color || e.name);
  t.innerHTML = '<div class="trow">' + (e.color ? '<span class="dot big" style="background:'+colorHex(e.color)+'"></span>' : '')
              + (e.name ? '<b>'+esc(e.name)+'</b>' : '') + '</div>'
              + (e.color ? '<span class="mt" lang="'+c+'">'+UI[c].match+'</span>' : '');
  $("lblListen").textContent = u.listen;
  $("lblSlow").textContent = u.slow;
  $("qTitle").textContent = u.quiz;
  $("qText").textContent = LEX[ins.q][c];
  $("pDisc").textContent = u.disc;
  $("fb").textContent = ""; $("fb").className = "fb";
  buildQuiz(ins, c);
  updateWarn();
}

/* go to the previous (-1) or next (+1) instruction and read it aloud */
function step(d){
  var n = S.idx + d;
  if (n < 0 || n >= S.shown.length) return;
  S.idx = n; renderPatient();
  var i = cur(); if (i) speak(i.t[S.lang], S.lang, 0.9);
}

/* Understanding check: two options, shuffled, so the answer is not always in the same place */
function buildQuiz(ins, c){
  var opts = [{k:ins.ok, good:true}, {k:ins.no, good:false}];
  if (Math.random() < 0.5) opts.reverse();
  $("opts").innerHTML = opts.map(function(o){
    return '<button type="button" class="opt" data-good="'+o.good+'" lang="'+c+'">'+LEX[o.k][c]+'</button>';
  }).join("");
}

function answer(btn){
  var u = UI[S.lang], fb = $("fb");
  if (btn.getAttribute("data-good") === "true"){
    btn.classList.add("good");
    fb.textContent = u.ok; fb.className = "fb good";
    var all = $("opts").querySelectorAll(".opt");
    for (var i=0;i<all.length;i++) all[i].disabled = true;   /* lock after correct answer */
    speak(u.ok.replace("👍", ""), S.lang, 0.9);
    celebrate();
  } else {
    btn.classList.add("bad");
    fb.textContent = u.retry; fb.className = "fb bad";
    btn.disabled = true;
  }
}

/* small emoji celebration after a correct answer */
function celebrate(){
  var b = $("burst"), e = ["🎉","⭐","👏","💚"];
  for (var i=0;i<14;i++){
    var s = document.createElement("span");
    s.textContent = e[i % e.length];
    s.style.left = (Math.random()*92) + "%";
    s.style.animationDelay = (Math.random()*0.4) + "s";
    b.appendChild(s);
  }
  setTimeout(function(){ b.innerHTML = ""; }, 2200);
}

/* ========== 10. TEXT-TO-SPEECH (browser SpeechSynthesis, free) ========== */
var speechTimer = null;   /* pending delayed start (see startSpeech) */
function stopSpeech(){
  if (speechTimer){ clearTimeout(speechTimer); speechTimer = null; }
  if ("speechSynthesis" in window) speechSynthesis.cancel();
}

/* start one or more utterances. iOS Safari can drop speech that starts right after cancel(),
   so when something is already speaking we cancel first and start a moment later. */
function startSpeech(utts){
  var waiting = !!speechTimer;                    /* a previous tap is still waiting to start */
  if (waiting){ clearTimeout(speechTimer); speechTimer = null; }
  var busy = waiting || speechSynthesis.speaking || speechSynthesis.pending;
  if (busy) speechSynthesis.cancel();
  function run(){ speechTimer = null; utts.forEach(function(u){ speechSynthesis.speak(u); }); }
  if (busy) speechTimer = setTimeout(run, 120); else run();
}

/* find a voice for the language; Android sometimes writes "te_IN" instead of "te-IN" */
function findVoice(c){
  if (!("speechSynthesis" in window)) return null;
  var vs = speechSynthesis.getVoices(), loc = getLang(c).v.toLowerCase(), best = null;
  for (var i=0;i<vs.length;i++){
    var l = vs[i].lang.toLowerCase().replace("_","-");
    if (l === loc) return vs[i];
    if (l.indexOf(c) === 0 && !best) best = vs[i];
  }
  return best;
}

function speak(text, c, rate){
  if (!("speechSynthesis" in window)){ updateWarn(); return; }
  var u = new SpeechSynthesisUtterance(text);
  u.lang = getLang(c).v;
  var v = findVoice(c);
  if (v) u.voice = v;
  u.rate = rate || 0.9;
  startSpeech([u]);
}

/* read all instructions one after another */
function speakAll(){
  if (!("speechSynthesis" in window)){ updateWarn(); return; }
  var v = findVoice(S.lang);
  startSpeech(S.shown.map(function(e){
    var u = new SpeechSynthesisUtterance(getIns(e.id).t[S.lang]);
    u.lang = getLang(S.lang).v;
    if (v) u.voice = v;
    u.rate = 0.9;
    return u;
  }));
}

/* show a clear message when the device has no voice for the chosen language */
function updateWarn(){
  var w = $("pWarn");
  if ($("sPatient").hidden || !cur()){ w.hidden = true; return; }
  var missing = !("speechSynthesis" in window) || !findVoice(S.lang);
  w.hidden = !missing;
  if (missing){ w.textContent = UI[S.lang].novoice; w.lang = S.lang; }
}
if ("speechSynthesis" in window){
  speechSynthesis.onvoiceschanged = updateWarn;
  /* iPhone/Safari may not fire "voiceschanged": ask for voices again a little later and refresh the warning */
  speechSynthesis.getVoices();
  setTimeout(updateWarn, 600);
  setTimeout(updateWarn, 1800);
}

/* ========== 11. BUTTON EVENTS (event delegation keeps the code short) ========== */
$("langGrid").addEventListener("click", function(e){
  var b = e.target.closest(".langBtn"); if (!b) return;
  setLang(b.getAttribute("data-c")); renderLangGrid(); go("sMode");
});
$("chips").addEventListener("click", function(e){
  var b = e.target.closest(".chip"); if (!b) return;
  setLang(b.getAttribute("data-c")); renderStaff();
});
$("list").addEventListener("click", function(e){
  var b = e.target.closest(".item"); if (!b) return;
  /* every tap adds one entry, so the same instruction can be used for two different medicines */
  S.sel.push({uid: ++S.uid, id: b.getAttribute("data-id"), color: "", name: ""});
  renderStaff();
});
$("selList").addEventListener("click", function(e){
  var row = e.target.closest(".srow"); if (!row) return;
  var k = entryIndex(+row.getAttribute("data-u")); if (k < 0) return;
  if (e.target.closest(".rm")){ S.sel.splice(k, 1); renderStaff(); return; }
  var d = e.target.closest(".dotb");
  if (d){                                   /* tap the same colour again to clear it */
    var c = d.getAttribute("data-k");
    S.sel[k].color = (S.sel[k].color === c) ? "" : c;
    renderSelList(); renderPreview();
  }
});
$("selList").addEventListener("input", function(e){
  if (!e.target.classList.contains("nm")) return;
  var k = entryIndex(+e.target.closest(".srow").getAttribute("data-u")); if (k < 0) return;
  S.sel[k].name = e.target.value; renderPreview();   /* only the card updates, so typing keeps focus */
});
$("opts").addEventListener("click", function(e){
  var b = e.target.closest(".opt"); if (b && !b.disabled) answer(b);
});

$("goStaff").onclick   = function(){ go("sStaff"); };
$("goPatient").onclick = function(){ go("sPatient"); };
$("navLang").onclick   = function(){ renderLangGrid(); go("sLang"); };
$("navMode").onclick   = function(){ go("sMode"); };
$("brand").onclick     = function(){ if (S.qr) return; renderLangGrid(); go("sLang"); };
$("brand").onkeydown   = function(e){ if (e.key === "Enter" || e.key === " "){ e.preventDefault(); this.click(); } };

/* staff sends the chosen instruction to the patient screen */
$("showBtn").onclick  = function(){
  S.shown = S.sel.map(function(e){ return {uid:e.uid, id:e.id, color:e.color, name:e.name}; }); S.idx = 0; go("sPatient");
  var i = cur();
  if (i) speak(i.t[S.lang], S.lang, 0.9);   /* reads aloud automatically when shown */
};
$("pBack").onclick    = function(){ go("sStaff"); };
/* "Clear all" = new patient: also wipe what the patient screen was showing */
$("clearBtn").onclick = function(){ S.sel = []; S.shown = []; S.idx = 0; renderStaff(); };
$("pPrev").onclick    = function(){ step(-1); };
$("pNext").onclick    = function(){ step(1); };
$("pAll").onclick     = speakAll;
/* print only the card (style.css hides everything else when printing) */
$("printBtn").onclick = function(){ window.print(); };

/* speaker buttons for the patient */
$("pListen").onclick = function(){ var i = cur(); if (i) speak(i.t[S.lang], S.lang, 0.9); };
$("pSlow").onclick   = function(){ var i = cur(); if (i) speak(i.t[S.lang], S.lang, 0.55); };
$("qListen").onclick = function(){
  var i = cur(); if (!i) return;
  var c = S.lang;
  /* read the options in the order they appear on screen (so the answer is not given away) */
  var texts = [LEX[i.q][c]], o = $("opts").querySelectorAll(".opt");
  for (var k=0;k<o.length;k++) texts.push(o[k].textContent);
  speak(texts.join(". "), c, 0.85);
};

/* ========== 12. START ========== */
loadPrefs();
var fromQR = loadFromHash();      /* true when the page was opened by scanning a card */
setLang(S.lang);
renderLangGrid();
go(fromQR ? "sPatient" : "sLang");

/* if a card is scanned while the page is already open, show the new instructions (the page does not reload when only the # part changes) */
window.addEventListener("hashchange", function(){
  if (loadFromHash()){ setLang(S.lang); renderLangGrid(); go("sPatient"); }
});

/* ========== 13. INSTALLABLE APP + OFFLINE (works on iPhone, Android, laptop when opened from https) ========== */
if ("serviceWorker" in navigator && /^https?:$/.test(location.protocol)){
  window.addEventListener("load", function(){
    navigator.serviceWorker.register("sw.js").catch(function(){ /* not fatal: app still works online */ });
  });
}
