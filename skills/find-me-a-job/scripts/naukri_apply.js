// Naukri Gulf Easy Apply helper.
// Setup, once per session on any naukrigulf.com page (state survives navigation via localStorage):
//   localStorage.__profile = JSON.stringify(<job-profile.json>);
//   localStorage.__ap = <this whole file as a string>;
// Then, on each job page (wait ~3 s after navigating):
//   await (new (Object.getPrototypeOf(async function(){}).constructor)(localStorage.__ap))()
// Returns one of:
//   ['APPLIED', log]            redirected to /jobseeker/simJobs
//   ['NO BUTTON', title]        no apply button (often "Already Applied" — check the page)
//   ['MANUAL', question, opts]  a question the profile can't answer truthfully: nothing submitted
//   ['UNKNOWN', ...]            something else opened; look at the page
const P = JSON.parse(localStorage.__profile || '{}');
const has = (arr, re) => (arr || []).some(x => re.test(String(x).toLowerCase()));
const langs = Object.keys(P.languages || {}).map(l => l.toLowerCase());
const target = (P.target && P.target.keywords || []).join('|').toLowerCase();
const ans = q => {
  q = q.toLowerCase();
  if (/visa status|type of visa|current visa/.test(q)) return (P.work_authorization && P.work_authorization.status || '').split(' ')[0] || null;
  if (/driv|licen[cs]e|own (a )?car|vehicle/.test(q)) return P.driving_licence ? 'Yes' : 'No';
  if (/sponsor/.test(q)) return P.work_authorization && P.work_authorization.needs_sponsorship ? 'Yes' : 'No';
  if (/own visa|residence visa|employment visa|work visa|transferable|valid visa/.test(q)) return /residen|employ/i.test(P.work_authorization && P.work_authorization.status || '') ? 'Yes' : 'No';
  if (/citizen|nationality/.test(q)) return P.nationality && q.includes(P.nationality.toLowerCase().replace(/n$|ian$|i$/, '')) ? 'Yes' : (/emirati|uae national|saudi national|qatari/.test(q) ? 'No' : null);
  if (/female|male only/.test(q)) return null;
  const m = q.match(/(arabic|english|french|hindi|urdu|tagalog|malayalam|tamil|russian|chinese|german|spanish|turkish)/);
  if (m) return langs.includes(m[1]) ? 'Yes' : 'No';
  if (/(uae|gcc|gulf|saudi|qatar|local).*experience|experience.*(uae|gcc|gulf|saudi|qatar)|worked in (the )?(uae|gcc)/.test(q))
    return has(P.experience && P.experience.countries_worked, /uae|emirates|saudi|qatar|kuwait|oman|bahrain/) ? 'Yes' : 'No';
  if (/immediate|join|notice|start/.test(q)) return /immediate/i.test(P.availability && P.availability.notice_period || '') ? 'Yes' : 'No';
  if (/graduate|bachelor|degree|universit/.test(q)) return /bachelor|master|phd/i.test(P.education && P.education.highest || '') ? 'Yes' : 'No';
  if (/high school|diploma|secondary/.test(q)) return P.education && P.education.high_school ? 'Yes' : null;
  if (target && new RegExp(target).test(q)) return 'Yes';
  if (/automotive|car rental|hospital|medical|bank|forex|trading|insurance|real estate|hotel|salesforce|zendesk|crm|sap/.test(q))
    return has(P.experience && P.experience.industries, new RegExp(q.match(/automotive|car rental|hospital|medical|bank|forex|trading|insurance|real estate|hotel|salesforce|zendesk|crm|sap/)[0])) ? 'Yes' : 'No';
  if (/relocat|commut|shift|weekend|on-?site|full.?time|ms office|microsoft|currently in|willing/.test(q)) return 'Yes';
  return null;
};
const b = [...document.querySelectorAll('button')].find(x => /Easy Apply|^Apply$/.test(x.textContent.trim()));
if (!b) return ['NO BUTTON', document.title.slice(0, 60)];
b.click(); await new Promise(r => setTimeout(r, 3500));
if (location.pathname.includes('simJobs')) return ['APPLIED', []];
const f = document.querySelector('#customQuestions');
if (!f) return ['UNKNOWN', location.pathname.slice(0, 60)];
const log = [];
for (const r of f.querySelectorAll('.form-row')) {
  const q = (r.querySelector('label.question') || { textContent: '' }).textContent.trim();
  const opts = [...r.querySelectorAll('label.input-row')];
  const a = ans(q);
  const pick = a && opts.find(o => o.textContent.trim().toLowerCase().startsWith(a.toLowerCase()));
  if (!opts.length || !pick) return ['MANUAL', q, opts.map(o => o.textContent.trim()), log];
  pick.querySelector('input').click(); log.push(q + ' => ' + pick.textContent.trim());
}
f.querySelector('button[type=submit]').click();
await new Promise(r => setTimeout(r, 3500));
return [location.pathname.includes('simJobs') ? 'APPLIED' : 'CHECK', log];
