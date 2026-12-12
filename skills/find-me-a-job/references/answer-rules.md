# Answering screening questions

Every answer must be true for this candidate. Take it from `job-profile.json`, or from the CV the candidate confirmed. When unsure, don't submit; mark the job "Needs manual apply" and write the question in Notes.

| Question looks like | Answer from |
| --- | --- |
| Years of experience in <the target role / customer service / call center…> | `experience.years_in_target_role` |
| Years with a specific tool, industry or skill the CV doesn't show (Salesforce, banking, IT, forex…) | `0` (or "No") |
| Experience in <country> / GCC / local market | Yes only if the CV shows jobs there |
| Language proficiency | `languages` (map to None / Conversational / Professional / Native or bilingual) |
| Speak <language not in profile>? | No |
| Bachelor / degree / diploma / high school completed? | `education` |
| Visa status (select) | `work_authorization.status` (e.g. Visit / Tourist visa) |
| Have own / employment / residence / transferable visa? | Yes only if that is the status |
| Need sponsorship? | `work_authorization.needs_sponsorship` |
| Driving licence valid in <country>? | `driving_licence` |
| Nationality / citizenship of <list> | Yes only if `nationality` is in the list |
| Join immediately? / notice period | `availability.notice_period` |
| Earliest start date | today + notice period |
| Age | from `date_of_birth` |
| Current salary | `salary.current` exactly as stated, with currency and period |
| Expected salary | `salary.expected`; if empty → Needs manual apply |
| Willing to relocate / shifts / weekends / on-site | `preferences` (default Yes, unless the candidate listed it as a hard no) |
| Gender / marital status / religion | profile, only if the candidate gave it; otherwise "Prefer not to say" when offered, else Needs manual apply |
| Free-text "why do you want this job", "how does your skillset match" | write 2–3 honest sentences built only from the CV (role, years, skills, languages). If the field is required and long-form, it's fine; if the question asks for facts not in the profile → Needs manual apply |
| Previously employed at <company>? Relatives at <company>? | No, unless the CV/profile says otherwise |

**Phone, email and name:** always the confirmed ones from the profile. Never add an alternate phone number the candidate rejected.

**Red flags:** stop and tell the candidate, without applying, if a job asks for any of these:
- money (visa fees, training fees, "processing" charges);
- a passport copy at the apply step;
- bank details.
