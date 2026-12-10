[Wiki](../../README.md) › [Features](../README.md) › [v1.14.0](./README.md) › US-074

# US-074 — Confirm an Early Finish

> **Status:** Built — waiting on hands-on testing · **Persona:** Fitness user · **Depends on:** —
>
> **Scope:** [Confirm an early finish spec](../../initiatives/confirm-early-finish/spec.md).

As a **fitness user**, I want the app to ask before a finish drops sets that I have not logged, so that I can't lose part of a session with one stray tap.

---

## Requirements

1. Early finish with logged sets
   a. When some sets are open and at least one is logged, **Finish early** shall ask "Finish with N of M sets? The K open sets will not be saved.", with the real counts.
   b. **Keep going** shall close the question and leave the session as it was.
   c. **Finish** shall save the session as a finish does today.
2. Early finish with nothing logged
   a. When no set is logged, **Finish early** shall ask "Nothing is logged. End without saving?"
   b. **End** shall do what the back arrow's end does: nothing is saved.
3. Full finish
   a. When every set is logged, **Finish session** shall ask nothing.

---

## Acceptance Criteria

1. Early finish with logged sets
   a. Given 9 of 12 sets logged, when the user taps **Finish early**, then the question reads "Finish with 9 of 12 sets? The 3 open sets will not be saved."
   b. Given the question is open, when the user taps **Keep going**, then the session shows 9 of 12 sets logged and the user can log set 10.
   c. Given the question is open, when the user taps **Finish**, then the result screen shows and the saved session has 9 sets.
2. Early finish with nothing logged
   a. Given no set is logged, when the user taps **Finish early**, then the question reads "Nothing is logged. End without saving?"
   b. Given that question, when the user taps **End**, then no session is saved for that date.
3. Full finish
   a. Given all 12 sets logged, when the user taps **Finish session**, then the result screen shows with no question.

---

## Tests

None. Each case shows on screen.

---

## Related Docs

- [Session lifecycle](../../architecture/session-lifecycle.md)
