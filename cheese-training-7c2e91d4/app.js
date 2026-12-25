{
/* ---------- state ---------- */
const KEY = "kcs-v1";
const blank = {lang:"en", sign:null, learned:[], fam:false, ladder:0, sort:0, match:0, quiz:0, pitch:false, care:false};
let S = Object.assign({}, blank);
try { const s = JSON.parse(localStorage.getItem(KEY) || "null"); if (s) S = Object.assign({}, blank, s); } catch (e) {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
/* Dec 25 2026: training results were cleared, so the final quiz is taken again once and goes to the staff register */
if (S.reset !== 1) { S.quiz = 0; S.out = []; S.qtries = 0; S.reset = 1; save(); }
window.claude?.hot?.snapshot?.(() => S);

const $ = s => document.querySelector(s);
const esc = v => String(v).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const L = (en, ur) => S.lang === "ur" ? ur : en;
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const fam = id => FAM.find(f => f.id === id);
const ch = id => CH.find(c => c.id === id);
const brand = b => b === "K" ? "Khaas" : "Reganée";
const dots = n => `<span class="dots" aria-label="Strength ${n} of 5">${[1,2,3,4,5].map(i => `<i class="${i <= n ? "on" : ""}"></i>`).join("")}</span>`;
const flag = t => `<p class="flag"><b>${L("Confirm with Asad","Asad se confirm karein")}</b> ${esc(t)}</p>`;

/* ---------- copy ---------- */
const NAV = [
 ["home",   ["Start","Shuru"]],
 ["families",["Families","Families"]],
 ["library",["Cheeses","Cheeses"]],
 ["ladder", ["Mild to bold","Halka se tez"]],
 ["sort",   ["Sort it","Sort karo"]],
 ["pitch",  ["How to sell","Kaise bechein"]],
 ["care",   ["Counter care","Counter care"]],
 ["match",  ["Customer match","Customer match"]],
 ["quiz",   ["Final quiz","Final quiz"]]
];

const STEPS = [
 {k:"Ask", t:["Find out what it's for","Poochein kis liye chahiye"],
  en:"\"Is this for cooking, a cheese board, or a gift?\" One question tells you which family to start from.",
  ur:"\"Yeh khana banane ke liye hai, cheese board ke liye, ya tohfa?\" Ek sawal se pata chal jata hai kis family se shuru karna hai."},
 {k:"Taste", t:["Offer a taste","Chakhne ko dein"],
  en:"At Café Reganée only, offer a small sliver on a pick. A customer who tastes is far more likely to buy. Never use fingers. At the Khaas shops there is no tasting, so describe it instead.",
  ur:"Sirf Café Reganée mein, pick par chhota sa tukra dein. Jo customer chakh leta hai, woh aksar khareed leta hai. Haath kabhi nahi. Khaas shops par tasting nahi hoti, wahan zaiqa bata dein."},
 {k:"Tell", t:["Describe it in 3 words","3 lafzon mein batayen"],
  en:"Taste, texture, one use. \"Buttery, smooth, great on toast.\" Short beats long.",
  ur:"Zaiqa, texture, ek istemal. \"Buttery, smooth, toast par zabardast.\" Chhota behtar hai."},
 {k:"Pair", t:["Suggest a partner","Saathi suggest karein"],
  en:"One pairing or one more cheese. \"With pear and honey it's amazing.\" or \"Parmesano to finish the pasta?\"",
  ur:"Ek pairing ya ek aur cheese. \"Nashpati aur shehad ke saath kamaal hai.\" ya \"Pasta ke liye Parmesano bhi?\""},
 {k:"Pack", t:["Pack it and give one tip","Pack karein, ek tip dein"],
  en:"Wrap it right, give one storage tip, and mention home delivery on khaasfoods.pk.",
  ur:"Sahi pack karein, ek storage tip dein, aur batayen khaasfoods.pk se ghar par delivery hoti hai."}
];

const CHAT = [
 ["c","Hi, I want some cheese for a dinner on Saturday.","Salam, Saturday ke dinner ke liye cheese chahiye."],
 ["s","Lovely. Is it for cooking, or a cheese board for the guests?","Zaroor. Khana banane ke liye, ya mehmanon ke liye cheese board?"],
 ["c","A board. Something people will like, nothing too strong.","Board. Aisa jo sab ko pasand aaye, zyada tez nahi."],
 ["s","Try this Gouda: buttery and a little sweet. And this Herb Gouda has chives and basil through it.","Yeh Gouda chakhein: buttery aur thora meetha. Aur is Herb Gouda mein chives aur basil hain."],
 ["c","Oh, the herb one is nice.","Arre, herb wala acha hai."],
 ["s","For one bold piece, a little Parmesano with dates is always a hit. 250g of each serves about 8 people.","Ek tez cheez ke liye thora Parmesano khajoor ke saath hamesha hit hai. Har ek ka 250g, takreeban 8 logon ke liye."],
 ["c","Perfect, I'll take all three.","Perfect, teeno de dein."],
 ["s","I'll wrap them in paper. Take them out 30 minutes before guests arrive, they taste better a bit warmer.","Main paper mein pack kar deta hoon. Mehmanon se 30 minute pehle fridge se nikal dein, thora garam hokar zyada mazedaar."]
];

const OBJ = [
 {q:["\"It's too expensive.\"","\"Bohat mehanga hai.\""],
  a:["Agree, then show value: \"It's handmade in small batches from fresh farm milk.\" Offer the smaller size: a 250g goes a long way.","Pehle maanein, phir value batayen: \"Yeh chhote batch mein taaza farm ke doodh se haath se banta hai.\" Chhota size offer karein: 250g kaafi chalta hai."]},
 {q:["\"I don't know what to pick.\"","\"Samajh nahi aa raha kya loon.\""],
  a:["Ask what it's for, then give two choices, not ten. Let them taste both.","Poochein kis liye, phir sirf do options dein, das nahi. Dono chakhayen."]},
 {q:["\"Blue cheese is mouldy, isn't it spoilt?\"","\"Blue cheese mein phaphoond hai, kharab to nahi?\""],
  a:["\"The blue is a safe food mould added on purpose. That's where the flavour comes from.\" Offer a tiny taste with honey.","\"Neela hissa mehfooz phaphoond hai jo jaan boojh kar daala jata hai. Zaiqa wahin se aata hai.\" Shehad ke saath chhota sa taste dein."]},
 {q:["\"I'll just buy the usual mozzarella.\"","\"Main bas wohi mozzarella le loonga.\""],
  a:["Great choice. Then add one thing: \"A little Parmesano on top makes a big difference.\"","Acha intekhab. Phir ek cheez add karein: \"Upar thora Parmesano bohat farq dalta hai.\""]}
];

const FAQ = [
 {q:["Is it halal?","Kya yeh halal hai?"], a:["Yes. Everything we make is halal.","Ji. Hamari har cheez halal banti hai."]},
 {q:["What milk is it made from?","Yeh kis doodh se banta hai?"], a:["Each cheese card says which milk it is made from the authentic way, and the closest equivalent here in Pakistan. Most cheeses are cow's milk. Feta and halloumi are traditionally sheep's and goat's milk, and the original mozzarella is buffalo milk.","Har cheese card par likha hai ke asal tareeqe se kis doodh se banta hai, aur Pakistan mein us ka qareeb tareen badal kya hai. Zyada tar cheese gaaye ke doodh se bante hain. Feta aur halloumi asal mein bhed aur bakri ke doodh se, aur asal mozzarella bhains ke doodh se banti hai."]},
 {q:["Is it natural or processed?","Natural hai ya processed?"], a:["Our Reganée cheeses are natural, unprocessed cheese. The Khaas line, like the orange burger slices, is processed cheese, made to melt evenly.","Hamare Reganée cheese natural hain, processed nahi. Khaas line, jaise orange burger slices, processed cheese hai, jo barabar pighalne ke liye banti hai."]},
 {q:["Where is it made?","Yeh kahan banta hai?"], a:["At our own dairy near Kasur. Reganée cheeses are aged in our own cheese room.","Kasur ke paas hamari apni dairy mein. Reganée cheese hamare apne cheese room mein purane kiye jaate hain."]},
 {q:["Can I freeze it?","Kya freeze kar sakte hain?"], a:["Mozzarella and shredded cheese can be frozen for cooking. Fresh cheeses like burrata, ricotta and cream cheeses lose their texture, so keep them in the fridge and eat them soon.","Mozzarella aur shredded cheese khana banane ke liye freeze ho sakte hain. Burrata, ricotta aur cream cheese ka texture kharab ho jata hai, inhein fridge mein rakhein aur jaldi khayen."]},
 {q:["Can I taste first?","Pehle chakh sakte hain?"], a:["At Café Reganée, yes: offer a small sliver on a pick. At the Khaas shops there is no tasting, so describe the cheese instead.","Café Reganée mein ji haan: pick par chhota sa tukra dein. Khaas shops par tasting nahi hoti, wahan cheese ka zaiqa bata dein."]},
 {q:["How much is it?","Kitne ka hai?"], a:["Cheese is sold by weight. Weigh what they want at the counter and the scale gives the price.","Cheese wazan ke hisaab se bikta hai. Counter par jitna chahiye tolein, scale qeemat bata deta hai."]},
 {q:["Do you deliver?","Delivery hoti hai?"], a:["Yes, order on khaasfoods.pk for home delivery.","Ji, ghar par delivery ke liye khaasfoods.pk par order karein."]},
 {q:["Is it safe in pregnancy?","Pregnancy mein theek hai?"], a:["Don't give health advice. Say: \"I can tell you how each cheese is made. For health questions, please check with your doctor.\"","Sehat ka mashwara na dein. Kahein: \"Main bata sakta hoon har cheese kaise banta hai. Sehat ke sawal ke liye apne doctor se poochein.\""]},
 {q:["Can I order a whole wheel?","Poora wheel mil sakta hai?"], a:["Some cheeses come as whole wheels, made to order for restaurants and events: Raclette, Monterey Jack, Pepper Jack, Herb Gouda and Royal English Cheddar. Take their name and number and pass it to Asad, the owner. Questions about wheel prices, and any business or wholesale (B2B) order, also go to Asad.","Kuch cheese poore wheel mein order par bante hain, restaurants aur events ke liye: Raclette, Monterey Jack, Pepper Jack, Herb Gouda aur Royal English Cheddar. Unka naam aur number le kar Asad, owner, ko dein. Wheel ki qeemat aur har business ya wholesale (B2B) order ka sawal bhi Asad ke paas jata hai."]}
];

const CARE = [
 ["Clean hands, then gloves or tongs for fresh cheeses.","Saaf haath, phir fresh cheese ke liye gloves ya chimta."],
 ["Three knives: fresh and soft, hard, and blue. Wipe between every cut.","Teen chhuriyan: fresh aur naram, sakht, aur blue. Har cut ke baad saaf karein."],
 ["Blue cheese is stored and cut apart from everything else.","Blue cheese baqi sab se alag rakhein aur alag kaatein."],
 ["Keep the display cold, about 2 to 5 °C. Fresh cheeses never sit out.","Display thanda rakhein, takreeban 2 se 5 °C. Fresh cheese kabhi bahar na pare rahein."],
 ["Oldest date in front. Check fresh-family dates every morning.","Purani date aage. Fresh family ki dates har subah check karein."],
 ["Wrap cut faces: paper for hard cheese, sealed tub for fresh, brine for feta.","Kati hui jagah dhakein: sakht ke liye paper, fresh ke liye band dabba, feta ke liye brine."],
 ["Tasting is for Café Reganée only: a sliver on a fresh pick. Never fingers, never reuse a pick.","Tasting sirf Café Reganée mein: naye pick par chhota tukra. Haath kabhi nahi, pick dobara kabhi nahi."],
 ["Opened cheese smells sour, feels slimy or shows new mould (blue cheese aside)? Take it off the counter and tell your manager.","Khula cheese khatta mehke, chipchipa ho ya nayi phaphoond dikhe (blue cheese ke ilawa)? Counter se hatayen aur manager ko batayen."],
 ["Don't know? Say \"Let me check for you.\" Never guess about how we make it.","Nahi pata? Kahein \"Main check karke batata hoon.\" Banane ke tareeqe par andaza kabhi nahi."]
];

const SCEN = [
 {q:["An aunty is making tiramisu for a dinner party.","Ek aunty dinner party ke liye tiramisu bana rahi hain."], a:"mascarpone", o:["mascarpone","ricotta","dense","burrata"]},
 {q:["Pizza night for 8 friends. He wants stretch and some flavour.","8 doston ke liye pizza night. Stretch bhi chahiye aur zaiqa bhi."], a:"kshred", o:["kshred","parmesano","feta","gouda"]},
 {q:["A gym regular wants a high-protein breakfast.","Gym jaane wala customer high-protein nashta chahta hai."], a:"cottage", o:["cottage","mascarpone","blue","cheddarcc"]},
 {q:["Something to grill on the BBQ next to the tikka.","BBQ par tikka ke saath grill karne ke liye kuch."], a:"halloumi", o:["halloumi","burrata","rshred","creamcheese"]},
 {q:["A mild cheese for a board the kids will eat too.","Board ke liye halka cheese jo bachay bhi khayen."], a:"gouda", o:["gouda","blue","royal","pepperjack"]},
 {q:["Hosting a fondue night.","Fondue night rakhi hai."], a:"gruyere", o:["gruyere","feta","paneer","ricotta"]},
 {q:["Palak paneer for six people.","Chhe logon ke liye palak paneer."], a:"paneer", o:["paneer","halloumi","cottage","feta"]},
 {q:["A home baker says her cheesecake keeps coming out too soft.","Ghar ki baker kehti hain cheesecake bohat naram ban raha hai."], a:"dense", o:["dense","ricotta","bocconcini","cottagehp"]},
 {q:["A foodie asks for the boldest cheese you have.","Ek foodie sab se tez cheese maang raha hai."], a:"blue", o:["blue","monterey","bocconcini","creamcheese"]},
 {q:["A burger café owner wants slices in bulk.","Burger café ke owner ko bulk mein slices chahiye."], a:"kslices", o:["kslices","burrata","mascarpone","ricotta"]},
 {q:["A starter that wows guests at an Italian dinner.","Italian dinner par mehmanon ko hairan karne wala starter."], a:"burrata", o:["burrata","kcheddar","dense","oslices"]}
];

const QUIZ = [
 {q:["Which family is Halloumi in?","Halloumi kis family mein hai?"], o:[["Brined & grilling","Namkeen aur grill"],["Cream cheeses","Cream cheese"],["Blue","Blue"]], a:0},
 {q:["Once opened, burrata should be eaten within…","Khulne ke baad burrata kitne din mein khatam karni hai?"], o:[["1 to 2 days","1 se 2 din"],["2 weeks","2 hafte"],["A month","Ek mahina"]], a:0},
 {q:["What makes the holes in Swiss cheese?","Swiss cheese mein chhed kis se bante hain?"], o:[["Gas bubbles from friendly bacteria while it ages","Purana hote waqt achay bacteria ke gas ke bulbulay"],["They are punched in by machine","Machine se kiye jaate hain"],["Air from the packing","Packing ki hawa"]], a:0},
 {q:["Parmesano is aged for over…","Parmesano kitna purana hota hai?"], o:[["18 months","18 mahine"],["2 weeks","2 hafte"],["5 years","5 saal"]], a:0},
 {q:["Which cheese gives the firmest cheesecake?","Sab se sakht cheesecake kis se banta hai?"], o:[["Cream Cheese Dense","Cream Cheese Dense"],["Bocconcini","Bocconcini"],["Feta","Feta"]], a:0},
 {q:["A customer says the blue cheese looks spoilt. You say…","Customer kehta hai blue cheese kharab lag raha hai. Aap kahenge…"], o:[["The blue is a safe mould added on purpose, that's the flavour","Neela hissa mehfooz phaphoond hai, jaan boojh kar, wahi zaiqa hai"],["Sorry, let me throw it away","Maaf kijiye, phenk deta hoon"],["Just cut the blue part off","Neela hissa kaat dein"]], a:0},
 {q:["Which cheese always gets its own knife?","Kis cheese ki hamesha alag chhuri hoti hai?"], o:[["Blue cheese","Blue cheese"],["Paneer","Paneer"],["Gouda","Gouda"]], a:0},
 {q:["What does 70/30 mean on Khaas shredded cheese?","Khaas shredded par 70/30 ka matlab?"], o:[["70% mozzarella, 30% cheddar","70% mozzarella, 30% cheddar"],["70% milk, 30% cream","70% doodh, 30% cream"],["70g fat, 30g protein","70g fat, 30g protein"]], a:0},
 {q:["A restaurant owner asks the price of a whole wheel. You…","Restaurant ka owner poore wheel ki qeemat poochta hai. Aap…"], o:[["Take their name and number and pass it to Asad, the owner","Naam aur number le kar Asad, owner, ko dein"],["Guess a price","Andaze se qeemat bata dein"],["Say wheels are not possible","Keh dein wheel nahi milta"]], a:0},
 {q:["Which of our cheeses are natural, not processed?","Hamare kaun se cheese natural hain, processed nahi?"], o:[["The Reganée line","Reganée line"],["The orange burger slices","Orange burger slices"],["All Khaas cheeses","Saare Khaas cheese"]], a:0},
 {q:["How do you store feta?","Feta kaise rakhte hain?"], o:[["In its brine, cold","Apni brine mein, thanda"],["Dry, on the counter","Sookha, counter par"],["In the freezer","Freezer mein"]], a:0},
 {q:["A customer asks how long Gruyère is aged and you don't know. You…","Customer poochta hai Gruyère kitna purana hai, aapko nahi pata. Aap…"], o:[["Say \"Let me check for you\" and ask the manager","Kahein \"Main check karke batata hoon\" aur manager se poochein"],["Guess a number","Andaze se number bata dein"],["Change the subject","Baat badal dein"]], a:0},
 {q:["A friend asks you to send them this training on WhatsApp. You…","Dost kehta hai yeh training WhatsApp par bhejo. Aap…"], o:[["Say no. It's confidential under the agreement you signed","Mana kar dein. Yeh confidential hai, aap ne agreement sign kiya hai"],["Send a screenshot","Screenshot bhej dein"],["Send just the prices","Sirf prices bhej dein"]], a:0}
];

/* ---------- NDA ---------- */
const NDA_EN = `<h3>Staff confidentiality agreement</h3>
<p>Between Khaas Dairies Pvt. Ltd., trading as Khaas Foods and Reganée ("the Company"), and the staff member named below.</p>
<ol>
<li><b>What is confidential.</b> Everything in this training, and anything you learn at work that is not public: recipes and how our cheese is made, farm and supplier details, costs, margins and pricing plans, new products before launch, customer details, and our internal systems.</li>
<li><b>What you agree to.</b> Keep it secret. Use it only to do your job. Do not copy, photograph, screenshot, record or share this training or its contents with anyone outside the Company, including on WhatsApp or social media.</li>
<li><b>Customer details.</b> Never share a customer's name, number, address or order with anyone outside the Company.</li>
<li><b>When you leave.</b> Return or delete all Company material. These promises continue for 2 years after you leave, and for trade secrets as long as they stay secret.</li>
<li><b>Not covered.</b> Information that is already public through no fault of yours, or that the law requires you to share.</li>
<li><b>If broken.</b> Breaking this agreement can lead to disciplinary action, up to dismissal, and the Company may take legal action.</li>
<li><b>Law.</b> This agreement follows the laws of Pakistan, with the courts of Lahore.</li>
</ol>`;
const NDA_UR = `<h3>Mukhtasar Roman Urdu mein</h3>
<p>Is training ki har baat, aur kaam par jo bhi andar ki baat aap seekhte hain (recipes, cheese banane ka tareeqa, farm, costs, prices, naye products, customers ki details) <b>raaz</b> hai. Isay sirf apne kaam ke liye istemal karein. Company se bahar kisi ko na dikhayen, na screenshot lein, na WhatsApp karein. Customer ka naam, number ya address kabhi share na karein. Naukri chhorne ke baad bhi 2 saal tak yeh wada qaim hai. Todne par disciplinary action, naukri se farigh, aur qanooni karwai ho sakti hai.</p>`;

/* ---------- rendering ---------- */
const root = $("#view");
const set = (k, v) => { S[k] = v; save(); };

function gate() {
  { const f = document.getElementById("ndaform"); if (f && $("#gate").contains(f)) document.body.appendChild(f); }
  document.body.classList.add("locked");
  $("#gate").hidden = false;
  $("#gate").innerHTML = `
  <div class="gwrap">
   <img class="gseal" src="https://cdn.shopify.com/s/files/1/0953/0245/1502/files/cheese-station-seal.webp?v=1797688713" alt="Café Reganée seal" width="720" height="549">
   <h1>${L("Cheese station training","Cheese station training")}</h1>
   <p class="lede">${L("Before you open the training, read and sign this confidentiality agreement.","Training kholne se pehle yeh confidentiality agreement parhein aur sign karein.")}</p>
   <div class="nda" tabindex="0" aria-label="Agreement text">${NDA_EN}${NDA_UR}</div>
   <form id="sign" novalidate>
    <label for="sn">${L("Your full name","Aap ka poora naam")}</label>
    <input id="sn" name="sn" autocomplete="name" required>
    <div class="two">
     <div><label for="sb">${L("Where you work","Kahan kaam karte hain")}</label>
      <select id="sb" name="sb" required><option value="">${L("Choose","Chunein")}</option>${["Café Reganée, DHA Phase 8","Khaas Askari 11","Khaas Falcon","Gurumangat Road","Other"].map(b => `<option>${b}</option>`).join("")}</select></div>
     <div><label for="sr">${L("Your role","Aap ka kaam")}</label>
      <select id="sr" name="sr" required><option value="">${L("Choose","Chunein")}</option>${["Cheese station","Counter / sales","Barista","Kitchen","Manager","Other"].map(b => `<option>${b}</option>`).join("")}</select></div>
    </div>
    <label class="tick"><input type="checkbox" id="sa" name="sa"> <span>${L("I have read this agreement and I agree to it. Typing my name above is my signature.","Main ne yeh agreement parh liya hai aur main is se ittefaq karta/karti hoon. Upar likha naam mera signature hai.")}</span></label>
    <p class="err" id="serr" role="alert"></p>
    <button class="btn main" type="submit">${L("Sign and open","Sign karein aur kholein")}</button>
    <p class="small">${L("Your manager keeps the record: show them the receipt on the next screen.","Record aap ke manager ke paas rahega: agli screen ki receipt unhein dikhayen.")}</p>
   </form>
  </div>`;
  const nf = null, sf = $("#sign");
  if (nf) {
    nf.querySelector(".vis")?.remove();
    const vis = document.createElement("div"); vis.className = "vis";
    while (sf.firstChild) vis.appendChild(sf.firstChild);
    nf.appendChild(vis); nf.noValidate = true;
    sf.replaceWith(nf);
    vis.querySelector("button[type=submit]").addEventListener("click", sign);
  } else sf.addEventListener("submit", ev => { ev.preventDefault(); sign(ev); });
}

let sending = false;
function sign(ev) {
  const n = $("#sn").value.trim(), b = $("#sb").value, r = $("#sr").value, a = $("#sa").checked;
  const err = !n || n.length < 3 ? L("Type your full name.","Apna poora naam likhein.") : !b ? L("Choose where you work.","Kahan kaam karte hain, chunein.") : !r ? L("Choose your role.","Apna kaam chunein.") : !a ? L("Tick the box to agree.","Ittefaq ke liye box tick karein.") : "";
  $("#serr").textContent = err;
  if (err || sending) { ev.preventDefault(); return; }
  const at = new Date();
  const code = "CS-" + at.getFullYear().toString().slice(2) + String(at.getMonth()+1).padStart(2,"0") + String(at.getDate()).padStart(2,"0") + "-" + Math.random().toString(36).slice(2,6).toUpperCase();
  const rec = {name:n, branch:b, role:r, at:at.toISOString(), code};
  const fm = document.getElementById("ndaform");
  if (fm && fm.contains(ev.target)) {
    sending = true; S.pending = rec; save();
    const put = (k, v) => { const x = fm.querySelector(`[data-k="${k}"]`); if (x) x.value = v; };
    put("name", n); put("branch", b); put("role", r); put("at", when(rec.at)); put("code", code);
    put("body", `NDA signed for Cheese station training\nName: ${n}\nWorks at: ${b}\nRole: ${r}\nSigned: ${when(rec.at)} (phone time)\nReceipt code: ${code}\nAgreement: Staff confidentiality agreement, draft of 19 Dec 2026`);
    $("#serr").textContent = L("Saving your signature…","Aap ka signature save ho raha hai…");
    setTimeout(() => {
      if (!S.pending || S.sign) return;
      $("#serr").innerHTML = L("The office copy could not be sent right now. Your receipt is still saved on this phone.","Office ki copy abhi nahi ja saki. Aap ki receipt is phone par save hai.") + ` <button type="button" class="btn sm" id="fallback">${L("Continue with my receipt","Receipt ke saath aage barhein")}</button>`;
      $("#fallback").addEventListener("click", () => { S.sign = Object.assign({}, S.pending, {sent:false}); delete S.pending; sending = false; save(); receipt(); });
    }, 25000);
    return; /* let the real submit go to Shopify */
  }
  ev.preventDefault();
  S.sign = rec; delete S.pending; save();
  receipt();
}

const when = iso => new Date(iso).toLocaleString("en-GB", {day:"numeric", month:"short", year:"numeric", hour:"numeric", minute:"2-digit"});

function receipt() {
  const s = S.sign;
  $("#gate").innerHTML = `
  <div class="gwrap">
   <div class="receipt">
    <img src="https://cdn.shopify.com/s/files/1/0953/0245/1502/files/cheese-station-lockup.webp?v=1797688713" alt="Café Reganée" width="900" height="550">
    <p class="rk">${L("Agreement signed","Agreement sign ho gaya")}</p>
    <dl>
     <dt>${L("Name","Naam")}</dt><dd>${esc(s.name)}</dd>
     <dt>${L("Works at","Kaam ki jagah")}</dt><dd>${esc(s.branch)}</dd>
     <dt>${L("Role","Kaam")}</dt><dd>${esc(s.role)}</dd>
     <dt>${L("Signed","Sign kiya")}</dt><dd>${esc(when(s.at))}</dd>
     <dt>${L("Code","Code")}</dt><dd class="code">${esc(s.code)}</dd>
    </dl>
   </div>
   ${s.sent ? `<p class="lede">${L("A copy of your signature has been emailed to the Khaas team.","Aap ke signature ki copy Khaas team ko email ho gayi hai.")}</p>` : ""}
   <p class="lede">${L("Take a screenshot of this receipt and send it to your manager. Then start training.","Is receipt ka screenshot lein aur apne manager ko bhejein. Phir training shuru karein.")}</p>
   <button class="btn main" id="go">${L("Start training","Training shuru karein")}</button>
  </div>`;
  $("#go").addEventListener("click", open);
}

function open() {
  $("#gate").hidden = true;
  document.body.classList.remove("locked");
  $("#wm").textContent = Array(40).fill(`${S.sign.name} · ${S.sign.code} · ${L("Confidential","Confidential")}`).join("   ");
  if (!location.hash) location.hash = "home";
  route();
}

function nav(cur) {
  $("#tabs").innerHTML = NAV.map(([id, t]) => `<a href="#${id}" class="${id === cur ? "on" : ""}" ${id === cur ? 'aria-current="page"' : ""}>${L(t[0], t[1])}${done(id) ? ' <span class="ok" aria-label="done">✓</span>' : ""}</a>`).join("");
  $("#tabs .on")?.scrollIntoView({inline:"center", block:"nearest"});
}
const done = id => ({families:S.fam, library:S.learned.length >= 20, ladder:S.ladder >= 2, sort:S.sort >= 6, pitch:S.pitch, care:S.care, match:S.match >= 8, quiz:S.quiz >= 10}[id]);
const STATIONS = ["families","library","ladder","sort","pitch","care","match","quiz"];

const VIEWS = {
home() {
  const n = STATIONS.filter(done).length;
  const first = S.sign.name.split(" ")[0];
  return `
  <section class="hero">
   <div class="htext">
    <p class="kick">${L("Khaas Foods & Reganée","Khaas Foods & Reganée")}</p>
    <h1>${L(`Salam, ${esc(first)}. Let's make you the best cheese person in Lahore.`,`Salam, ${esc(first)}. Chaliye aap ko Lahore ka behtareen cheese expert banayen.`)}</h1>
    <p class="lede">${L("31 cheeses, 9 families, one way to sell them. Learn, play the games, then pass the final quiz to get certified.","31 cheese, 9 families, bechne ka ek tareeqa. Seekhein, games khelein, phir final quiz pass karke certificate lein.")}</p>
    <div class="prog"><div class="bar"><i style="width:${n / STATIONS.length * 100}%"></i></div><span>${n} / ${STATIONS.length} ${L("stations done","stations mukammal")}</span></div>
    <a class="btn main" href="#${STATIONS.find(s => !done(s)) || "quiz"}">${n ? L("Carry on","Jaari rakhein") : L("Start with the families","Families se shuru karein")}</a>
   </div>
   <img class="hpic" src="https://cdn.shopify.com/s/files/1/0953/0245/1502/files/cheese-station-cheeseguy.webp?v=1797688713" alt="Cheese character carrying a big wedge" width="368" height="553">
  </section>
  <section class="band">
   <div class="stations">${STATIONS.map((id, i) => {
     const t = NAV.find(x => x[0] === id)[1];
     const sub = {families:["Learn the 9 cheese families","9 cheese families seekhein"], library:[`Flip every card · ${S.learned.length}/31 known`,`Har card palat ke dekhein · ${S.learned.length}/31 yaad`], ladder:["Put cheeses in order from mild to bold","Cheese ko halka se tez tarteeb dein"], sort:["Race to put each cheese in its family","Har cheese ko uski family mein daalein"], pitch:["Ask, taste, tell, pair, pack","Poocho, chakhao, batao, jodo, pack karo"], care:["The 8 counter rules","Counter ke 8 usool"], match:["Pick the right cheese for each customer","Har customer ke liye sahi cheese"], quiz:["12 questions · pass with 10","12 sawal · 10 par pass"]}[id];
     return `<a class="st ${done(id) ? "dn" : ""}" href="#${id}"><span class="sn">${i + 1}</span><b>${L(t[0], t[1])}</b><span>${L(sub[0], sub[1])}</span>${done(id) ? '<span class="ok">✓</span>' : ""}</a>`;
   }).join("")}</div>
  </section>`;
},

families() {
  set("fam", true);
  return `
  <header class="vh"><h2>${L("Nine families. Learn these and every cheese makes sense.","Nau families. Yeh seekh lein to har cheese samajh aa jayega.")}</h2>
  <p class="lede">${L("Every cheese we sell belongs to one family. The dots show strength, from mild to bold. Tap a cheese to open its card.","Hamara har cheese kisi ek family ka hai. Dots taqat dikhate hain, halka se tez. Cheese par tap karein, card khulega.")}</p></header>
  <div class="scale"><span>${L("Mild","Halka")}</span><div></div><span>${L("Bold","Tez")}</span></div>
  <div class="fams">${FAM.map(f => {
    const list = CH.filter(c => c.f === f.id);
    const lo = Math.min(...list.map(c => c.s)), hi = Math.max(...list.map(c => c.s));
    return `<article class="fam" style="--fc:${f.c}">
     <h3>${L(f.en, f.ur)}</h3>
     <div class="range" aria-label="Strength ${lo} to ${hi}"><i style="left:${(lo - 1) * 20}%;width:${(hi - lo + 1) * 20}%"></i></div>
     <p>${L(f.d[0], f.d[1])}</p>
     <div class="chips">${list.map(c => `<a href="#library" data-open="${c.id}">${esc(c.n)}</a>`).join("")}</div>
    </article>`;
  }).join("")}</div>
  <aside class="wheel"><img src="https://cdn.shopify.com/s/files/1/0953/0245/1502/files/cheese-station-wheel.webp?v=1797688713" alt="" width="298" height="255"><p>${L("Also made to order as whole wheels for restaurants and events: ","Restaurants aur events ke liye poore wheel order par bhi: ")}<b>${WHEELS.join(", ")}</b>. ${L("Wheel prices, wholesale and business orders all go to Asad, the owner. Take the customer's name and number.","Wheel ki qeemat, wholesale aur business orders sab Asad, owner, ke paas jate hain. Customer ka naam aur number le lein.")}</p></aside>`;
},

library() {
  return `
  <header class="vh"><h2>${L("The cheese counter, card by card","Cheese counter, card ba card")}</h2>
  <p class="lede">${L("Tap a card to flip it. When you could explain a cheese to a customer, mark it as known.","Card par tap karein, palat jayega. Jab customer ko samjha sakein, \"yaad hai\" laga dein.")} <b>${S.learned.length}/31 ${L("known","yaad")}</b></p></header>
  <div class="tools">
   <label class="srch"><span class="vh-only">${L("Search","Search")}</span><input id="q" type="search" placeholder="${L("Search a cheese","Cheese dhoondein")}" autocomplete="off"></label>
   <div class="filt" id="filt" role="group" aria-label="Filter">${[["all",["All","Sab"]],["K",["Khaas","Khaas"]],["R",["Reganée","Reganée"]],["todo",["Still to learn","Abhi seekhna hai"]]].concat(FAM.map(f => [f.id, [f.en, f.ur]])).map(([k, t], i) => `<button type="button" data-f="${k}" aria-pressed="${i ? "false" : "true"}">${L(t[0], t[1])}</button>`).join("")}</div>
  </div>
  <div class="cards" id="cards">${CH.map(card).join("")}</div>`;
},

ladder() {
  return `
  <header class="vh"><h2>${L("Mild to bold","Halka se tez")}</h2>
  <p class="lede">${L("Tap the five cheeses in order, mildest first. Get 3 rounds right to finish this station.","Paanch cheese ko tarteeb se tap karein, sab se halka pehle. 3 round sahi karke yeh station mukammal.")}</p></header>
  <div class="game" id="lad"></div>`;
},

sort() {
  return `
  <header class="vh"><h2>${L("Sort it","Sort karo")}</h2>
  <p class="lede">${L("A cheese comes up. Tap its family. 8 cheeses a round, score 6 or more to finish this station.","Ek cheese aayega. Uski family tap karein. Har round mein 8 cheese, 6 ya zyada par station mukammal.")}</p></header>
  <div class="game" id="srt"></div>`;
},

pitch() {
  set("pitch", true);
  return `
  <header class="vh"><h2>${L("Every sale in five moves","Har sale paanch qadam mein")}</h2>
  <p class="lede">${L("Ask, taste, tell, pair, pack. Use them in order and the customer leaves happy, usually with one thing more.","Poocho, chakhao, batao, jodo, pack karo. Tarteeb se karein, customer khush jata hai, aksar ek cheez zyada lekar.")}</p></header>
  <ol class="five">${STEPS.map((s, i) => `<li><span class="sn">${i + 1}</span><div><b>${s.k} · ${L(s.t[0], s.t[1])}</b><p>${L(s.en, s.ur)}</p></div></li>`).join("")}</ol>
  <h3 class="h3">${L("Watch a real sale","Ek asli sale dekhein")}</h3>
  <div class="chat" id="chat" aria-live="polite"></div>
  <div class="ctrl"><button class="btn" id="cnext" type="button">${L("Next line","Agli line")}</button><button class="btn ghost" id="call" type="button">${L("Show all","Sab dikhayen")}</button></div>
  <h3 class="h3">${L("When the customer says…","Jab customer kahe…")}</h3>
  <div class="objs">${OBJ.map(o => `<button class="obj" type="button" aria-expanded="false"><b>${L(o.q[0], o.q[1])}</b><span>${L(o.a[0], o.a[1])}</span><em>${L("Tap for the answer","Jawab ke liye tap karein")}</em></button>`).join("")}</div>
  <h3 class="h3">${L("Questions customers ask","Customers ke sawal")}</h3>
  <div class="faq">${FAQ.map(f => `<details><summary>${L(f.q[0], f.q[1])}</summary><div>${f.a ? `<p>${L(f.a[0], f.a[1])}</p>` : `<p>${L("Answer waiting for approval. Until then say: \"Let me confirm that for you,\" and ask your manager.","Jawab abhi approve nahi hua. Tab tak kahein: \"Main confirm karke batata hoon,\" aur manager se poochein.")}</p>`}${f.chk ? flag(f.chk) : ""}</div></details>`).join("")}</div>`;
},

care() {
  set("care", true);
  return `
  <header class="vh"><h2>${L("Counter care: eight rules, every shift","Counter care: aath usool, har shift")}</h2>
  <p class="lede">${L("A premium counter looks clean, smells fresh and keeps every cheese at its best.","Premium counter saaf dikhta hai, taaza mehakta hai aur har cheese behtareen haalat mein rehta hai.")}</p></header>
  <div class="split"><ol class="rules">${CARE.map(r => `<li>${L(r[0], r[1])}</li>`).join("")}</ol>
  <img class="side" src="https://cdn.shopify.com/s/files/1/0953/0245/1502/files/cheese-station-board.webp?v=1797688713" alt="Cheese board with blue cheese, wedges and grapes" width="640" height="465"></div>
  <h3 class="h3">${L("How long it keeps, by family","Family ke hisaab se kitna chalta hai")}</h3>
  <div class="keeps">${FAM.map(f => `<div style="--fc:${f.c}"><b>${L(f.en, f.ur)}</b><span>${esc(CH.find(c => c.f === f.id).k)}</span></div>`).join("")}</div>
`;
},

match() {
  return `
  <header class="vh"><h2>${L("Customer match","Customer match")}</h2>
  <p class="lede">${L("A customer walks up. Pick the cheese you'd hand them. Get 8 of 11 right to finish this station.","Customer aata hai. Woh cheese chunein jo aap dein ge. 11 mein se 8 sahi karke station mukammal.")}</p></header>
  <div class="game" id="mat"></div>`;
},

quiz() {
  return `
  <header class="vh"><h2>${L("Final quiz","Final quiz")}</h2>
  <p class="lede">${L("12 questions. Score 10 or more to get your Cheese Station certificate.","12 sawal. 10 ya zyada par Cheese Station certificate.")}</p></header>
  <div class="game" id="qz"></div>`;
}
};

/* ---------- cheese quiz results to the staff register (only when this phone is signed up in the staff academy) ---------- */
const SHEET = "https://script.google.com/macros/s/AKfycbzW6vOO_mt7eeUuFTiOqwhuBHdi9Vg50h5eFgX8e1ZSEv1ulkLwvVOEnA_QWE334LNwLg/exec";
const academyState = () => { try { return JSON.parse(localStorage.getItem("rga-v1") || "{}") || {}; } catch (e) { return {}; } };
const academy = () => { try { const a = JSON.parse(localStorage.getItem("rga-v1") || "{}"); return a && a.sign && a.sign.code ? a.sign : null; } catch (e) { return null; } };
let flushing = false;
function flush() {
  if (flushing || !(S.out || []).length) return;
  flushing = true; const r = S.out[0];
  fetch(SHEET, {method: "POST", body: new URLSearchParams(r.p)}).then(x => x.text()).then(t => { flushing = false; t = t.trim(); if (t === "ok" || t === "no") { S.out = S.out.filter(x => x.key !== r.key); save(); if (t === "ok") flush(); } }, () => { flushing = false; });
}
const REPORT = true;
/* when cheese is on this person's academy path, send their path progress too */
function pathNow() {
  const a = academyState(), P = a.pathInfo || [];
  if (!P.some(x => x[0] === "cheese")) return {};
  const ok = P.filter(([id]) => id === "cheese" ? S.quiz >= 10 : !!(a.mods && a.mods[id] && a.mods[id].quiz && a.mods[id].quiz.pass));
  return {path: P.length, done: ok.length, passed: ok.map(x => x[1]).join(", ")};
}
function report(score, list, wrong) {
  const a = academy(); if (!REPORT || !a) return;
  const at = new Date().toISOString(), qt = q => q.q[0];
  S.qtries = (S.qtries || 0) + 1; S.out = S.out || [];
  S.out.push({key: "cheese|" + at, p: {kind: "progress", code: a.code, name: a.name, role: a.role, station: "Cheese knowledge", mod: "cheese", score, total: list.length, pass: score >= 10 ? "yes" : "no", wrong: wrong.map(qt).join(" | "), asked: list.map(qt).join(" | "), tries: S.qtries, ...pathNow(), at: new Date(at).toLocaleString("en-GB", {day:"numeric", month:"short", year:"numeric", hour:"numeric", minute:"2-digit"}), atiso: at}});
  save(); flush();
}
setTimeout(flush, 1500);
const PIC = {"burrata": "https://cdn.shopify.com/s/files/1/0953/0245/1502/files/Burrata_copy.png?v=1773038017", "bocconcini": "https://cdn.shopify.com/s/files/1/0953/0245/1502/files/BOCCONCINI_BITES_copy.png?v=1773038020", "ricotta": "https://cdn.shopify.com/s/files/1/0953/0245/1502/files/RICOTTA_CREAM_CHEESE_copy.jpg?v=1773038022", "paneer": "https://cdn.shopify.com/s/files/1/0953/0245/1502/files/FreshCheese01_0004_CottagePaneercopy_1.jpg?v=1773038000", "cottage": "https://cdn.shopify.com/s/files/1/0953/0245/1502/files/Cottage_Classic_copy.png?v=1773038013", "cottagehp": "https://cdn.shopify.com/s/files/1/0953/0245/1502/files/Cottage_Herb_Pepper_copy.png?v=1773038005", "feta": "https://cdn.shopify.com/s/files/1/0953/0245/1502/files/CRUMBLY_FETA_copy.jpg?v=1773038000", "halloumi": "https://cdn.shopify.com/s/files/1/0953/0245/1502/files/Halloumi_Cheese_copy.png?v=1773038001", "mascarpone": "https://cdn.shopify.com/s/files/1/0953/0245/1502/files/mascarpone_cream_CHEESE_copy.jpg?v=1773038023", "creamcheese": "https://cdn.shopify.com/s/files/1/0953/0245/1502/files/Cream_Cheese_copy.jpg?v=1773038024", "dense": "https://cdn.shopify.com/s/files/1/0953/0245/1502/files/Cream_Cheese_copy_763d4f32-7e7d-46da-8653-539d5b2627ec.jpg?v=1773038024", "cheddarcc": "https://cdn.shopify.com/s/files/1/0953/0245/1502/files/CHEDDAR_SOUS_copy.jpg?v=1773038026", "kmozz": "https://cdn.shopify.com/s/files/1/0953/0245/1502/files/46_f5ecac42-430b-440c-a52b-cb2c53626d0f.png?v=1757928594", "rmozz": "https://cdn.shopify.com/s/files/1/0953/0245/1502/files/Mozzarella_Block_copy.png?v=1773037998", "rshred": "https://cdn.shopify.com/s/files/1/0953/0245/1502/files/SHREDDED_MOZZARELLA_copy.png?v=1773038000", "kshred": "https://cdn.shopify.com/s/files/1/0953/0245/1502/files/sdgf_2c9be40e-dad5-4ca6-a19e-2f17357f751b.png?v=1757835766", "gouda": "https://cdn.shopify.com/s/files/1/0953/0245/1502/files/GOUDATriangleboxMockupcopy_10a79c68-c726-439c-8de1-2020a468f32e.jpg?v=1773037994", "herbgouda": "https://cdn.shopify.com/s/files/1/0953/0245/1502/files/GOUDA_HERB_Triangle_box_Mockup_copy.jpg?v=1773038028", "monterey": "https://cdn.shopify.com/s/files/1/0953/0245/1502/files/Monteray_Jack_Triangle_box_Mockup_copy.jpg?v=1773038014", "pepperjack": "https://cdn.shopify.com/s/files/1/0953/0245/1502/files/PEPPERJACKTriangleboxMockupcopy.jpg?v=1773037993", "swiss": "https://cdn.shopify.com/s/files/1/0953/0245/1502/files/SWISS_CHEESE_Triangle_box_Mockup_copy.jpg?v=1773038012", "emmental": "https://cdn.shopify.com/s/files/1/0953/0245/1502/files/EMMENTAL_Triangle_box_Mockup_copy.jpg?v=1773038031", "kcheddar": "https://cdn.shopify.com/s/files/1/0953/0245/1502/files/kb.png?v=1757715086", "ocheddar": "https://cdn.shopify.com/s/files/1/0953/0245/1502/files/ORANGE_CHEDDAR_Triangle_box_Mockup_copy.jpg?v=1773038010", "royal": "https://cdn.shopify.com/s/files/1/0953/0245/1502/files/Royal_ENGLISH_CHEDDAR_Triangle_box_Mockup_copy.jpg?v=1773038030", "gruyere": "https://cdn.shopify.com/s/files/1/0953/0245/1502/files/Gruyere_Triangle_box_Mockup_copy.jpg?v=1773038029", "parmesano": "https://cdn.shopify.com/s/files/1/0953/0245/1502/files/PARMESANO_Triangle_box_Mockup_copy.jpg?v=1773038013", "blue": "https://cdn.shopify.com/s/files/1/0953/0245/1502/files/BLUE_CHEESE_Triangle_box_Mockup_copy.jpg?v=1773038032", "kslices": "https://cdn.shopify.com/s/files/1/0953/0245/1502/files/PRODUCT_SIZES_011.png?v=1761996938", "wslices": "https://cdn.shopify.com/s/files/1/0953/0245/1502/files/white_CHEDDAR_slice_copy.png?v=1773038020", "oslices": "https://cdn.shopify.com/s/files/1/0953/0245/1502/files/orange_CHEDDAR_slice_copy.png?v=1773038023"};
function card(c) {
  const f = fam(c.f), k = S.learned.includes(c.id);
  return `<article class="cc ${k ? "known" : ""}" data-id="${c.id}" data-b="${c.b}" data-f="${c.f}" style="--fc:${f.c}">
   <button class="flip" type="button" aria-label="${esc(c.n)}: flip card">
    <div class="front">
     ${PIC[c.id] ? `<img class="pp" src="${PIC[c.id]}&width=480" alt="${esc(c.n)} pack" width="240" height="160" loading="lazy">` : ""}
     <span class="br">${brand(c.b)}</span>
     <h3>${esc(c.n)}</h3>
     <span class="fm">${L(f.en, f.ur)}</span>
     ${dots(c.s)}
     <p class="tt">${esc(c.t)}</p>
     <span class="hint">${L("Tap to flip","Palatne ke liye tap")}</span>
    </div>
    <div class="back">
     <dl>
      <dt>${L("Texture","Texture")}</dt><dd>${esc(c.x)}</dd>
      <dt>${L("How it's made","Kaise banta hai")}</dt><dd>${esc(c.m)}</dd>
      <dt>${L("Best for","Kis ke liye")}</dt><dd>${esc(c.u)}</dd>
      <dt>${L("Pair with","Kis ke saath")}</dt><dd>${esc(c.p)}</dd>
      <dt>${L("Keep it","Kaise rakhein")}</dt><dd>${esc(c.k)}</dd>
      <dt>${L("Milk, the authentic way","Asal tareeqe ka doodh")}</dt><dd>${esc(c.mk || "")}</dd>
      <dt>${L("Closest in Pakistan","Pakistan mein qareeb tareen")}</dt><dd>${esc(c.mp || "")}</dd>
      <dt>${L("Sold","Kaise bikta hai")}</dt><dd>${L("By weight","Wazan ke hisaab se")}</dd>
     </dl>
    </div>
   </button>
   <div class="say"><b>${L("Say it","Aise kahein")}</b><p>“${esc(L(c.say, c.sayU))}”</p><p class="up"><b>${L("Add on","Saath mein")}</b> ${esc(c.up)}</p>${c.chk ? flag(c.chk) : ""}
   <button class="btn sm know" type="button" aria-pressed="${k}">${k ? L("Known ✓","Yaad hai ✓") : L("I know this one","Yeh yaad hai")}</button></div>
  </article>`;
}

/* ---------- interactions per view ---------- */
const WIRE = {
library() {
  const cards = $("#cards"); let F = "all";
  const filt = () => {
    const q = $("#q").value.trim().toLowerCase();
    cards.querySelectorAll(".cc").forEach(el => {
      const c = ch(el.dataset.id);
      const okF = F === "all" || (F === "todo" ? !S.learned.includes(c.id) : (F === c.b || F === c.f));
      const okQ = !q || (c.n + " " + c.t + " " + c.u).toLowerCase().includes(q);
      el.hidden = !(okF && okQ);
    });
  };
  $("#filt").addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; F = b.dataset.f; $("#filt").querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", x === b)); filt(); });
  $("#q").addEventListener("input", filt);
  cards.addEventListener("click", e => {
    const fl = e.target.closest(".flip"); if (fl) { fl.parentElement.classList.toggle("flipped"); return; }
    const kn = e.target.closest(".know"); if (!kn) return;
    const el = kn.closest(".cc"), id = el.dataset.id;
    S.learned = S.learned.includes(id) ? S.learned.filter(x => x !== id) : S.learned.concat(id); save();
    const k = S.learned.includes(id); el.classList.toggle("known", k); kn.setAttribute("aria-pressed", k); kn.textContent = k ? L("Known ✓","Yaad hai ✓") : L("I know this one","Yeh yaad hai");
    $(".vh .lede b").textContent = `${S.learned.length}/31 ${L("known","yaad")}`; nav("library");
  });
  if (pending) { const el = cards.querySelector(`[data-id="${pending}"]`); pending = null; if (el) { el.scrollIntoView({block:"center"}); el.classList.add("ping"); } }
},

ladder() {
  const box = $("#lad"); let round = 0, right = 0;
  const go = () => {
    const pick = [1,2,3,4,5].map(s => shuffle(CH.filter(c => c.s === s))[0]);
    let order = shuffle(pick), next = 1, wrong = false;
    box.innerHTML = `<p class="gs">${L("Round","Round")} ${round + 1} / 3 · ${L("Right","Sahi")} ${right}</p>
     <div class="lad">${order.map(c => `<button type="button" class="lb" data-id="${c.id}"><b>${esc(c.n)}</b><span>${L(fam(c.f).en, fam(c.f).ur)}</span></button>`).join("")}</div>
     <p class="fb" aria-live="polite"></p>`;
    box.querySelector(".lad").addEventListener("click", e => {
      const b = e.target.closest(".lb"); if (!b || b.disabled) return;
      const c = ch(b.dataset.id);
      if (c.s === next) { b.disabled = true; b.classList.add("good"); b.insertAdjacentHTML("afterbegin", `<i class="pos">${next}</i>`); next++; }
      else { wrong = true; b.classList.add("bad"); setTimeout(() => b.classList.remove("bad"), 500); box.querySelector(".fb").textContent = L(`Not yet. ${c.n} is ${c.s} of 5 on strength.`,`Abhi nahi. ${c.n} taqat mein 5 mein se ${c.s} hai.`); }
      if (next > 5) {
        if (!wrong) right++;
        round++;
        box.querySelector(".fb").innerHTML = (wrong ? L("Done, with a slip or two.","Ho gaya, ek do ghalti ke saath.") : L("Perfect order!","Bilkul sahi tarteeb!")) + ` ${dots(5)}`;
        if (round < 3) box.insertAdjacentHTML("beforeend", `<button class="btn main" type="button" id="lnext">${L("Next round","Agla round")}</button>`);
        else { set("ladder", Math.max(S.ladder, right)); nav("ladder"); box.insertAdjacentHTML("beforeend", `<p class="res">${L(`You got ${right} of 3 rounds perfect.`,`Aap ke 3 mein se ${right} round bilkul sahi.`)} ${right >= 2 ? L("Station done.","Station mukammal.") : L("Get 2 perfect to finish.","Mukammal ke liye 2 bilkul sahi chahiye.")}</p><button class="btn main" type="button" id="lagain">${L("Play again","Dobara khelein")}</button>`); }
        $("#lnext")?.addEventListener("click", go);
        $("#lagain")?.addEventListener("click", () => { round = 0; right = 0; go(); });
      }
    });
  };
  go();
},

sort() {
  const box = $("#srt"); let deck, i, score, streak;
  const start = () => { deck = shuffle(CH).slice(0, 8); i = 0; score = 0; streak = 0; show(); };
  const show = () => {
    if (i >= deck.length) {
      set("sort", Math.max(S.sort, score)); nav("sort");
      box.innerHTML = `<div class="big">${score}/8</div><p class="res">${score >= 6 ? L("Station done. You know your families.","Station mukammal. Aap ko families aati hain.") : L("Score 6 to finish. Have another go.","Mukammal ke liye 6 chahiye. Dobara try karein.")}</p><button class="btn main" type="button" id="sagain">${L("Play again","Dobara khelein")}</button>`;
      $("#sagain").addEventListener("click", start); return;
    }
    const c = deck[i];
    box.innerHTML = `<p class="gs">${i + 1} / 8 · ${L("Score","Score")} ${score}${streak > 1 ? ` · ${L("Streak","Lagataar")} ${streak}` : ""}</p>
     <div class="up1"><span class="br">${brand(c.b)}</span><h3>${esc(c.n)}</h3><p>${esc(c.t)}</p></div>
     <div class="bins">${FAM.map(f => `<button type="button" data-f="${f.id}" style="--fc:${f.c}">${L(f.en, f.ur)}</button>`).join("")}</div>
     <p class="fb" aria-live="polite"></p>`;
    box.querySelector(".bins").addEventListener("click", e => {
      const b = e.target.closest("button"); if (!b || box.dataset.lock) return;
      box.dataset.lock = 1;
      const ok = b.dataset.f === c.f;
      b.classList.add(ok ? "good" : "bad");
      if (!ok) box.querySelector(`.bins [data-f="${c.f}"]`).classList.add("good");
      if (ok) { score++; streak++; } else streak = 0;
      box.querySelector(".fb").innerHTML = (ok ? L("Right. ","Sahi. ") : L("It's ","Yeh hai ") + `<b>${L(fam(c.f).en, fam(c.f).ur)}</b>. `) + esc(c.m);
      box.insertAdjacentHTML("beforeend", `<button class="btn main" type="button" id="snext">${L("Next","Agla")}</button>`);
      $("#snext").addEventListener("click", () => { delete box.dataset.lock; i++; show(); });
    });
  };
  start();
},

pitch() {
  let n = 0;
  const draw = () => { $("#chat").innerHTML = CHAT.slice(0, n).map(([w, en, ur]) => `<p class="${w}"><b>${w === "c" ? L("Customer","Customer") : L("You","Aap")}</b>${esc(L(en, ur))}</p>`).join(""); $("#cnext").disabled = n >= CHAT.length; };
  $("#cnext").addEventListener("click", () => { n = Math.min(CHAT.length, n + 1); draw(); });
  $("#call").addEventListener("click", () => { n = CHAT.length; draw(); });
  n = 2; draw();
  document.querySelector(".objs").addEventListener("click", e => { const b = e.target.closest(".obj"); if (!b) return; const o = b.classList.toggle("open"); b.setAttribute("aria-expanded", o); });
},

match() {
  const box = $("#mat"); let list, i, score;
  const start = () => { list = shuffle(SCEN); i = 0; score = 0; show(); };
  const show = () => {
    if (i >= list.length) {
      set("match", Math.max(S.match, score)); nav("match");
      box.innerHTML = `<div class="big">${score}/${list.length}</div><p class="res">${score >= 8 ? L("Station done. Customers are in good hands.","Station mukammal. Customers achay haathon mein hain.") : L("Get 8 right to finish. Try again.","Mukammal ke liye 8 sahi chahiye. Dobara try karein.")}</p><button class="btn main" type="button" id="magain">${L("Play again","Dobara khelein")}</button>`;
      $("#magain").addEventListener("click", start); return;
    }
    const s = list[i];
    box.innerHTML = `<p class="gs">${i + 1} / ${list.length} · ${L("Score","Score")} ${score}</p>
     <div class="cust"><img src="https://cdn.shopify.com/s/files/1/0953/0245/1502/files/cheese-station-hug.webp?v=1797688713" alt="" width="495" height="448"><p>${esc(L(s.q[0], s.q[1]))}</p></div>
     <div class="opts">${shuffle(s.o).map(id => `<button type="button" data-id="${id}"><b>${esc(ch(id).n)}</b><span>${L(fam(ch(id).f).en, fam(ch(id).f).ur)}</span></button>`).join("")}</div>
     <p class="fb" aria-live="polite"></p>`;
    box.querySelector(".opts").addEventListener("click", e => {
      const b = e.target.closest("button"); if (!b || box.dataset.lock) return;
      box.dataset.lock = 1;
      const ok = b.dataset.id === s.a, c = ch(s.a);
      b.classList.add(ok ? "good" : "bad");
      if (!ok) box.querySelector(`.opts [data-id="${s.a}"]`).classList.add("good");
      if (ok) score++;
      box.querySelector(".fb").innerHTML = `${ok ? L("Yes. ","Bilkul. ") : L("Better pick: ","Behtar intekhab: ") + `<b>${esc(c.n)}</b>. `}${L("Say:","Kahein:")} “${esc(L(c.say, c.sayU))}”`;
      box.insertAdjacentHTML("beforeend", `<button class="btn main" type="button" id="mnext">${L("Next customer","Agla customer")}</button>`);
      $("#mnext").addEventListener("click", () => { delete box.dataset.lock; i++; show(); });
    });
  };
  start();
},

quiz() {
  const box = $("#qz"); let list, i, score;
  let wrong = [];
  const start = () => { list = shuffle(QUIZ).slice(0, 12); i = 0; score = 0; wrong = []; show(); };
  const show = () => {
    if (i >= list.length) { set("quiz", Math.max(S.quiz, score)); report(score, list, wrong); nav("quiz"); score >= 10 ? cert(score) : fail(); return; }
    const q = list[i], ord = shuffle([0, 1, 2]);
    box.innerHTML = `<div class="qbar"><i style="width:${i / list.length * 100}%"></i></div><p class="gs">${i + 1} / ${list.length}</p>
     <p class="qq">${esc(L(q.q[0], q.q[1]))}</p>
     <div class="opts one">${ord.map(k => `<button type="button" data-k="${k}">${esc(L(q.o[k][0], q.o[k][1]))}</button>`).join("")}</div>`;
    box.querySelector(".opts").addEventListener("click", e => {
      const b = e.target.closest("button"); if (!b || box.dataset.lock) return;
      box.dataset.lock = 1;
      const ok = +b.dataset.k === q.a;
      b.classList.add(ok ? "good" : "bad");
      if (!ok) box.querySelector(`.opts [data-k="${q.a}"]`).classList.add("good");
      if (ok) score++; else wrong.push(q);
      setTimeout(() => { delete box.dataset.lock; i++; show(); }, ok ? 650 : 1500);
    });
  };
  const fail = () => { box.innerHTML = `<div class="big">${score}/12</div><p class="res">${L("You need 10 to pass. Go back over the cheese cards, then try again.","Pass ke liye 10 chahiye. Cheese cards dobara dekhein, phir try karein.")}</p><button class="btn main" type="button" id="qagain">${L("Try again","Dobara try karein")}</button> <a class="btn" href="#library">${L("Review the cards","Cards dekhein")}</a>`; $("#qagain").addEventListener("click", start); };
  const cert = sc => {
    const s = S.sign;
    box.innerHTML = `<div class="cert">
     <img src="https://cdn.shopify.com/s/files/1/0953/0245/1502/files/cheese-station-seal.webp?v=1797688713" alt="Café Reganée seal" width="720" height="549">
     <p class="ck">${L("This certifies that","Tasdeeq ki jati hai ke")}</p>
     <h3>${esc(s.name)}</h3>
     <p>${L("has completed Cheese Station training","ne Cheese Station training mukammal kar li hai")}</p>
     <p class="cs">${sc}/12 · ${esc(s.branch)} · ${esc(new Date().toLocaleDateString("en-GB", {day:"numeric", month:"long", year:"numeric"}))}</p>
     <img class="orn" src="https://cdn.shopify.com/s/files/1/0953/0245/1502/files/cheese-station-orn.webp?v=1797688713" alt="" width="200" height="40">
    </div><p class="res">${L("Screenshot your certificate and send it to your manager.","Apne certificate ka screenshot lein aur manager ko bhejein.")}</p><button class="btn" type="button" id="qagain">${L("Take it again","Dobara dein")}</button>`;
    $("#qagain").addEventListener("click", start);
  };
  if (S.quiz >= 10) cert(S.quiz); else start();
}
};

let pending = null;
document.addEventListener("click", e => { const a = e.target.closest("[data-open]"); if (a) pending = a.dataset.open; });

function route() {
  if (!S.sign) return;
  let id = location.hash.slice(1);
  if (!VIEWS[id]) id = "home";
  nav(id);
  root.innerHTML = VIEWS[id]();
  WIRE[id]?.();
  root.focus({preventScroll:true});
  window.scrollTo(0, 0);
}

function lang(l) {
  S.lang = l; save();
  document.documentElement.lang = l === "ur" ? "ur-Latn" : "en";
  document.querySelectorAll(".lang button").forEach(b => b.setAttribute("aria-pressed", b.dataset.l === l));
  if (!S.sign) {
    const keep = ["sn","sb","sr","sa"].map(id => { const e = document.getElementById(id); return e ? (e.type === "checkbox" ? e.checked : e.value) : null; });
    gate();
    ["sn","sb","sr","sa"].forEach((id, i) => { const e = document.getElementById(id); if (e && keep[i] !== null) { if (e.type === "checkbox") e.checked = keep[i]; else e.value = keep[i]; } });
  } else if (!$("#gate").hidden) receipt(); else route();
}
document.querySelectorAll(".lang button").forEach(b => b.addEventListener("click", () => lang(b.dataset.l)));
addEventListener("hashchange", route);
$("#reset").addEventListener("click", () => {
  const ok = $("#resetbox");
  ok.hidden = !ok.hidden;
});
$("#resetyes").addEventListener("click", () => { const l = S.lang; S = Object.assign({}, blank, {lang:l}); save(); location.hash = ""; $("#resetbox").hidden = true; $("#gate").hidden = false; gate(); });
$("#resetno").addEventListener("click", () => { $("#resetbox").hidden = true; });

document.documentElement.lang = S.lang === "ur" ? "ur-Latn" : "en";
document.querySelectorAll(".lang button").forEach(b => b.setAttribute("aria-pressed", b.dataset.l === S.lang));
{
  const ok = document.getElementById("posted-ok") || /contact_posted=true/.test(location.search);
  const er = document.getElementById("posted-err");
  if (S.pending && ok) {
    S.sign = Object.assign({}, S.pending, {sent:true}); delete S.pending; save();
    try { history.replaceState(null, "", location.pathname); } catch (x) {}
    document.body.classList.add("locked"); $("#gate").hidden = false; receipt();
  } else if (S.sign) open();
  else {
    gate();
    if (S.pending) {
      const p = S.pending; $("#sn").value = p.name; $("#sb").value = p.branch; $("#sr").value = p.role; $("#sa").checked = true;
      $("#serr").textContent = L("Please tap Sign and open again.","Dobara Sign karein aur kholein par tap karein.");
    }
  }
}
}
