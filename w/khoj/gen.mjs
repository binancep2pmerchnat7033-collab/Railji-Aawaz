// Makes the Hindi train, station and route pages. Names come from data.json (our own); times are asked fresh at every build and never kept in the repository.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'fs';
const D = JSON.parse(readFileSync(process.env.SEO_DATA || 'seo-data.json', 'utf8')), OUT = process.env.SEO_OUT || 'public', HOST = 'https://railji.in', CACHE = process.env.SEO_CACHE || '';
const TR = { 12367: '', 12368: '', 12393: '', 12394: '', 12309: '', 12310: '', 12565: '', 12566: '', 18183: '', 13401: '' }, RO = [['BRYA', 'PNBE'], ['PNBE', 'BRYA'], ['PNBE', 'NDLS'], ['GAYA', 'PNBE'], ['DBG', 'NDLS']], SL = { GAYA: 'gaya', NDLS: 'new-delhi', DBG: 'darbhanga', ...D.ST };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const nH = c => (D.N[c] || [c])[0], nE = c => (D.N[c] || [c, c])[1], sh = c => nH(c).replace(/ (जंक्शन|टर्मिनल)$/, '');
const DY = ['रवि', 'सोम', 'मंगल', 'बुध', 'गुरु', 'शुक्र', 'शनि'], DI = { su: 0, mo: 1, tu: 2, we: 3, th: 4, fr: 5, sa: 6 };
const days = a => a.length > 6 ? 'रोज़' : [1, 2, 3, 4, 5, 6, 0].filter(x => a.includes(x)).map(x => DY[x]).join(', ');
const du = m => { const h = Math.floor(m / 60), k = m % 60; return (h ? h + ' घंटे' : '') + (h && k ? ' ' : '') + (k ? k + ' मिनट' : '') };
const mn = t => +t.slice(0, 2) * 60 + +t.slice(3, 5);
// a train's name in Hindi letters, only when every word of it is known
const trn = s => { const w = s.replace(/\bSF\b/g, 'Superfast').split(/[\s\-]+/).filter(Boolean), o = w.map(x => D.W[x] || D.W[x[0] + x.slice(1).toLowerCase()]); return o.every(Boolean) ? o.join(' ') : s };
const part = m => m < 240 ? 'रात' : m < 720 ? 'सुबह' : m < 960 ? 'दोपहर' : m < 1200 ? 'शाम' : 'रात', say = t => { const m = mn(t), h = Math.floor(m / 60) % 12 || 12; return `${part(m)} ${h}:${t.slice(3, 5)} बजे` };
async function get(key, q) {
  if (CACHE && existsSync(`${CACHE}/${key}.json`)) return JSON.parse(readFileSync(`${CACHE}/${key}.json`, 'utf8'));
  for (let i = 0; ; i++) try { const r = await fetch(HOST + '/api/' + q, { signal: AbortSignal.timeout(25000) }), j = await r.json(); if (!r.ok || !j.data) throw Error(key + ' ' + r.status); return j.data } catch (e) { if (i > 2) throw e; await new Promise(d => setTimeout(d, 3000)) }
}
const NOW = new Date(Date.now() + 198e5), MO = ['जनवरी', 'फ़रवरी', 'मार्च', 'अप्रैल', 'मई', 'जून', 'जुलाई', 'अगस्त', 'सितंबर', 'अक्टूबर', 'नवंबर', 'दिसंबर'], DATE = `${NOW.getUTCDate()} ${MO[NOW.getUTCMonth()]} ${NOW.getUTCFullYear()}`;
const urlT = n => '/train/' + n, urlS = c => '/station/' + SL[c] + '-' + c.toLowerCase(), urlR = (f, o) => `/raasta/${SL[f]}-se-${SL[o]}`;
const PAGES = [];
function page(url, title, desc, crumb, body, kind) {
  PAGES.push([url, crumb, kind]);
  const ld = JSON.stringify({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [['RailJi', '/'], [crumb, url]].map(([name, u], i) => ({ '@type': 'ListItem', position: i + 1, name, item: HOST + u })) }).replace(/</g, '\\u003c');
  mkdirSync(OUT + url, { recursive: true });
  writeFileSync(OUT + url + '/index.html', `<!doctype html><html lang="hi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>${esc(title)}</title><meta name="description" content="${esc(desc)}"><meta name="robots" content="noindex"><link rel="canonical" href="${HOST + url}"><meta name="theme-color" content="#0b2350"><link rel="icon" href="/icon-192.png"><link rel="preload" href="/anek-devanagari-devanagari-wght-normal.woff2" as="font" type="font/woff2" crossorigin><link rel="stylesheet" href="/khoj.css"><script type="application/ld+json">${ld}</script></head><body><header><a class="lo" href="/"><img src="/icon-192.png" width="36" height="36" alt="">RailJi</a><a class="ap" href="/">ऐप खोलो</a></header><main>${body}</main><footer><p>RailJi भारतीय रेलवे या IRCTC की सरकारी साइट नहीं है। निकलने से पहले 139 पर या स्टेशन के बोर्ड पर समय पक्का कर लें।</p><p><a href="/khoj">सारे पेज</a> · <a href="/">RailJi ऐप</a></p></footer><script src="/khoj.js" defer></script></body></html>`);
}
const src = what => `<p class="src">${what} ${DATE} को देखा गया। लाइव डेटा और समय: RailRadar.</p>`;
const live = (k, v, b, t) => `<section class="live" data-${k}="${v}"><div class="ans" role="status" hidden></div><button type="button">${b}</button><a href="${t}">RailJi में पूरा देखो</a></section>`;
const faq = L => `<section><h2>लोग यह भी पूछते हैं</h2>${L.map(([q, a]) => `<h3>${q}</h3><p>${a}</p>`).join('')}</section>`;

const R = {}, B = {};
for (const [f, o] of RO) R[f + o] = (await get(f + '-' + o, `samay?f=${f}&t=${o}`)).L;
for (const n in TR) B[n] = await get(n, 'live?k=train&no=' + n);
// since 1 January 2027 these run under a new number; the service still lists both
const NEWN = { 20801: '18633', 12391: '13291', 12366: '13266' }, OLDN = new Set(Object.keys(NEWN));
const both = L => L.filter(x => !(NEWN[x[0]] && L.some(y => y[0] === NEWN[x[0]]))).map(x => { const o = L.find(y => NEWN[y[0]] === x[0]); return o ? [x[0], o[1], ...x.slice(2, 8), o[0]] : [...x.slice(0, 8), ''] });

// trains
for (const n in TR) {
  const d = B[n], t = d.train, H = d.route.filter(r => r.isHalt !== false && (r.scheduledArrival || r.scheduledDeparture)), c0 = H[0].stationCode, c1 = H.at(-1).stationCode, hm = v => v ? v.slice(11, 16) : '', T = v => Date.parse(v) / 6e4, nm = trn(d.trainName), nmE = d.trainName;
  const dep = hm(H[0].scheduledDeparture), arr = hm(H.at(-1).scheduledArrival), all = T(H.at(-1).scheduledArrival) - T(H[0].scheduledDeparture), dy = (t.runDays || []).map(x => DI[x.slice(0, 2).toLowerCase()]), back = String(t.returnTrain || ''), day0 = Math.floor((T(H[0].scheduledDeparture) + 330) / 1440), dn = v => Math.floor((T(v) + 330) / 1440) - day0 + 1;
  const stL = c => D.ST[c] ? `<a href="${urlS(c)}">${nH(c)}</a>` : nH(c);
  const rows = H.map((r, i) => { const a = i ? hm(r.scheduledArrival) : '', p = i < H.length - 1 ? hm(r.scheduledDeparture) : '', v = r.scheduledArrival || r.scheduledDeparture, k = dn(v), pk = i ? dn(H[i - 1].scheduledDeparture || H[i - 1].scheduledArrival) : 1, w = a && p ? T(r.scheduledDeparture) - T(r.scheduledArrival) : 0;
    return (k !== pk || !i ? `<li class="day">${k === 1 ? 'पहला दिन' : k === 2 ? 'दूसरा दिन' : 'तीसरा दिन'}</li>` : '') + `<li><time>${a || p}</time><div><b>${stL(r.stationCode)}</b><small>${r.stationCode} · ${Math.round(r.distance)} किमी${!i ? ' · यहाँ से चलती है' : i === H.length - 1 ? ' · आख़िरी स्टेशन' : ` · ${w > 0 ? w + ' मिनट रुकती है, ' : ''}${p} पर चलती है`}</small></div></li>` }).join('');
  const mid = H.slice(1, -1).filter(r => ['PNBE', 'DDU', 'CNB', 'GKP', 'MFP', 'KIUL', 'ASN', 'PRYJ', 'JMP', 'SPJ'].includes(r.stationCode)).slice(0, 3);
  page(urlT(n), `${n} ${nm}: टाइम टेबल, स्टॉप और लाइव स्टेटस | RailJi`, `${n} ${nm} ${sh(c0)} से ${dep} पर चलकर ${sh(c1)} ${arr} पर पहुँचती है। ${H.length} स्टॉप का पूरा समय, चलने के दिन और अभी ट्रेन कहाँ है।`, `${n} ${nm}`,
    `<h1><span class="no">${n}</span>${nm}</h1><p class="en" lang="en">${esc(nmE)}</p><p class="lead">${sh(c0)} से ${sh(c1)}, ${days(dy) === 'रोज़' ? 'हर रोज़' : days(dy)}</p>` + live('train', n, 'अभी ट्रेन कहाँ है?', '/?t=' + n)
    + `<dl><div><dt>चलती है</dt><dd>${dep}<small>${sh(c0)}</small></dd></div><div><dt>पहुँचती है</dt><dd>${arr}<small>${sh(c1)}${dn(H.at(-1).scheduledArrival) > 1 ? ', अगले दिन' : ''}</small></dd></div><div><dt>कुल समय</dt><dd class="s">${du(all)}</dd></div><div><dt>दूरी</dt><dd class="s">${Math.round(H.at(-1).distance)} किमी</dd></div></dl>`
    + `<section><h2>${n} के सारे स्टॉप और समय</h2><ol class="tl">${rows}</ol></section>`
    + faq([...mid.map(r => [`${n} ${sh(r.stationCode)} कितने बजे पहुँचती है?`, `टाइम टेबल के हिसाब से ${say(hm(r.scheduledArrival))} पहुँचती है और ${hm(r.scheduledDeparture)} पर चल देती है।`]), [`${n} किस दिन चलती है?`, days(dy) === 'रोज़' ? `${nm} हफ़्ते के सातों दिन ${sh(c0)} से चलती है।` : `${nm} ${sh(c0)} से ${days(dy)} को चलती है।`], ...(back ? [[`वापसी की ट्रेन कौन सी है?`, `${sh(c1)} से ${sh(c0)} के लिए ${TR[back] != null ? `<a href="${urlT(back)}">${back}</a>` : back} चलती है।`]] : [])])
    + src('यह टाइम टेबल'), 'ट्रेन');
}
// routes
for (const [f, o] of RO) {
  const L = both(R[f + o]).map(([no, nm, dy, d, dd, a, ad, km, was]) => { const w = (dy.match(/../g) || []).map(v => (DI[v] + dd - 1) % 7); return { no, nm: trn(nm), w, d, a, m: mn(a) - mn(d) + (ad - dd) * 1440, nx: ad - dd, km, was } }).sort((x, y) => mn(x.d) - mn(y.d));
  const fast = [...L].sort((x, y) => x.m - y.m)[0], F = sh(f), O = sh(o), roz = L.filter(x => x.w.length > 6).length, rev = RO.some(x => x[0] === o && x[1] === f);
  const row = x => `<li><div class="t"><b>${x.d}</b><span>${du(x.m)}</span><b>${x.a}${x.nx ? '<small>अगले दिन</small>' : ''}</b></div><p>${TR[x.no] != null ? `<a href="${urlT(x.no)}">${x.no} ${x.nm}</a>` : `${x.no} ${x.nm}`}<small>${days(x.w)}${x.was ? ` · पुराना नंबर ${x.was}` : ''}</small></p></li>`;
  page(urlR(f, o), `${F} से ${O} ट्रेन: ${L.length} ट्रेनों का समय, सबसे तेज़ और पहली ट्रेन | RailJi`, `${F} से ${O} की ${L.length} सीधी ट्रेनें। पहली ${L[0].d} पर, आख़िरी ${L.at(-1).d} पर, सबसे तेज़ ${du(fast.m)} में। दिन और समय देखो।`, `${F} से ${O}`,
    `<h1>${F} से ${O} की ट्रेन</h1><p class="lead">${L.length} सीधी ट्रेनें, जिनमें ${roz} रोज़ चलती हैं। दूरी क़रीब ${fast.km} किमी।</p>` + live('board', f, `${F} से अभी कौन सी ट्रेन है?`, `/?f=${f}&o=${o}`)
    + `<dl><div><dt>दिन की पहली</dt><dd>${L[0].d}<small>${L[0].nm}</small></dd></div><div><dt>दिन की आख़िरी</dt><dd>${L.at(-1).d}<small>${L.at(-1).nm}</small></dd></div><div class="w"><dt>सबसे तेज़</dt><dd class="s">${du(fast.m)}<small>${fast.no} ${fast.nm}</small></dd></div></dl>`
    + `<section><h2>${F} से ${O}: सारी ट्रेनें, समय के हिसाब से</h2><ol class="ro">${L.map(row).join('')}</ol></section>`
    + faq([[`${F} से ${O} पहुँचने में कितना समय लगता है?`, `सबसे तेज़ ${fast.nm} (${fast.no}) ${du(fast.m)} लेती है। बाक़ी ट्रेनें ${du(Math.max(...L.map(x => x.m)))} तक लेती हैं।`], [`${F} से ${O} की पहली ट्रेन कितने बजे है?`, `${L[0].no} ${L[0].nm}, ${say(L[0].d)}${L[0].w.length > 6 ? '। यह रोज़ चलती है।' : `। यह ${days(L[0].w)} को चलती है।`}`]])
    + (rev ? `<p><a class="lk" href="${urlR(o, f)}">${O} से ${F} की ट्रेनें देखो</a></p>` : '') + src('यह टाइम टेबल'), 'रास्ता');
}
// stations: which trains stop here. No times from the old timetable are printed; the live board has them.
for (const c in D.ST) {
  const L = D.L[c], S = nH(c), ends = {}; for (const x of L) if (x[3] !== c) ends[x[3]] = (ends[x[3]] || 0) + 1;
  const top = Object.entries(ends).sort((a, b) => b[1] - a[1]).slice(0, 10), rt = RO.filter(x => x.includes(c)), li = x => `<li><p>${TR[x[0]] != null ? `<a href="${urlT(x[0])}">${x[0]} ${trn(x[1])}</a>` : `${x[0]} ${trn(x[1])}`}<small>${sh(x[2])} से ${sh(x[3])}, ${days([...x[4]].map(Number))}</small></p></li>`, big = L.filter(x => /^[12]/.test(x[0])), sm = L.filter(x => !/^[12]/.test(x[0]));
  page(urlS(c), `${S} (${c}): यहाँ रुकने वाली ${L.length} ट्रेनें और लाइव बोर्ड | RailJi`, `${S} स्टेशन (${c}) पर रुकने वाली ${L.length} ट्रेनों की सूची, चलने के दिन, और अगले 8 घंटे की ट्रेनें प्लेटफ़ॉर्म के साथ।`, `${S} स्टेशन`,
    `<div class="sign"><h1>${S}</h1><p lang="en">${esc(nE(c))}</p><p class="cd">${c}</p></div><p class="lead">यहाँ ${L.length} ट्रेनें रुकती हैं: ${big.length} मेल-एक्सप्रेस और ${sm.length} लोकल या पैसेंजर।</p>` + live('board', c, 'अगली ट्रेन और प्लेटफ़ॉर्म देखो', '/?s=' + c)
    + (rt.length ? `<section><h2>${sh(c)} के रास्ते</h2><ul class="ch">${rt.map(([f, o]) => `<li><a href="${urlR(f, o)}">${sh(f)} से ${sh(o)}</a></li>`).join('')}</ul></section>` : '')
    + `<section><h2>${sh(c)} से सीधी ट्रेन कहाँ जाती है</h2><ul class="ch">${top.map(([k, n]) => `<li><span>${sh(k)} <small>${n}</small></span></li>`).join('')}</ul></section>`
    + `<section><h2>मेल और एक्सप्रेस ट्रेनें</h2><ol class="st">${big.slice(0, 40).map(li).join('')}</ol>${big.length > 40 ? `<details><summary>बाक़ी ${big.length - 40} ट्रेनें</summary><ol class="st">${big.slice(40).map(li).join('')}</ol></details>` : ''}</section>`
    + (sm.length ? `<section><h2>लोकल और पैसेंजर</h2><details><summary>${sm.length} ट्रेनें देखो</summary><ol class="st">${sm.map(li).join('')}</ol></details></section>` : '')
    + `<p class="src">ट्रेनों की यह सूची अगस्त 2026 के टाइम टेबल से है। 1 जनवरी 2027 से कुछ ट्रेनें बदली हैं, इसलिए यहाँ समय नहीं लिखा है। सही समय ऊपर के लाइव बटन से देखें।</p>`, 'स्टेशन');
}
const g = k => `<section><h2>${{ 'ट्रेन': 'ट्रेनें', 'स्टेशन': 'स्टेशन', 'रास्ता': 'रास्ते' }[k]}</h2><ul class="ls">${PAGES.filter(p => p[2] === k).map(p => `<li><a href="${p[0]}">${p[1]}</a></li>`).join('')}</ul></section>`;
const all = ['रास्ता', 'स्टेशन', 'ट्रेन'].map(g).join('');
page('/khoj', 'ट्रेन खोजो: ट्रेन, स्टेशन और रास्ते | RailJi', 'ट्रेन, स्टेशन और रास्तों के पेज, हिंदी में।', 'ट्रेन खोज', `<h1>ट्रेन, स्टेशन, रास्ता</h1><p class="lead">नमूने के ${PAGES.length} पेज। किसी पर भी दबाओ।</p>${all}`, '');
console.log('pages ready', PAGES.length);
