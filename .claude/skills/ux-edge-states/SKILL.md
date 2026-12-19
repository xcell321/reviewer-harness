---
name: ux-edge-states
description: '10 UX states beyond the happy path — design every screen for empty, loading, error, offline, and success. The real test is what the UI does when nothing goes right.'
---

## Skill: ux-edge-states

### Purpose

A screen is not finished when the normal path works. It is finished
when people can still understand it and recover while data is missing,
slow, blocked, or broken. This skill checks those moments so nobody
lands on a blank view, loses typed work, or hits a dead end.
The ten cases are: empty, loading, error, no internet, slow network,
no search results, permission denied, session expired, form validation,
and success.

### When to use

Apply it while creating a view or component, and again when reviewing
one before release.

| Situation | Example request |
| --- | --- |
| New interface work | "Add the sessions view" |
| Pre-release review | "Review this page before shipping" |

Leave full 222-guideline interface audits to `ui-ux-pro-max`; leave visual taste
decisions to `design-taste-frontend`.

### Rules

Walk through all ten cases below for each screen. Treat any case you
cannot answer as unfinished work.

1. **Nothing to show yet.** Say plainly that the list is empty and
   offer the action that creates the first item, such as a button
   labelled "Create session". An empty white area is never acceptable.
2. **Waiting for data.** React at once with placeholder shapes or a
   spinner, so the wait feels short. If the wait may run
   long, show how far along it is. The interface must never look frozen.
3. **Something failed.** Name the likely cause and the step that can
   fix it, then offer that step. A vague failure note with no way
   forward does not pass.
4. **Connection lost.** Notice the drop, tell the person with a
   visible notice, and hold their actions so they can retry once the
   connection returns. Do not leave a blank view.
5. **Connection dragging.** Separate "still working" from "stuck":
   show progress, set a time limit, explain it kindly when the limit
   passes, and let the person cancel.
6. **Search found nothing.** Repeat what was searched, then offer a
   way onward: remove filters, try related items, or create the
   missing thing. Never end the path there.
7. **Access refused.** Explain which access is missing and how it can
   be granted, or whom to ask. Hiding a control without a word is
   not enough.
8. **Sign-in ran out.** Keep drafts and typed fields safe through
   signing in again, and warn ahead of time when you can. Expiry must
   not throw away work.
9. **Input needs fixing.** Point at the exact field as soon as the
   problem appears, beside that field, and state the requirement in
   plain words, for example that a password needs 8+ characters.
   Waiting until submission is too late.
10. **It worked.** Confirm and celebrate the result clearly, then
    point to the sensible next action. A brief confirmation message
    or checkmark plus that next step
    closes the loop.

Short pre-release pass:

- [ ] Empty view explains itself and offers a first action
- [ ] Waiting gives instant feedback
- [ ] Failure names a cause and a recovery step
- [ ] Lost or slow connection is noticed and explained
- [ ] Field problems appear inline, at once, in plain words
- [ ] Success is confirmed with a next step

Avoid these failures:

- Unexplained blank areas.
- Vague failure notes with nowhere to go.
- Endless spinners nobody can stop.
- Typed work vanishing after a failure, expiry, or navigation.
- Search results that end without another option.

### Output — code first

From the start, show the actual code or diff for everything fixed
or added; do not describe code instead of showing it. Keep text
around it to a short line on purpose plus the verification result,
with no narration or process talk. When nothing changed, give
summary lines only and show no code. Write in simple English only,
brief and well explained, with short sentences, common words, and
one idea per line, even
if the request arrived in another language; the explain-bisaya skill
is the sole exception. When a technical term first appears, say what
it means in everyday words.

### Validation gate

Check each line against the finished work:

- [ ] Empty case explains the gap and gives a first action
- [ ] Waiting case shows placeholders or a spinner at once
- [ ] Failure case gives a cause and a recovery step
- [ ] Lost-connection and slow-connection cases are both handled
- [ ] Empty search results offer another path
- [ ] Refused access and expired sign-in keep user work safe
- [ ] Field problems are inline, immediate, and explained
- [ ] Success is confirmed and the next step is shown

### Examples

**Do:** an empty sessions view that says no sessions exist yet and
offers a create button.

**Do not:** a blank page, or a vague failure note with no recovery.

### Sources

- Informed by Strategy Fox's "10 UX States" reel, which originated
  the ten-case list. The guidance for each case here is general
  practice written for this skill.

### Changelog

- 1.2.1 (2026-12-19) — Rewritten in own words; every rule kept,
  old state labels retained, description unchanged.
- 1.1.0 (2026-12-16) — Code-first output rule added.
- 1.0.0 — 2026-11-13 — Template retrofit; rules unchanged.

Apply this playbook to the following: $ARGUMENTS
