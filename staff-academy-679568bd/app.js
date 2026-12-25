/* Café Reganée staff academy. Progress stays in this browser; on the live page the sign-up and documents go to the private staff register. */
(() => {
"use strict";
const KEY = "rga-v1";
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
let S = {};
try { S = JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch (e) { S = {}; }
S.mods = S.mods || {}; S.lang = S.lang || "en"; S.ck = S.ck || {};
/* Dec 25 2026: Asad cleared all training results so everyone starts again; reset progress on phones once, keep the sign-up and documents */
if (S.reset !== 1) { if (S.sign && Object.keys(S.mods).length) S.resetNote = 1; S.mods = {}; S.out = []; S.bf = 1; S.reset = 1; try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
const L = (en, ur) => S.lang === "ur" && ur ? ur : en;
const T = a => Array.isArray(a) ? L(a[0], a[1]) : a;
const today = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
const strip = s => String(s).replace(/<[^>]+>/g, "");
const CHEESE_URL = "/cheese-training-7c2e91d4/";
const ALL = MODS;
const OLDROLE = {"Cheese station": "Island counter (bakery, ice cream, cheese)", "Island counter (bakery, ice cream)": "Island counter (bakery, ice cream, cheese)"};
/* Cheese knowledge lives on its own page (Asad, Dec 20); for the island counter it is a required station on the path (Asad, Dec 25) */
const CHEESE_MOD = {id: "cheese", ext: true, n: ["Cheese knowledge", "Cheese knowledge"], who: ["Island counter. Opens on its own page", "Island counter. Alag page par khulta hai"], st: "wheel", cards: [], seq: [], sc: [], quiz: []};
const cheeseS = () => { try { return JSON.parse(localStorage.getItem("kcs-v1") || "{}") || {}; } catch (e) { return {}; } };
const byId = id => id === "cheese" ? CHEESE_MOD : ALL.find(m => m.id === id);
const goto = id => id === "cheese" ? CHEESE_URL : `#m/${id}/learn`;
const shuffle = a => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const MS = id => (S.mods[id] = S.mods[id] || {known: [], seq: [], sc: {}, quiz: null});
const seal = (cls = "seal") => `<img class="${cls} lt" src="${IM("seal-light")}" alt="Café Reganée seal" width="720" height="549"><img class="${cls} dk" src="${IM("seal-dark")}" alt="" width="720" height="549">`;
const IM = n => (window.ACADEMY_IMG && window.ACADEMY_IMG[n + ".webp"]) || `img/${n}.webp`;
const CHEV = `<svg viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>`;
const canSpeak = "speechSynthesis" in window && typeof SpeechSynthesisUtterance === "function";
const speak = t => { try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(strip(t)); u.lang = "en-GB"; u.rate = .95; speechSynthesis.speak(u); } catch (e) {} };
let openCard = null;

/* ---------- progress ---------- */
function prog(id) {
  if (id === "cheese") { const c = cheeseS(); return [c.fam, (c.learned || []).length >= 20, (c.ladder || 0) >= 2, (c.sort || 0) >= 6, c.pitch, c.care, (c.match || 0) >= 8, (c.quiz || 0) >= 10].filter(Boolean).length / 8; }
  const m = byId(id);
  const s = MS(id);
  return Math.min(1, s.known.length / m.cards.length * .25 + (s.std ? .1 : 0) + s.seq.length / m.seq.length * .1 + Object.keys(s.sc).length / m.sc.length * .2 + (s.quiz && s.quiz.pass ? .35 : 0));
}
const passed = id => id === "cheese" ? (cheeseS().quiz || 0) >= 10 : !!(S.mods[id] && S.mods[id].quiz && S.mods[id].quiz.pass);
const path = () => (S.sign && (ROLES[S.sign.role] || ROLES[OLDROLE[S.sign.role]])) || ["core", "service"];
const isSup = () => S.sign && S.sign.role === "Floor supervisor";
const tabDone = (m, k) => { const s = MS(m.id); return k === "learn" ? s.known.length === m.cards.length : k === "std" ? !!s.std : k === "steps" ? s.seq.length === m.seq.length : k === "live" ? Object.keys(s.sc).length === m.sc.length : k === "check" ? passed(m.id) : false; };

/* ---------- NDA gate ---------- */
const NDA = `<h3>Staff confidentiality agreement</h3>
<p>Between Khaas Dairies Pvt. Ltd., trading as Khaas Foods and Reganée ("the Company"), and the staff member named below.</p>
<ol>
<li><b>What is confidential.</b> Everything in this training, and anything you learn at work that is not public: recipes and how our food and cheese are made, farm and supplier details, costs, margins and pricing plans, new products before launch, customer details, and our internal systems.</li>
<li><b>What you agree to.</b> Keep it secret. Use it only to do your job. Do not copy, photograph, screenshot, record or share this training or its contents with anyone outside the Company, including on WhatsApp or social media.</li>
<li><b>Customer details.</b> Never share a customer's name, number, address or order with anyone outside the Company.</li>
<li><b>When you leave.</b> Return or delete all Company material. These promises continue for 2 years after you leave, and for trade secrets as long as they stay secret.</li>
<li><b>Not covered.</b> Information that is already public through no fault of yours, or that the law requires you to share.</li>
<li><b>If broken.</b> Breaking this agreement can lead to disciplinary action, up to dismissal, and the Company may take legal action.</li>
<li><b>Law.</b> This agreement follows the laws of Pakistan, with the courts of Lahore.</li>
</ol>
<h3>Mukhtasar Roman Urdu mein</h3>
<p>Is training ki har baat, aur kaam par jo bhi andar ki baat aap seekhte hain (recipes, khana aur cheese banane ka tareeqa, farm, costs, prices, naye products, customers ki details) <b>raaz</b> hai. Isay sirf apne kaam ke liye istemal karein. Company se bahar kisi ko na dikhayen, na screenshot lein, na WhatsApp karein. Naukri chhorne ke baad bhi 2 saal tak yeh wada qaim hai. Todne par disciplinary action, naukri se farigh, aur qanooni karwai ho sakti hai.</p>`;

function gate() {
  document.body.classList.add("locked");
  const g = $("#gate"); g.hidden = false;
  g.innerHTML = `<div class="gwrap">
   ${LIVE() ? "" : `<p class="pv">${L("Preview: nothing you type here is sent anywhere. It stays on this phone.","Preview: yahan jo likhein ge woh kahin nahi jata, sirf is phone par rehta hai.")}</p>`}
   ${seal()}
   <h1>${L("Join the Café Reganée staff academy","Café Reganée staff academy join karein")}</h1>
   <p class="lede">${L("Sign up once: read and sign the agreement, add your details, then upload your CNIC and CV. Your training opens straight after.","Ek dafa sign up karein: agreement parh kar sign karein, apni details likhein, phir CNIC aur CV upload karein. Us ke baad training khul jayegi.")}</p>
   <div class="nda" tabindex="0" aria-label="Agreement text">${NDA}</div>
   <form id="sign" novalidate>
    <label for="sn">${L("Your full name","Aap ka poora naam")}</label><input id="sn" autocomplete="name">
    <label for="se">${L("Your email (if you have one)","Aap ka email (agar hai)")}</label><input id="se" type="email" inputmode="email" autocomplete="email">
    <label for="sfn">${L("Father's name","Walid ka naam")}</label><input id="sfn" autocomplete="off">
    <div class="two"><div><label for="sph">${L("Mobile number","Mobile number")}</label><input id="sph" type="tel" inputmode="tel" placeholder="03xx xxxxxxx"></div>
     <div><label for="sjd">${L("Joining date","Joining ki tareekh")}</label><input id="sjd" type="date"></div></div>
    <label for="sad">${L("Home address","Ghar ka pata")}</label><textarea id="sad" rows="2"></textarea>
    <div class="two"><div><label for="sb">${L("Where you work","Kahan kaam karte hain")}</label>
      <select id="sb"><option value="">${L("Choose","Chunein")}</option>${["Café Reganée, DHA Phase 8","Khaas Askari 11","Khaas Falcon","Gurumangat Road","Other"].map(b => `<option>${b}</option>`).join("")}</select></div>
     <div><label for="sr">${L("Your role","Aap ka kaam")}</label>
      <select id="sr"><option value="">${L("Choose","Chunein")}</option>${Object.keys(ROLES).map(b => `<option>${esc(b)}</option>`).join("")}</select></div></div>
    <label class="tick" style="margin-top:18px"><input type="checkbox" id="sa"> <span>${L("I have read this agreement and I agree to it. Typing my name above is my signature.","Main ne yeh agreement parh liya hai aur main is se ittefaq karta/karti hoon. Upar likha naam mera signature hai.")}</span></label>
    <p class="err" id="serr" role="alert"></p>
    <button class="btn main" type="submit">${L("Sign and open","Sign karein aur kholein")}</button>
   </form></div>`;
  const nf = document.getElementById("ndaform"), sf = $("#sign");
  if (nf) {
    nf.querySelector(".vis")?.remove();
    const vis = document.createElement("div"); vis.className = "vis";
    while (sf.firstChild) vis.appendChild(sf.firstChild);
    nf.appendChild(vis); nf.noValidate = true; nf.hidden = false;
    sf.replaceWith(nf);
    vis.querySelector("button[type=submit]").addEventListener("click", sign);
    if (S.pending) { const p = S.pending, f = (id, v) => { if ($(id) && v) $(id).value = v; }; f("#sn", p.name); f("#se", p.email); f("#sfn", p.father); f("#sph", p.phone); f("#sjd", p.join); f("#sad", p.address); f("#sb", p.branch); f("#sr", p.role); }
  } else sf.addEventListener("submit", ev => { ev.preventDefault(); sign(ev); });
}
const SHEET = "https://script.google.com/macros/s/AKfycbzW6vOO_mt7eeUuFTiOqwhuBHdi9Vg50h5eFgX8e1ZSEv1ulkLwvVOEnA_QWE334LNwLg/exec";
const post = (body, ms) => {
  const c = typeof AbortController === "function" ? new AbortController() : null;
  const t = setTimeout(() => { if (c) c.abort(); }, ms);
  return fetch(SHEET, {method: "POST", body, signal: c ? c.signal : undefined}).then(res => res.text()).then(x => { clearTimeout(t); return x.trim(); }, e => { clearTimeout(t); throw e; });
};
const LIVE = () => !!document.getElementById("ndaform") || !!window.ACADEMY_DIRECT;
const when = iso => new Date(iso).toLocaleString("en-GB", {day:"numeric", month:"short", year:"numeric", hour:"numeric", minute:"2-digit"});
const keep = p => ({name: p.name, email: p.email, join: p.join, branch: p.branch, role: p.role, at: p.at, code: p.code});
/* ---------- training results to the staff register ---------- */
let flushing = false;
function flush() {
  if (!window.ACADEMY_DIRECT || flushing || !S.sign || !(S.out || []).length) return;
  flushing = true; const r = S.out[0];
  post(new URLSearchParams(r.p), 20000).then(t => { flushing = false; if (t === "ok" || t === "no") { S.out = S.out.filter(x => x.key !== r.key); save(); if (t === "ok") flush(); } }, () => { flushing = false; });
}
function track(m, right, total, pass, wrong, at, asked, tries) {
  if (!window.ACADEMY_DIRECT || !S.sign) return;
  const P = path(), key = m.id + "|" + at; S.out = S.out || [];
  if (!S.out.some(x => x.key === key)) S.out.push({key, p: {kind: "progress", code: S.sign.code, name: S.sign.name, role: S.sign.role, station: m.n[0], mod: m.id, score: right, total, pass: pass ? "yes" : "no", wrong: wrong.map(q => strip(q.q)).join(" | "), asked: (asked || []).map(q => strip(q.q)).join(" | "), tries: tries || "", ...practice(m), at: when(at), atiso: at, path: P.length, done: P.filter(passed).length, passed: P.filter(passed).map(id => byId(id).n[0]).join(", ")}});
  save(); flush();
}
function practice(m) {
  const s = MS(m.id), sm = s.stepMiss || {}, done = Object.keys(sm);
  const sc = Object.values(s.sc || {});
  return {steps: done.length ? done.reduce((a, k) => a + sm[k], 0) + " wrong taps in " + done.length + "/" + m.seq.length + " games" : "", sit: sc.length ? sc.filter(x => !x).length + " of " + sc.length + " wrong" : ""};
}
function backfill() {
  if (!window.ACADEMY_DIRECT || !S.sign || S.bf) return;
  S.bf = 1; save();
  ALL.forEach(m => { const q = S.mods[m.id] && S.mods[m.id].quiz; if (q && q.at) track(m, q.best || 0, m.quiz.length, !!q.pass, [], q.at, [], q.tries || ""); });
}
let sending = false;
function sign(ev) {
  const v = id => ($(id).value || "").trim();
  const n = v("#sn"), m = v("#se"), fn = v("#sfn"), ph = v("#sph"), jd = v("#sjd"), ad = v("#sad"), b = v("#sb"), r = v("#sr"), a = $("#sa").checked;
  const err = n.length < 3 ? L("Type your full name.","Apna poora naam likhein.") : m && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(m) ? L("Check your email address, or leave it empty.","Email address check karein, ya khaali chhor dein.") : fn.length < 3 ? L("Type your father's name.","Walid ka naam likhein.") : !/^[+]?[0-9][0-9 -]{8,15}$/.test(ph) ? L("Type your mobile number.","Apna mobile number likhein.") : !jd ? L("Choose your joining date.","Joining ki tareekh chunein.") : ad.length < 8 ? L("Type your home address.","Ghar ka pata likhein.") : !b ? L("Choose where you work.","Kahan kaam karte hain, chunein.") : !r ? L("Choose your role.","Apna kaam chunein.") : !a ? L("Tick the box to agree.","Ittefaq ke liye box tick karein.") : "";
  $("#serr").textContent = err;
  if (err || sending) { if (ev && ev.preventDefault) ev.preventDefault(); return; }
  const at = new Date(), p2 = x => String(x).padStart(2, "0");
  const code = `CS-${String(at.getFullYear()).slice(2)}${p2(at.getMonth() + 1)}${p2(at.getDate())}-${Math.random().toString(36).slice(2, 6).toUpperCase().padEnd(4, "X")}`;
  const rec = {name: n, email: m, father: fn, phone: ph, join: jd, address: ad, branch: b, role: r, at: at.toISOString(), code};
  const fm = document.getElementById("ndaform");
  if (fm && ev && fm.contains(ev.target)) {
    sending = true; S.pending = rec; save();
    try { if (navigator.sendBeacon) navigator.sendBeacon(SHEET, new URLSearchParams({at: when(rec.at), code, name: n, father: fn, email: m, mobile: ph, address: ad, join: jd, branch: b, role: r})); } catch (e) {}
    const put = (k, val) => { const x = fm.querySelector(`[data-k="${k}"]`); if (x) x.value = val; };
    { const em = fm.querySelector('[name="contact[email]"]'); if (em) em.value = m; }
    const add = (k, val) => { let x = fm.querySelector(`input[name="contact[${k}]"]`); if (!x) { x = document.createElement("input"); x.type = "hidden"; x.name = `contact[${k}]`; fm.appendChild(x); } x.value = val; };
    add("Father's name", fn); add("Mobile", ph); add("Home address", ad); add("Joining date", jd);
    put("name", n); put("branch", b); put("role", r); put("at", when(rec.at)); put("code", code);
    put("body", `Staff academy sign-up\nName: ${n}\nFather's name: ${fn}\nEmail: ${m}\nMobile: ${ph}\nHome address: ${ad}\nJoining date: ${jd}\nWorks at: ${b}\nRole: ${r}\nSigned: ${when(rec.at)} (phone time)\nReceipt code: ${code}\nAgreement: Staff confidentiality agreement`);
    $("#serr").textContent = L("Saving your signature…","Aap ka signature save ho raha hai…");
    setTimeout(() => {
      if (!S.pending || S.sign) return;
      $("#serr").innerHTML = L("The office email copy could not be sent right now. Your sign-up is still in the staff register.","Office ki email copy abhi nahi ja saki. Aap ka sign-up staff register mein hai.") + ` <button type="button" class="btn sm" id="fallback">${L("Continue","Aage barhein")}</button>`;
      $("#fallback").onclick = () => { S.sign = Object.assign(keep(S.pending), {sent: false}); delete S.pending; sending = false; save(); receipt(); };
    }, 25000);
    return; /* the real submit goes to Shopify */
  }
  if (ev && ev.preventDefault) ev.preventDefault();
  if (window.ACADEMY_DIRECT) {
    sending = true; S.pending = rec; save();
    $("#serr").textContent = L("Saving your sign-up…","Aap ka sign-up save ho raha hai…");
    const btn = $("#sign button[type=submit]"); if (btn) btn.disabled = true;
    const params = new URLSearchParams({at: when(rec.at), code, name: n, father: fn, email: m, mobile: ph, address: ad, join: jd, branch: b, role: r});
    const slow = setTimeout(() => { if (sending) $("#serr").textContent = L("Still saving. This can take a few seconds…","Abhi save ho raha hai. Chand second lag sakte hain…"); }, 5000);
    let finished = false;
    const done = sent => { if (finished) return; finished = true; clearTimeout(slow); S.sign = Object.assign(keep(rec), {sent}); delete S.pending; sending = false; save(); receipt(); };
    post(params, 15000).then(t => {
      if (t === "ok") return done(true);
      if (t === "no") { finished = true; clearTimeout(slow); sending = false; if (btn) btn.disabled = false; $("#serr").textContent = L("The register didn't accept these details. Check them and tap Sign again.","Register ne yeh details qubool nahi kin. Check karke dobara Sign dabayen."); return; }
      throw new Error(t);
    }).catch(() => {
      try { if (navigator.sendBeacon) navigator.sendBeacon(SHEET, params); } catch (e) {}
      done(false);
    });
    return;
  }
  S.sign = keep(rec); save(); receipt();
}
function receipt() {
  const s = S.sign, g = $("#gate");
  g.innerHTML = `<div class="gwrap"><div class="receipt">
   ${seal()}
   <p class="rk">${L("Signed","Sign ho gaya")}</p>
   <dl><dt>${L("Name","Naam")}</dt><dd>${esc(s.name)}</dd><dt>${L("Works at","Kaam ki jagah")}</dt><dd>${esc(s.branch)}</dd><dt>${L("Role","Kaam")}</dt><dd>${esc(s.role)}</dd>
   <dt>${L("Signed at","Waqt")}</dt><dd>${new Date(s.at).toLocaleString("en-PK")}</dd><dt>${L("Receipt","Receipt")}</dt><dd class="code">${esc(s.code)}</dd></dl>
   <p class="small">${LIVE() && s.sent === false ? L("Your sign-up was sent, but the register didn't confirm it in time. Write down your receipt code and show this screen to your supervisor.","Aap ka sign-up bhej diya gaya, lekin register ne waqt par confirm nahi kiya. Apna receipt code likh lein aur yeh screen supervisor ko dikhayen.") : LIVE() ? L("Your details are in the staff register. Show this receipt to your supervisor.","Aap ki details staff register mein hain. Yeh receipt supervisor ko dikhayen.") : L("In the live version this also adds your row to the staff register.","Live version mein yeh staff register mein aap ki row bhi daal dega.")}</p>
   <button class="btn main" id="go" type="button">${L("Next: your documents","Agla: aap ke documents")}</button></div></div>`;
  $("#go").onclick = docs;
}
const DOCS = [["front","CNIC front","CNIC ka saamne wala hissa","image/*"],["back","CNIC back","CNIC ka peeche wala hissa","image/*"],["cv","CV","CV","image/*,.pdf,.doc,.docx"]];
const b64 = buf => { let t = "", a = new Uint8Array(buf); for (let i = 0; i < a.length; i += 32768) t += String.fromCharCode.apply(null, a.subarray(i, i + 32768)); return btoa(t); };
async function shrink(file) {
  if (!/^image\/(jpeg|png|webp)$/.test(file.type) || !window.createImageBitmap) return null;
  try { const bm = await createImageBitmap(file); const k = Math.min(1, 1800 / Math.max(bm.width, bm.height)); const c = document.createElement("canvas"); c.width = Math.round(bm.width * k); c.height = Math.round(bm.height * k); c.getContext("2d").drawImage(bm, 0, 0, c.width, c.height); const blob = await new Promise(res => c.toBlob(res, "image/jpeg", .85)); return blob ? {mime: "image/jpeg", buf: await blob.arrayBuffer()} : null; } catch (e) { return null; }
}
async function upload(f, k) {
  let mime = f.type || (/\.pdf$/i.test(f.name) ? "application/pdf" : /\.docx$/i.test(f.name) ? "application/vnd.openxmlformats-officedocument.wordprocessingml.document" : /\.doc$/i.test(f.name) ? "application/msword" : /\.hei[cf]$/i.test(f.name) ? "image/heic" : "");
  if (!/^(image\/(jpeg|png|webp|heic|heif)|application\/pdf|application\/msword|application\/vnd\.openxmlformats-officedocument\.wordprocessingml\.document)$/.test(mime)) return "type";
  try {
    const small = await shrink(f), buf = small ? small.buf : await f.arrayBuffer(); if (small) mime = small.mime;
    if (buf.byteLength > 6e6) return "big";
    return await post(new URLSearchParams({code: S.sign.code, doc: k, mime, data: b64(buf)}), 60000);
  } catch (e) { return "net"; }
}
function docs() {
  const g = $("#gate"); S.docs = S.docs || {};
  g.hidden = false; document.body.classList.add("locked");
  g.innerHTML = `<div class="gwrap">${LIVE() ? "" : `<p class="pv">${L("Preview: files you pick here are not uploaded anywhere.","Preview: yahan chuni gayi files kahin upload nahi hotin.")}</p>`}
   <h1>${L("Your documents","Aap ke documents")}</h1>
   <p class="lede">${L("A clear photo of each side of your CNIC, and your CV. They go straight to the company's private staff folder, never to the website.","CNIC ke dono taraf ki saaf tasveer, aur apna CV. Yeh seedha company ke private staff folder mein jate hain, website par nahi.")}</p>
   <div class="docs">${DOCS.map(([k, en, ur, acc]) => `<label class="doc${S.docs[k] ? " ok" : ""}" for="f-${k}"><b>${L(en, ur)}</b><span id="n-${k}">${S.docs[k] ? esc(S.docs[k]) : L("Tap to choose a file","File chunne ke liye tap karein")}</span><input id="f-${k}" type="file" accept="${acc}" data-k="${k}"></label>`).join("")}</div>
   <p class="err" id="derr" role="alert"></p>
   <button class="btn main" id="dgo" type="button">${L("Open my training","Meri training kholein")}</button>
   <button class="btn" id="dskip" type="button">${L("Do it later","Baad mein")}</button>
   <p class="small">${L("Your supervisor will remind you if anything is missing.","Kuch reh gaya to supervisor yaad dila dega.")}</p></div>`;
  $$(".doc input").forEach(x => x.onchange = async () => {
    const f = x.files && x.files[0], k = x.dataset.k, lab = $("#n-" + k), box = x.closest(".doc"); if (!f) return;
    if (!LIVE()) { if (f.size > 8e6) { lab.textContent = L("That file is over 8 MB. Take a smaller photo.","File 8 MB se bari hai. Chhoti tasveer lein."); return; } S.docs[k] = f.name; save(); lab.textContent = f.name; box.classList.add("ok"); return; }
    lab.textContent = L("Uploading…","Upload ho raha hai…"); box.classList.remove("ok");
    const t = await upload(f, k);
    if (t === "ok") { S.docs[k] = f.name; save(); box.classList.add("ok"); lab.textContent = L("Uploaded \u2713","Upload ho gaya \u2713"); }
    else lab.textContent = t === "type" ? L("Choose a photo, PDF or Word file.","Photo, PDF ya Word file chunein.") : t === "big" ? L("Too big. Choose a file under 6 MB.","Bohat bari. 6 MB se chhoti file chunein.") : t === "nocode" ? L("Your sign-up wasn't found. Show this screen to your supervisor.","Aap ka sign-up nahi mila. Yeh screen supervisor ko dikhayen.") : L("That didn't upload. Check your internet and try again.","Upload nahi hua. Internet check karke dobara try karein.");
  });
  const open = () => { g.hidden = true; document.body.classList.remove("locked"); wm(); location.hash = "#home"; route(); };
  $("#dgo").onclick = () => { const miss = DOCS.filter(d => !S.docs[d[0]]); if (miss.length) { $("#derr").textContent = L(`Still missing: ${miss.map(d => d[1]).join(", ")}. Or tap Do it later.`, `Abhi baqi: ${miss.map(d => d[2]).join(", ")}. Ya Baad mein dabayen.`); return; } open(); };
  $("#dskip").onclick = open;
}
function wm() { const s = S.sign; if (s) $("#wm").textContent = Array(240).fill(`${s.name} · ${s.code}`).join("   "); }

/* ---------- header steps ---------- */
const TABS = [["learn","Learn","Seekhein"],["std","Standards","Meyaar"],["steps","Steps","Qadam"],["live","Situations","Halaat"],["say","Say it","Kya kehna hai"],["check","Check","Imtihaan"]];
function head(m, tab) {
  const nav = $("#tabs");
  if (!m) { nav.innerHTML = ""; nav.hidden = true; return; }
  nav.hidden = false;
  nav.innerHTML = `<a href="#home" class="bk">\u2190 ${L("Home","Home")}</a>` + TABS.map(([k, en, ur], i) => `<a href="#m/${m.id}/${k}" class="${k === tab ? "on" : ""} ${tabDone(m, k) ? "dn" : ""}"><i>${tabDone(m, k) ? "\u2713" : i + 1}</i>${L(en, ur)}</a>`).join("");
  const on = nav.querySelector(".on"); if (on && on.scrollIntoView) try { on.scrollIntoView({block: "nearest", inline: "center"}); } catch (e) {}
}

/* ---------- home ---------- */
function qod() {
  const P = path(), d = new Date(), seed = d.getFullYear() * 400 + d.getMonth() * 32 + d.getDate();
  const pool = P.filter(id => id !== "cheese").flatMap(id => byId(id).quiz.map(q => ({...q, m: byId(id)})));
  return pool[seed % pool.length];
}
function home() {
  head(null);
  const s = S.sign, P = path(), done = P.filter(passed).length, nextId = P.find(id => !passed(id));
  S.pathInfo = P.map(id => [id, byId(id).n[0]]); save();
  const q = qod();
  $("#view").innerHTML = `
  <section class="band"><div class="wrap"><div>
    <p class="kick">${L("Staff academy","Staff academy")}</p>
    <h1>${L("Hello","Salaam")} ${esc((s.name || "").split(" ")[0])}.</h1>
    <p class="lede">${L(`You're training as <b>${esc(s.role)}</b>. Pass each station on your path, in order, to earn your Café Reganée certificate.`,`Aap <b>${esc(s.role)}</b> ki training kar rahe hain. Apne raaste ka har station tarteeb se pass karein aur Café Reganée certificate hasil karein.`)}</p>
    <div class="meter"><span>${done} / ${P.length} ${L("passed","pass")}</span><span class="bar2"><i style="width:${P.length ? done / P.length * 100 : 0}%"></i></span></div>
    ${nextId ? `<a class="btn main" href="${goto(nextId)}">${prog(nextId) > 0 ? L("Continue","Jaari rakhein") : L("Start","Shuru karein")}: ${T(byId(nextId).n)}</a>` : `<a class="btn main" href="#cert">${L("See my certificate","Mera certificate")}</a>`}
   </div>${seal()}</div></section>
  <div class="wrap">
   ${S.resetNote ? `<p class="flag" style="margin-top:20px"><b>${L("Fresh start:","Naye sire se:")}</b>${L("Training results were cleared on 25 December, so everyone takes every station again. Your sign-up and documents are still saved.","25 December ko training results saaf kar diye gaye, is liye sab har station dobara karein ge. Aap ka sign-up aur documents mehfooz hain.")}</p>` : ""}
   ${DOCS.some(d => !(S.docs || {})[d[0]]) ? `<p class="flag" style="margin-top:20px"><b>${L("Documents:","Documents:")}</b>${L(`${DOCS.filter(d => (S.docs || {})[d[0]]).length} of 3 uploaded.`, `3 mein se ${DOCS.filter(d => (S.docs || {})[d[0]]).length} upload.`)} <a href="#docs">${L("Upload the rest","Baqi upload karein")}</a></p>` : ""}
   <div class="find"><svg viewBox="0 0 24 24" fill="none" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
    <input id="q" type="search" placeholder="${L("Quick find: oven, float, allergy, matcha…","Dhoondein: oven, float, allergy, matcha…")}" aria-label="${L("Search the training","Training mein dhoondein")}" autocomplete="off"></div>
   <div class="hits" id="hits"></div>
   <h2>${L("Your path","Aap ka raasta")}</h2>
   <ol class="journey">${P.map(id => { const m = byId(id), pc = Math.round(prog(id) * 100), dn = passed(id), nx = id === nextId;
     return `<li><a class="${dn ? "dn" : ""} ${nx ? "nx" : ""}" href="${goto(id)}"><b>${T(m.n)}</b><span class="who">${T(m.who)}</span><span class="st">${dn ? L("Passed","Pass") : nx ? L("Up next","Agla") : pc ? pc + "%" : ""}</span><span class="mb"><i style="width:${pc}%"></i></span></a></li>`; }).join("")}</ol>
   ${isSup() ? `<h2>${L("Supervisor tools","Supervisor tools")}</h2><div class="tools">
     <a class="tool" href="#checks"><b>${L("Shift checklists","Shift checklists")}</b><span>${L("Opening, rounds, closing and handover. Ticks clear each day.","Opening, rounds, closing aur handover. Har din naye sire se.")}</span></a>
     <a class="tool" href="#spot"><b>${L("Spot check","Spot check")}</b><span>${L("Five quick questions to test a team member at their station.","Team member ko station par paanch sawal.")}</span></a></div>` : ""}
   ${q ? `<h2>${L("Question of the day","Aaj ka sawal")}</h2><div class="qod"><p class="small">${T(q.m.n)}</p><p class="qq">${q.q}</p><div class="opts" id="qd">${q.o.map((o, j) => `<button type="button" data-j="${j}">${o}</button>`).join("")}</div><p class="fb" id="qdf"></p></div>` : ""}
   <h2>${L("Every other station","Baqi stations")}</h2>
   <p class="lede">${L("Knowing the station next to yours makes the whole café faster.","Saath wala station jaanna poore café ko tez banata hai.")}</p>
   <div class="grid">${ALL.filter(m => !P.includes(m.id)).map(m => `<a class="tile" href="#m/${m.id}/learn"><img src="${IM("st-" + m.st)}" alt="" width="200" height="200" loading="lazy"><span><b>${T(m.n)}</b><span>${passed(m.id) ? L("Passed","Pass") : T(m.who)}</span></span></a>`).join("") || `<p>${L("Every station is on your path.","Har station aap ke raaste mein hai.")}</p>`}</div>
   <h2>${L("Product knowledge","Product knowledge")}</h2>
   <div class="grid"><a class="tile" href="${CHEESE_URL}" target="_blank" rel="noopener"><img src="${IM("st-wheel")}" alt="" width="200" height="200" loading="lazy"><span><b>${L("Cheese knowledge","Cheese knowledge")}</b><span>${L("Every Reganée and Khaas cheese: types, tasting notes, care and selling. Opens separately.","Har Reganée aur Khaas cheese: qisam, zaiqa, dekh bhaal aur selling. Alag khulta hai.")}</span></span></a></div>
  </div>`;
  if (q) $$("#qd button").forEach(b => b.onclick = () => { const ok = +b.dataset.j === q.a; $$("#qd button").forEach(x => { x.disabled = true; if (+x.dataset.j === q.a) x.classList.add("good"); }); if (!ok) b.classList.add("bad"); $("#qdf").innerHTML = `<b>${ok ? L("Right.","Sahi.") : L("Not quite.","Nahi.")}</b> ${q.why}`; });
  const IDX = MODS.flatMap(m => m.cards.map((c, i) => ({m, i, c, t: strip([c.h, c.t, ...c.b].join(" ")).toLowerCase()})));
  $("#q").oninput = e => {
    const w = e.target.value.trim().toLowerCase().split(/\s+/).filter(x => x.length > 1);
    $("#hits").innerHTML = !w.length ? "" : (IDX.filter(x => w.every(k => x.t.includes(k))).slice(0, 8).map(x => `<button class="hit" type="button" data-m="${x.m.id}" data-i="${x.i}"><b>${x.c.h}</b><span>${T(x.m.n)} · ${x.c.t}</span></button>`).join("") || `<p class="small">${L("Nothing found. Try another word.","Kuch nahi mila. Koi aur lafz.")}</p>`);
    $$("#hits .hit").forEach(b => b.onclick = () => { openCard = +b.dataset.i; location.hash = `#m/${b.dataset.m}/learn`; });
  };  backfill(); flush();
}

/* ---------- module views ---------- */
function intro(m, tab) {
  return `<section class="mh"><img class="pic" src="${IM("st-" + m.st)}" alt="" width="200" height="200">
   <p class="kick">${T(m.who)}</p><h1>${T(m.n)}</h1>
   <div class="meter"><span class="small">${Math.round(prog(m.id) * 100)}%</span><span class="bar2"><i style="width:${Math.round(prog(m.id) * 100)}%"></i></span>${tab === "learn" && !passed(m.id) ? `<a class="skip" href="#m/${m.id}/check">${L("Know it already? Take the check","Pehle se aata hai? Imtihaan dein")}</a>` : ""}</div></section>`;
}
const nextBtn = (m, k, en, ur) => `<div class="next"><a class="btn main" href="#m/${m.id}/${k}">${L(en, ur)} \u2192</a></div>`;
function learn(m) {
  const s = MS(m.id);
  return `${intro(m, "learn")}<p class="lede">${T(m.intro)}</p>
  <div class="own"><b>${L("Your job at this station","Is station par aap ka kaam")}</b><ul>${m.own.map(o => `<li>${o}</li>`).join("")}</ul></div>
  <p class="up"><b>${s.known.length} / ${m.cards.length}</b> ${L("learned. Open each card, read it, then tap Got it.","seekh liye. Har card kholein, parhein, phir Got it dabayen.")}</p>
  <div class="cards">${m.cards.map((c, i) => { const k = s.known.includes(i);
    return `<article class="cc${k ? " known" : ""}" id="c${i}" style="--fc:${m.c}">
     <button class="ch" type="button" aria-expanded="false" data-i="${i}"><span class="n">${k ? "\u2713" : i + 1}</span><b>${c.h}</b><span>${c.t}</span>${CHEV}</button>
     <div class="cb"><ul>${c.b.map(x => `<li>${x}</li>`).join("")}</ul>${c.k ? `<p class="flag"><b>${L("Asad to confirm:","Asad confirm karein:")}</b>${c.k}</p>` : ""}
      <div class="cbtn"><button class="btn sm know" type="button" data-k="${i}" aria-pressed="${k}">${k ? L("Got it \u2713","Samajh gaya \u2713") : L("Got it","Samajh gaya")}</button>${canSpeak ? `<button class="btn sm say1" type="button" data-s="${i}">${L("Read aloud","Parh kar sunayen")}</button>` : ""}</div></div></article>`; }).join("")}</div>
  ${nextBtn(m, "std", "Next: standards", "Agla: meyaar")}`;
}
function std(m) {
  const d = m.std, s = MS(m.id);
  if (!s.std) { s.std = true; save(); }
  return `${intro(m)}
  <h2>${L("How the shift runs","Shift kaise chalti hai")}</h2>
  <ol class="flow">${d.flow.map(([w, t]) => `<li><b>${w}</b><span>${t}</span></li>`).join("")}</ol>
  <h2>${L("Cleaning schedule","Safai ka schedule")}</h2>
  <div class="clean">${d.clean.map(([w, t]) => `<div><b>${w}</b><span>${t}</span></div>`).join("")}</div>
  <h2>${L("Your targets","Aap ke targets")}</h2>
  <p class="lede">${L("This is how this station is measured. Hit them every shift.","Is station ko in se naapa jata hai. Har shift inhein poora karein.")}</p>
  <div class="kpis">${d.kpi.map(k => `<div class="kpi"><span class="tg ${k.s}">${k.s === "house" ? L("Company rule","Company ka usool") : L("Suggested, Asad to set","Tajweez, Asad tay karein")}</span><b>${k.k}</b><p class="tv">${k.t}</p><p class="small">${k.why}</p></div>`).join("")}</div>
  ${nextBtn(m, "steps", "Next: steps", "Agla: qadam")}`;
}
function bindLearn(m) {
  const s = MS(m.id);
  const toggle = (cc, open) => { cc.classList.toggle("open", open); cc.querySelector(".ch").setAttribute("aria-expanded", open); };
  $$(".ch").forEach(b => b.onclick = () => toggle(b.closest(".cc"), !b.closest(".cc").classList.contains("open")));
  $$(".say1").forEach(b => b.onclick = () => { const c = m.cards[+b.dataset.s]; speak(`${c.h}. ${c.b.join(" ")}`); });
  $$(".know").forEach(b => b.onclick = () => {
    const i = +b.dataset.k, at = s.known.indexOf(i), on = at < 0;
    if (on) s.known.push(i); else s.known.splice(at, 1);
    save();
    const cc = b.closest(".cc");
    b.setAttribute("aria-pressed", on); b.textContent = on ? L("Got it \u2713","Samajh gaya \u2713") : L("Got it","Samajh gaya");
    cc.classList.toggle("known", on); cc.querySelector(".n").textContent = on ? "\u2713" : i + 1;
    $(".up b").textContent = `${s.known.length} / ${m.cards.length}`;
    $(".mh .bar2 i").style.width = Math.round(prog(m.id) * 100) + "%"; $(".mh .meter .small").textContent = Math.round(prog(m.id) * 100) + "%";
    head(m, "learn");
    if (on) { toggle(cc, false); const nx = $(`#c${i + 1}`); if (nx && !nx.classList.contains("known")) { toggle(nx, true); try { nx.scrollIntoView({block: "start", behavior: "smooth"}); } catch (e) {} } }
  });
  if (openCard != null && $(`#c${openCard}`)) { const cc = $(`#c${openCard}`); toggle(cc, true); setTimeout(() => { try { cc.scrollIntoView({block: "start"}); } catch (e) {} }, 30); }
  else if ($("#c0") && !s.known.length) toggle($("#c0"), true);
  openCard = null;
}

function steps(m) {
  return `${intro(m)}<h2>${L("Put the steps in order","Qadam tarteeb se lagayen")}</h2>
  <p class="lede">${L("Tap the steps in the order you do them. A wrong tap shakes. Try again.","Qadam usi tarteeb se tap karein jis se aap karte hain. Ghalat tap hilega. Dobara koshish karein.")}</p>
  ${m.seq.map((q, i) => `<div class="game" id="sq${i}"></div>`).join("")}
  ${nextBtn(m, "live", "Next: situations", "Agla: halaat")}`;
}
function bindSteps(m) {
  const s = MS(m.id);
  m.seq.forEach((q, qi) => {
    const box = $("#sq" + qi);
    const draw = () => {
      const order = shuffle(q.s.map((t, i) => i)); let next = 0, miss = 0, here = 0;
      box.innerHTML = `<h3>${q.t}${s.seq.includes(qi) ? ' <span class="okt">\u2713</span>' : ""}</h3><ol class="done"></ol><div class="opts">${order.map(i => `<button type="button" data-i="${i}">${q.s[i]}</button>`).join("")}</div><p class="fb" aria-live="polite"></p>`;
      box.querySelectorAll(".opts button").forEach(b => b.onclick = () => {
        const i = +b.dataset.i;
        if (i === next) {
          next++; here = 0; b.remove(); box.querySelectorAll(".opts .hint").forEach(x => x.classList.remove("hint")); box.querySelector(".done").insertAdjacentHTML("beforeend", `<li>${q.s[i]}</li>`); box.querySelector(".fb").textContent = "";
          if (next === q.s.length) {
            s.stepMiss = s.stepMiss || {}; if (!(qi in s.stepMiss)) { s.stepMiss[qi] = miss; save(); }
            if (!s.seq.includes(qi)) { s.seq.push(qi); save(); head(m, "steps"); }
            box.querySelector(".fb").innerHTML = `<b class="okt">${miss ? L(`Done, with ${miss} wrong tap${miss > 1 ? "s" : ""}.`, `Ho gaya, ${miss} ghalat tap.`) : L("Perfect order.","Bilkul sahi tarteeb.")}</b> <button class="btn sm" type="button">${L("Shuffle again","Phir se")}</button>`;
            box.querySelector(".fb button").onclick = draw;
          }
        } else { miss++; here++; b.classList.remove("bad"); void b.offsetWidth; b.classList.add("bad"); if (here >= 2) { const h = box.querySelector(`.opts button[data-i="${next}"]`); if (h) h.classList.add("hint"); box.querySelector(".fb").textContent = L("Hint: the highlighted step comes next.", "Ishara: roshan wala qadam agla hai."); } else box.querySelector(".fb").textContent = L(`Not that one yet. What comes ${next ? `after \u201c${strip(q.s[next - 1])}\u201d` : "first"}?`, next ? `Abhi yeh nahi. \u201c${strip(q.s[next - 1])}\u201d ke baad kya aata hai?` : "Abhi yeh nahi. Sab se pehle kya aata hai?"); }
      });
    };
    draw();
  });
}

function live(m) {
  return `${intro(m)}<h2>${L("Real situations","Asal halaat")}</h2>
  <p class="lede">${L("What would you do? Pick one and see why.","Aap kya karein ge? Ek chunein aur wajah dekhein.")}</p><div class="game" id="scg"></div>`;
}
function bindLive(m) {
  const s = MS(m.id), box = $("#scg"); let i = 0;
  const draw = () => {
    if (i >= m.sc.length) {
      const right = Object.values(s.sc).filter(Boolean).length;
      box.innerHTML = `<div class="res"><p class="big">${right}/${m.sc.length}</p><h3>${L("Situations done","Halaat mukammal")}</h3><p class="small">${L("Your first answer to each one counts.","Har ek ka pehla jawab ginna jata hai.")}</p>
       <button class="btn" type="button" id="again">${L("Go again","Dobara")}</button><a class="btn main" href="#m/${m.id}/say">${L("Next: say it","Agla: kya kehna hai")} \u2192</a></div>`;
      $("#again").onclick = () => { i = 0; draw(); }; head(m, "live"); return;
    }
    const q = m.sc[i];
    box.innerHTML = `<p class="gs">${i + 1} / ${m.sc.length}</p><div class="cust"><img src="${IM("st-" + m.st)}" alt="" width="200" height="200"><p>${q.q}</p></div>
     <div class="opts">${q.o.map((o, j) => `<button type="button" data-j="${j}">${o}</button>`).join("")}</div><p class="fb" aria-live="polite"></p>`;
    box.querySelectorAll(".opts button").forEach(b => b.onclick = () => {
      const j = +b.dataset.j, ok = j === q.a;
      if (!(i in s.sc)) { s.sc[i] = ok; save(); }
      box.querySelectorAll(".opts button").forEach(x => { x.disabled = true; if (+x.dataset.j === q.a) x.classList.add("good"); });
      if (!ok) b.classList.add("bad");
      box.querySelector(".fb").innerHTML = `<b>${ok ? L("Right.","Sahi.") : L("Not quite.","Nahi.")}</b> ${q.why}<br><button class="btn sm main" type="button">${L("Next","Agla")}</button>`;
      box.querySelector(".fb button").onclick = () => { i++; draw(); try { box.scrollIntoView({block: "start", behavior: "smooth"}); } catch (e) {} };
    });
  };
  draw();
}

function say(m) {
  return `${intro(m)}<h2>${L("The words to use","Istemal ke alfaaz")}</h2>
  <p class="lede">${L("Say these out loud until they feel natural. Use whichever language the guest speaks.","Inhein bol kar dohrayen jab tak aasaan na lagein. Jo zabaan guest bolay wohi istemal karein.")}</p>
  <div class="lines">${m.say.map(([en, ur], i) => `<div class="ln"><p class="en">\u201c${en}\u201d</p><p class="ur">${ur}</p>${canSpeak ? `<button class="btn sm say2" type="button" data-i="${i}" aria-label="${L("Hear it","Sunein")}">\u25B6</button>` : ""}</div>`).join("")}</div>
  ${nextBtn(m, "check", "Next: check", "Agla: imtihaan")}`;
}
const bindSay = m => $$(".say2").forEach(b => b.onclick = () => speak(m.say[+b.dataset.i][0]));

function check(m) {
  return `${intro(m)}<h2>${L("Check yourself","Apna imtihaan")}</h2>
  <p class="lede">${L(`${m.quiz.length} questions. Get ${Math.ceil(m.quiz.length * .8)} right to pass this station.`, `${m.quiz.length} sawal. Pass ke liye ${Math.ceil(m.quiz.length * .8)} sahi.`)}</p><div class="game" id="qz"></div>`;
}
function bindCheck(m) {
  const s = MS(m.id), box = $("#qz"); let i = 0, right = 0, Q = [], wrong = [];
  const start = () => { i = 0; right = 0; wrong = []; Q = shuffle(m.quiz).map(q => ({...q, ord: shuffle(q.o.map((_, j) => j))})); draw(); };
  const draw = () => {
    if (i >= Q.length) {
      const need = Math.ceil(Q.length * .8), pass = right >= need;
      const tries = ((s.quiz && s.quiz.tries) || 0) + 1; s.quiz = {best: Math.max(right, (s.quiz && s.quiz.best) || 0), pass: pass || !!(s.quiz && s.quiz.pass), at: new Date().toISOString(), tries}; save(); track(m, right, Q.length, pass, wrong, s.quiz.at, Q, tries);
      head(m, "check");
      const rev = wrong.length ? `<div class="review"><b>${L("To go over","Dobara dekhein")}</b>${wrong.map(q => `<div>${q.q}<br><b>${q.o[q.a]}</b></div>`).join("")}</div>` : "";
      box.innerHTML = pass ? cert(m, right, Q.length) + rev : `<div class="res"><p class="big">${right}/${Q.length}</p><h3>${L("Nearly there","Qareeb hain")}</h3><p>${L(`You need ${need}.`, `${need} chahiye.`)}</p>${rev}<a class="btn" href="#m/${m.id}/learn">${L("Back to the cards","Cards par wapas")}</a><button class="btn main" type="button" id="re">${L("Try again","Dobara")}</button></div>`;
      const re = $("#re"); if (re) re.onclick = start;
      return;
    }
    const q = Q[i];
    box.innerHTML = `<div class="qbar"><i style="width:${i / Q.length * 100}%"></i></div><p class="gs">${i + 1} / ${Q.length}</p><p class="qq">${q.q}</p>
     <div class="opts">${q.ord.map(j => `<button type="button" data-j="${j}">${q.o[j]}</button>`).join("")}</div><p class="fb" aria-live="polite"></p>`;
    box.querySelectorAll(".opts button").forEach(b => b.onclick = () => {
      const ok = +b.dataset.j === q.a; if (ok) right++; else wrong.push(q);
      box.querySelectorAll(".opts button").forEach(x => { x.disabled = true; if (+x.dataset.j === q.a) x.classList.add("good"); });
      if (!ok) b.classList.add("bad");
      box.querySelector(".fb").innerHTML = `${q.why}<br><button class="btn sm main" type="button">${i + 1 < Q.length ? L("Next","Agla") : L("See result","Nateeja")}</button>`;
      box.querySelector(".fb button").onclick = () => { i++; draw(); };
    });
  };
  start();
}
function cert(m, r, n) {
  const s = S.sign, P = path(), nx = P.find(id => !passed(id));
  return `<div class="cert">${seal()}<p class="small">${L("Station passed","Station pass")}</p>
   <h3>${T(m.n)}</h3><p><b>${esc(s.name)}</b> · ${r}/${n}</p><p class="small">${new Date().toLocaleDateString("en-PK", {day:"numeric", month:"long", year:"numeric"})} · ${esc(s.code)}</p>
   <img class="orn" src="${IM("orn-copper")}" alt="" width="507" height="34">
   <p>${nx ? `<a class="btn main" href="${goto(nx)}">${L("Next station","Agla station")}: ${T(byId(nx).n)}</a>` : `<a class="btn main" href="#cert">${L("See my certificate","Mera certificate")}</a>`}<a class="btn" href="#home">${L("Home","Home")}</a></p></div>`;
}
function bigCert() {
  head(null);
  const s = S.sign, P = path(), all = P.every(passed);
  $("#view").innerHTML = `<div class="wrap" style="padding-top:26px">${all ? `<div class="cert">${seal()}<p class="small">${L("This certifies that","Tasdeeq ki jati hai ke")}</p>
   <h3>${esc(s.name)}</h3><p>${L("has completed the Café Reganée training for","ne Café Reganée training mukammal ki")}: <b>${esc(s.role)}</b></p>
   <ul class="chips">${P.map(id => `<li>${T(byId(id).n)} \u2713</li>`).join("")}</ul>
   <p class="small">${new Date().toLocaleDateString("en-PK", {day:"numeric", month:"long", year:"numeric"})} · ${esc(s.code)}</p>
   <img class="orn" src="${IM("orn-copper")}" alt="" width="507" height="34"><p class="small">${L("Show this to your supervisor.","Yeh apne supervisor ko dikhayen.")}</p></div>`
   : `<h1>${L("Not yet","Abhi nahi")}</h1><p class="lede">${L("Pass every station on your path first.","Pehle apne raaste ka har station pass karein.")}</p>`}<p><a class="btn" href="#home">\u2190 ${L("Home","Home")}</a></p></div>`;
}

/* ---------- supervisor tools ---------- */
let ckTab = "open";
function checks() {
  head(null);
  if (S.ck.day !== today()) S.ck = {day: today()};
  const c = CHECKS.find(x => x.id === ckTab) || CHECKS[0], got = S.ck[c.id] || [];
  $("#view").innerHTML = `<div class="wrap"><section class="mh"><img class="pic" src="${IM("st-cheeseguy")}" alt="" width="200" height="200"><p class="kick">${L("Floor supervisor","Floor supervisor")}</p><h1>${L("Shift checklists","Shift checklists")}</h1><p class="lede">${L("Tick as you go. Ticks stay on this phone and clear at midnight.","Kaam karte hue tick karein. Ticks isi phone par rehte hain aur aadhi raat ko saaf ho jate hain.")}</p></section>
   <div class="tabs2">${CHECKS.map(x => `<button type="button" data-t="${x.id}" aria-pressed="${x.id === c.id}">${x.n} · ${(S.ck[x.id] || []).length}/${x.items.length}</button>`).join("")}</div>
   <ul class="ck">${c.items.map((t, i) => `<li><label><input type="checkbox" data-i="${i}" ${got.includes(i) ? "checked" : ""}><span>${t}</span></label></li>`).join("")}</ul>
   <p><button class="btn" type="button" id="ckclr">${L("Clear this list","Yeh list saaf karein")}</button><a class="btn" href="#home">\u2190 ${L("Home","Home")}</a></p></div>`;
  $$(".tabs2 button").forEach(b => b.onclick = () => { ckTab = b.dataset.t; checks(); });
  $$(".ck input").forEach(x => x.onchange = () => { const a = S.ck[c.id] = S.ck[c.id] || [], i = +x.dataset.i, at = a.indexOf(i); if (x.checked && at < 0) a.push(i); if (!x.checked && at >= 0) a.splice(at, 1); save(); $(`.tabs2 [data-t=${c.id}]`).textContent = `${c.n} · ${a.length}/${c.items.length}`; });
  $("#ckclr").onclick = () => { S.ck[c.id] = []; save(); checks(); };
}
function spot() {
  head(null);
  const mods = MODS.filter(m => m.id !== "sup");
  $("#view").innerHTML = `<div class="wrap"><section class="mh"><img class="pic" src="${IM("st-cheeseguy")}" alt="" width="200" height="200"><p class="kick">${L("Floor supervisor","Floor supervisor")}</p><h1>${L("Spot check","Spot check")}</h1><p class="lede">${L("Pick a station, read each question to the team member, then reveal the answer and mark it.","Station chunein, sawal team member ko sunayen, phir jawab dekh kar mark karein.")}</p></section>
   <label class="small" for="sp">${L("Station","Station")}</label><br><select id="sp" class="pick">${mods.map(m => `<option value="${m.id}">${T(m.n)}</option>`).join("")}</select>
   <div class="game" id="spg"></div><p><a class="btn" href="#home">\u2190 ${L("Home","Home")}</a></p></div>`;
  const run = () => {
    const m = byId($("#sp").value), Q = shuffle(m.quiz).slice(0, 5), box = $("#spg"); let i = 0, right = 0;
    const draw = () => {
      if (i >= Q.length) { box.innerHTML = `<div class="res"><p class="big">${right}/${Q.length}</p><p>${right >= 4 ? L("Ready for the station.","Station ke liye tayyar.") : L("Send them back to the cards for this station.","Is station ke cards dobara parhwayen.")}</p><button class="btn main" type="button" id="spa">${L("New check","Naya check")}</button></div>`; $("#spa").onclick = run; return; }
      const q = Q[i];
      box.innerHTML = `<p class="gs">${i + 1} / ${Q.length}</p><p class="qq">${q.q}</p><button class="btn" type="button" id="rv">${L("Show answer","Jawab dikhayen")}</button>
       <div class="ans" id="an"><b>${q.o[q.a]}</b><br>${q.why}<br><button class="btn sm main" type="button" data-r="1">${L("They got it","Sahi bataya")}</button><button class="btn sm" type="button" data-r="0">${L("They missed it","Ghalat")}</button></div>`;
      $("#rv").onclick = () => { $("#an").classList.add("show"); $("#rv").hidden = true; };
      $$("#an button").forEach(b => b.onclick = () => { right += +b.dataset.r; i++; draw(); });
    };
    draw();
  };
  $("#sp").onchange = run; run();
}

/* ---------- router ---------- */
function route() {
  if (!S.sign) { gate(); return; }
  if (!$("#gate").hidden) return;
  const h = (location.hash || "#home").slice(1).split("/"), v = $("#view");
  if (h[0] === "m" && h[1] === "cheese") { location.href = CHEESE_URL; return; }
  if (h[0] === "m" && byId(h[1])) {
    const m = byId(h[1]), tab = TABS.some(t => t[0] === h[2]) ? h[2] : "learn";
    head(m, tab);
    v.innerHTML = `<div class="wrap">${({learn, std, steps, live, say, check})[tab](m)}</div>`;
    ({learn: bindLearn, std: () => head(m, "std"), steps: bindSteps, live: bindLive, say: bindSay, check: bindCheck})[tab](m);
  }
  else if (h[0] === "cert") bigCert();
  else if (h[0] === "docs") { docs(); return; }
  else if (h[0] === "checks" && isSup()) checks();
  else if (h[0] === "spot" && isSup()) spot();
  else home();
  if (openCard == null) window.scrollTo(0, 0);
  v.focus({preventScroll: true});
}

/* ---------- controls ---------- */
function setLang(l) { S.lang = l; save(); document.documentElement.lang = l === "ur" ? "ur-Latn" : "en"; $$(".lang button").forEach(b => b.setAttribute("aria-pressed", b.dataset.l === l)); if (!S.sign) gate(); else if ($("#gate").hidden) route(); else receipt(); }
$$(".lang button").forEach(b => b.onclick = () => setLang(b.dataset.l));
$("#reset").onclick = () => { $("#resetbox").hidden = !$("#resetbox").hidden; };
$("#resetno").onclick = () => { $("#resetbox").hidden = true; };
$("#resetyes").onclick = () => { try { localStorage.removeItem(KEY); } catch (e) {} S = {mods: {}, lang: S.lang, ck: {}}; $("#resetbox").hidden = true; $("#wm").textContent = ""; $("#view").innerHTML = ""; head(null); location.hash = ""; gate(); };
window.addEventListener("hashchange", route);
$$(".lang button").forEach(b => b.setAttribute("aria-pressed", b.dataset.l === S.lang));
if (S.sign) wm();
{
  const ok = document.getElementById("posted-ok") || /contact_posted=true/.test(location.search), er = document.getElementById("posted-err");
  if (S.pending && ok && !S.sign) {
    S.sign = Object.assign(keep(S.pending), {sent: true}); delete S.pending; save();
    try { history.replaceState(null, "", location.pathname); } catch (x) {}
    document.body.classList.add("locked"); $("#gate").hidden = false; receipt();
  } else {
    route();
    if (!S.sign && S.pending && $("#serr")) $("#serr").textContent = (er && er.dataset.m ? er.dataset.m + " " : "") + L("Your signature was not saved. Please try again.","Aap ka signature save nahi hua. Dobara try karein.");
  }
}
})();
