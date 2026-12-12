# Platforms

Each site below needs the candidate to be signed in already in the browser Claude is driving. Use only the sites they said they have accounts on.

## Naukri Gulf (naukrigulf.com) — fastest

Search through the site's own JSON API. Run it from any naukrigulf.com page with the JavaScript tool, because the search pages render client-side and a page fetch finds no links.

```js
const kw = 'customer service';        // the target role
const r = await fetch(`/spapi/jobapi/search?Experience=${YEARS}&Keywords=${encodeURIComponent(kw)}&Limit=50&Location=${LOCATION}&Offset=0&SortPreference=date&pageNo=1&seo=1`,
  {headers:{accept:'application/json', appid:'205', systemid:'jobseeker', 'client-type':'desktop'}});
const j = await r.json();
// j.jobs[] -> designation, company.name, location, experience, latestPostedDate, jdURL
```

- `Location`: `uae`, `dubai`, `saudi-arabia`, `qatar`, `kuwait`, `oman`, `bahrain`.
- Page through results with `Offset` (+50) and `pageNo`.
- Run 2–3 keyword variants, e.g. "customer service", "call center", "customer support".

**Apply**

1. Open the job URL and wait about 3 s.
2. Click the button "Easy Apply" or "Apply".
3. One of three things happens:
   - The page redirects to `/jobseeker/simJobs` → applied.
   - A `#customQuestions` form opens with radio questions. Each question is in `label.question`; the options are `label.input-row`. Answer them, then click `Submit & Apply`.
   - The page shows "Already Applied" → already done.

`scripts/naukri_apply.js` does all of this.

**Profile completeness**

Naukri ranks complete profiles higher. If the candidate asks, help fill these sections:
- headline;
- key skills (255-character limit);
- desired designation;
- personal details;
- CV upload.

The CV upload must be done by the candidate when the file is large.

## LinkedIn (linkedin.com)

Search URL (Easy Apply only, newest first):

`https://www.linkedin.com/jobs/search-results/?keywords=<role>&geoId=<GEO>&f_AL=true&f_TPR=r604800&sortBy=DD`

- `f_TPR`: past day `r86400`, 2 days `r172800`, week `r604800`, month `r2592000`.
- `geoId` values: UAE 104305776, Saudi Arabia 100459316, Egypt 106155005, Qatar 104170880, Kuwait 103239229, Oman 103619019, Bahrain 100425729.

Job cards do not expose job ids. To get one, click a card's title and read `currentJobId` from the URL. Then open `https://www.linkedin.com/jobs/view/<id>/`.

**Apply**

1. Click the visible "Easy Apply" button.
2. The form is a `<dialog open>` element, 1–7 pages long. Pages:
   - contact info (prefilled);
   - resume (select the uploaded CV);
   - additional questions;
   - review.
3. Questions come in three kinds:
   - `<select>`: language proficiency, Yes/No.
   - radio `fieldset`: the question is in the first radio's `aria-label`; the option text is in a sibling `<p>`.
   - text inputs (years, age, salary): the label is in the parent's text.
4. React ignores a plain `.value =`. Use the native value setter, then dispatch `input`, `change` and `blur`.
5. Untick "Follow <company>" on the review page.
6. Click "Submit application". The page may navigate away afterwards.
7. Verify: reload the job page and look for "Application submitted".

Watch for location typeaheads (type the city, then click the suggestion) and long ATS forms (SmartRecruiters, 7 pages, many free-text questions). Usually mark those as "Needs manual apply".

`scripts/linkedin_apply.js` handles the common cases.

## Indeed (indeed.com / ae.indeed.com / sa.indeed.com …)

Search: `https://<country>.indeed.com/jobs?q=<role>&l=<city>&fromage=3&sort=date`.

Filter to jobs showing "Easily apply". The flow is "Indeed Apply", a multi-step form in an iframe on `smartapply.indeed.com`:
- contact;
- resume (select the Indeed resume);
- questions;
- review;
- submit.

Answer it the same way as LinkedIn. Read each step with the page-reading tools; screenshot only when the layout matters.

Indeed often shows CAPTCHAs ("Verify you are human"). Stop and ask the candidate to complete it. Never solve it yourself.

## Bayt (bayt.com)

Search: `https://www.bayt.com/en/<country>/jobs/<role>-jobs/`, e.g. `/en/uae/jobs/customer-service-jobs/`. Sort by date.

Click "Easy Apply" or "Apply". Bayt uses the stored profile and CV, and sometimes shows a short questions page. Success shows "You have applied".

## GulfTalent, Wuzzuf, Glassdoor and others

Same pattern each time:
1. Search by role, location and newest first.
2. Keep only one-click / quick-apply jobs.
3. Answer truthfully.
4. Verify the confirmation.

If a site sends the candidate to an external company portal that needs a new account, mark the job "Needs manual apply" with the link.

## General

- Read pages as text (`get_page_text`, `find`, the JavaScript tool) rather than screenshots.
- Look at a screenshot when a form seems stuck.
- Wait 3–4 s after each navigation. Sites lazy-load.
- Keep each JavaScript call under about 40 s. Wrap long helpers in `Promise.race` with a timeout.
- Respect the sites: no more than roughly 40 applications per site per day, and pause a few seconds between them.
