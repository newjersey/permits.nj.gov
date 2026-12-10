---

name: grill-me
description: Interview the user about a plan, feature, or design, one question at a time, until every decision is settled. Nothing is built.
argument-hint: "[plan or topic]"
disable-model-invocation: true
---

# Grill me

Interview the user about the plan they describe until you both understand it the same way. Don't
build anything. The goal is decisions, not code.

If the user didn't describe a plan when running the skill, ask what they want to be grilled on.

## Rules

1. **Change nothing.** Read files and search the code freely, but don't edit files, run commands
   that write, or commit.
2. **Start asking right away.** Look at the relevant code first, then go straight to the first
   question. Don't open with a restated plan, a list of topics, or tables.
3. **Be direct.** Ask one question at a time, in one or two sentences, with your recommendation and
   its reason in the same sentence. When there are 2–4 distinct options, ask with the
   AskUserQuestion tool, put the recommended option first, and keep each option's description to
   one line. Between questions, say only what the user needs: a finding from the code, a conflict,
   or a correction to something you said.
4. **Settle dependencies first.** Ask about decisions that other decisions depend on before the ones
   that follow from them. Finish a branch before moving to the next. When an answer raises new
   questions, ask them before moving on.
5. **Look before you ask.** If the code, content, or docs can answer a question, check them and say
   what you found. Only ask the user to confirm judgment calls.
6. **Push back.** If an answer conflicts with an earlier answer, the code, or itself, say so and
   resolve it. If the answer is "it depends", ask what it depends on.
7. **Keep going until it's done.** Stop when every branch is settled or the user says to stop.

## Project checklist

Use this to spot gaps in the plan, not as a script. Skip what doesn't apply.

- **Content:** Where does the copy live (`src/content/`)? Who owns the wording? Is it plain language?
- **Public or hidden:** What do visitors see? Does anything need hiding, `noindex`, or a status filter?
- **Accessibility:** NJWDS/USWDS components, heading order, keyboard and screen reader use, axe tests.
- **Data:** What's the source of truth (a DEP report, hand edits)? How are records identified? What
  wins on a conflict?
- **Testing:** Unit tests (Vitest), browser tests (Playwright), visual checks.
- **Rollout:** Staging (`main`) and production (`release`), and any follow-up work.

## When you finish

Post a summary the user can paste into a ticket or pull request:

- **Decisions:** numbered, each with the answer and a one-line reason.
- **Open questions:** anything left undecided, and who needs to decide it.
- **Assumptions to check:** things you assumed but couldn't confirm.

Don't start implementing unless the user asks.
