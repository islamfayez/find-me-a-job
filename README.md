# FIND ME A JOB

A Claude skill that hunts for jobs and applies for you.

It starts by interviewing you:
- your CV;
- the job you want;
- which job sites you have accounts on: LinkedIn, Indeed, Naukri Gulf, Bayt, GulfTalent and others;
- your current and expected salary;
- your notice period;
- your visa and driving licence;
- your name, phone and target country, which it asks you to confirm.

Then it:
1. searches the sites you are signed in to;
2. filters jobs against your profile;
3. applies with Easy Apply, answering every question **truthfully**;
4. logs every job in a tracker sheet with the status Applied, Needs manual apply, Interview or Rejected;
5. can repeat this every morning as a scheduled task.

> **بالعربي:** سكل بتدورلك على شغل وتقدّملك.
> - في الأول بتسألك عن السي في، الشغلانة اللي عايزها، المواقع اللي عليها حساباتك، المرتب الحالي والمتوقع، والنوتس.
> - وبتأكّد معاك الاسم والتليفون والدولة.
> - بعد كده بتقدّم بالـ Easy Apply وبتجاوب بالحقيقة بس، وتحط كل حاجة في جدول.
> - وممكن تشتغل كل يوم الصبح لوحدها.

## Install

**Claude Code / Claude desktop (plugin marketplace)**
```
/plugin marketplace add <github-user>/FIND-ME-A-JOB
/plugin install find-me-a-job@find-me-a-job
```

**Claude.ai (Settings → Capabilities → Skills)**

Download `find-me-a-job.skill` from Releases, or zip the `skills/find-me-a-job` folder, then upload it.

## Use

Say **"find me a job"** or **"دورلي على شغل"**.

Applying needs a browser Claude can drive:
- **Claude in Chrome**, or
- the **built-in browser** of the Claude desktop app,

and you must be **already signed in** to the job sites. The skill never types passwords and never solves CAPTCHAs.

## What's inside

```
skills/find-me-a-job/
  SKILL.md                  the workflow: onboarding → tracker → search → apply → report → daily run
  references/platforms.md   how to search & apply on each site (Naukri Gulf API, LinkedIn, Indeed, Bayt…)
  references/answer-rules.md how to answer screening questions honestly
  references/tracker.md     tracker columns + Claude Sheets / xlsx
  scripts/naukri_apply.js   Naukri Gulf Easy Apply helper (profile-driven)
  scripts/linkedin_apply.js LinkedIn Easy Apply helper (profile-driven)
  templates/profile.example.json
```

## Rules it keeps

- It never invents experience, salary, visa or languages. A question it can't answer becomes "Needs manual apply".
- It never pays fees, never enters passwords or ID/bank numbers, and never messages recruiters unless you ask.
- It respects site limits: about 40 applications per site per day at most.

Use it in line with each job site's terms of service.
