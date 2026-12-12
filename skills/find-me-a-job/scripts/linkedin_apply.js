// LinkedIn Easy Apply helper.
// Setup once per session on any linkedin.com page:
//   localStorage.__profile = JSON.stringify(<job-profile.json>);
//   localStorage.__li = <this whole file as a string>;
// On each https://www.linkedin.com/jobs/view/<id>/ page (wait ~4 s), run with a timeout:
//   const f=new (Object.getPrototypeOf(async function(){}).constructor)(localStorage.__li);
//   await Promise.race([f(), new Promise(r=>setTimeout(()=>r('TIMEOUT'),40000))])
// Returns ['APPLIED',log] | ['MANUAL',question,options,log] | ['ERROR',...] | ['NO EASY APPLY',...] | ['LOOP',log] | 'TIMEOUT'.
// The page may navigate right after submitting, losing the return value. ALWAYS verify by reloading
// the job page and checking for "Application submitted". On MANUAL/ERROR/LOOP/TIMEOUT, take a screenshot.
const P = JSON.parse(localStorage.__profile || '{}');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const dlg = () => document.querySelector('dialog[open]') || document.querySelector('.jobs-easy-apply-modal,[role=dialog]');
const langs = P.languages || {};
const target = (P.target && P.target.keywords || []).join('|').toLowerCase();
const worked = (P.experience && P.experience.countries_worked || []).join(' ').toLowerCase();
const inds = (P.experience && P.experience.industries || []).join(' ').toLowerCase();
const age = P.date_of_birth ? String(Math.floor((Date.now() - new Date(P.date_of_birth)) / 3.15576e10)) : null;
const yn = t => {
  t = t.toLowerCase();
  if (P.nationality && t.includes(P.nationality.toLowerCase().replace(/ian$|an$|i$/, ''))) return 'Yes';
  if (/driv|licen[cs]e|vehicle|own a car/.test(t)) return P.driving_licence ? 'Yes' : 'No';
  if (/sponsor/.test(t)) return P.work_authorization && P.work_authorization.needs_sponsorship ? 'Yes' : 'No';
  if (/(employment|residence|work|valid|transferable|own) visa/.test(t)) return /residen|employ/i.test(P.work_authorization && P.work_authorization.status || '') ? 'Yes' : 'No';
  if (/(uae|gcc|gulf|middle east|saudi|qatar).*experience|experience.*(uae|gcc|gulf|saudi|qatar)/.test(t)) return /uae|emirates|saudi|qatar|kuwait|oman|bahrain/.test(worked) ? 'Yes' : 'No';
  const m = t.match(/\b(arabic|english|hindi|urdu|tagalog|french|german|russian|chinese|spanish|italian|turkish|malayalam|tamil)\b/);
  if (m) return Object.keys(langs).some(l => l.toLowerCase() === m[1]) ? 'Yes' : 'No';
  if (/emirati|uae national|saudi national|citizenship|nationality/.test(t)) return 'No';
  if (/female|male/.test(t)) return null;
  const ind = t.match(/salesforce|zendesk|crm|sap|bank|forex|insurance|hospital|medical|automotive|real estate|hotel|it support|technical support|programming/);
  if (ind) return inds.includes(ind[0]) ? 'Yes' : 'No';
  if (/previously employed|relationship|relative/.test(t)) return 'No';
  if (/immediate|join|notice/.test(t)) return /immediate/i.test(P.availability && P.availability.notice_period || '') ? 'Yes' : 'No';
  if (/bachelor|degree|graduat|universit/.test(t)) return /bachelor|master|phd/i.test(P.education && P.education.highest || '') ? 'Yes' : 'No';
  if (/high school|diploma|secondary/.test(t)) return P.education && P.education.high_school ? 'Yes' : null;
  if (target && new RegExp(target).test(t)) return 'Yes';
  if (/background|experience in/.test(t) && target && new RegExp(target.split('|').map(k => k.split(' ')[0]).join('|')).test(t)) return 'Yes';
  if (/relocat|commut|on-?site|onsite|shift|weekend|rotat|full.?time|ms office|microsoft|authori[sz]ed|legally|currently (based|living|residing)|located|happy to work|days per week/.test(t)) return 'Yes';
  return null;
};
const num = t => {
  t = t.toLowerCase();
  if (/^age\b/.test(t)) return age;
  if (/notice|start date|join/.test(t)) return P.availability && P.availability.notice_period || null;
  if (/expected|expectation/.test(t)) return P.salary && P.salary.expected || null;
  if (/current.*(salary|ctc|compensation)/.test(t)) return P.salary && P.salary.current || null;
  if (/salary|ctc|compensation/.test(t)) return null;
  if (target && new RegExp(target).test(t)) return String(P.experience && P.experience.years_in_target_role || 0);
  if (/years of (work )?experience|total experience/.test(t)) return String(P.experience && P.experience.years_total || 0);
  if (/year|how many/.test(t)) return '0';
  return null;
};
const sel = (t, opts) => {
  const tl = t.toLowerCase();
  for (const [l, lvl] of Object.entries(langs)) if (tl.includes(l.toLowerCase()) && /proficien|level/.test(tl)) {
    const k = lvl.toLowerCase().split(' ')[0]; return opts.find(o => o.toLowerCase().includes(k));
  }
  if (/visa/.test(tl) && P.work_authorization) { const k = P.work_authorization.status.toLowerCase().split(' ')[0]; const o = opts.find(o => o.toLowerCase().includes(k)); if (o) return o; }
  if (/gender/.test(tl) && P.gender) return opts.find(o => o.toLowerCase() === P.gender.toLowerCase());
  if (/marital/.test(tl) && P.marital_status) return opts.find(o => o.toLowerCase() === P.marital_status.toLowerCase());
  const a = yn(t); if (a) return opts.find(o => o.trim() === a);
  return null;
};
const setVal = (el, v) => {
  const proto = el.tagName === 'SELECT' ? HTMLSelectElement.prototype : el.tagName === 'TEXTAREA' ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
  Object.getOwnPropertyDescriptor(proto, 'value').set.call(el, v);
  ['input', 'change', 'blur'].forEach(e => el.dispatchEvent(new Event(e, { bubbles: true })));
};
const lbl = (d, el) => {
  let t = el.getAttribute('aria-label') || '';
  const l = el.id && d.querySelector('label[for="' + CSS.escape(el.id) + '"]');
  if (!t && l) t = l.innerText;
  if (!t) { let p = el; for (let i = 0; i < 5 && p; i++) { p = p.parentElement; if (p) { const x = p.innerText.replace(/\d+\/\d+[\s\S]*$/, '').replace(/Invalid input/g, '').trim(); if (x) { t = x; break; } } } }
  return t.replace(/\s+/g, ' ').trim();
};
const optText = r => { let p = r; for (let i = 0; i < 4 && p; i++) { p = p.parentElement; if (p && p.innerText.trim()) return p.innerText.trim(); } return ''; };

if (!dlg()) {
  const b = [...document.querySelectorAll('button')].find(x => /Easy Apply/.test(x.textContent) && x.offsetParent);
  if (!b) return ['NO EASY APPLY', (document.body.innerText.match(/Application submitted|Applied \d+ \w+ ago/) || [null])[0]];
  b.click(); for (let i = 0; i < 20 && !dlg(); i++) await sleep(500); await sleep(1000);
}
const log = [];
for (let step = 0; step < 10; step++) {
  const d = dlg(); if (!d) return ['NO DIALOG', log];
  if (/application was sent/i.test(d.innerText)) return ['APPLIED', log];
  for (const s of d.querySelectorAll('select')) {
    if (s.selectedIndex > 0) continue;
    const t = lbl(d, s), o = [...s.options].map(x => x.text), v = sel(t, o);
    if (!v) return ['MANUAL', t, o, log];
    setVal(s, [...s.options].find(x => x.text === v).value); log.push(t.slice(0, 60) + '=' + v);
  }
  for (const f of d.querySelectorAll('fieldset')) {
    const rs = [...f.querySelectorAll('input[type=radio]')];
    if (!rs.length || rs.some(r => r.checked)) continue;
    const t = (rs[0].getAttribute('aria-label') || (f.querySelector('legend') || f).innerText).replace(/\s+/g, ' ');
    const v = sel(t, rs.map(optText)), r = rs.find(r => optText(r) === v);
    if (!r) return ['MANUAL', t, rs.map(optText), log];
    r.click(); log.push(t.slice(0, 60) + '=' + v);
  }
  for (const i of d.querySelectorAll('input[type=text],input:not([type]),input[type=number],textarea')) {
    if (i.value || i.getAttribute('role') === 'combobox') continue;
    const t = lbl(d, i); if (!t) continue;
    const v = num(t);
    if (v == null) { if (/\*/.test(t)) return ['MANUAL', t, log]; continue; }
    setVal(i, v); log.push(t.slice(0, 60) + '=' + v);
  }
  for (const c of d.querySelectorAll('input[type=checkbox]')) if (/follow/i.test(lbl(d, c)) && c.checked) c.click();
  await sleep(600);
  const nb = [...d.querySelectorAll('button')].find(x => /^(Submit application|Review|Next|Continue to next step)$/i.test(x.textContent.trim()));
  if (!nb) return ['NO BUTTON', d.innerText.slice(0, 300), log];
  const isSubmit = /submit/i.test(nb.textContent);
  const before = d.innerText.slice(0, 200);
  nb.click(); await sleep(2500);
  if (isSubmit) { await sleep(2000); const d3 = dlg(); return [!d3 || /sent|submitted/i.test(d3.innerText) ? 'APPLIED' : 'CHECK', log]; }
  const d2 = dlg();
  if (d2 && d2.innerText.slice(0, 200) === before) return ['ERROR', 'page did not advance — a field is invalid', log];
}
return ['LOOP', log];
