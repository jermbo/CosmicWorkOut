[Wiki](../../README.md) › [Features](../README.md) › [v1.14.0](./README.md) › US-075

# US-075 — Rest Timer

> **Status:** Built — waiting on hands-on testing · **Persona:** Fitness user · **Depends on:** —
>
> **Scope:** [Rest timer spec](../../initiatives/rest-timer/spec.md). Open question taken as proposed: on iPhone, where the browser cannot vibrate, the on-screen "Go" is the signal.

As a **fitness user**, I want a timer to start by itself after each set, so that I can rest the right amount without another app or a guess.

---

## Requirements

1. Start
   a. Logging a set shall start the rest timer.
   b. Logging the last set of an exercise shall start it too, with the rest of the exercise just done.
   c. Logging the last set of the session shall start no timer.
   d. Adjusting a set that is already logged shall not start or restart the timer.
   e. Logging another set while the timer runs shall start a new timer in its place.
2. Length
   a. The length shall be the middle of the rest that the exercise card shows: 150 seconds for "Rest 2–3 min", 90 for "Rest 1–2 min", 75 for "Rest 60–90 s".
3. Controls
   a. The session footer shall show the time left.
   b. **+15 s** shall add 15 seconds in one tap.
   c. **Skip** shall stop the timer in one tap.
   d. The timer shall never block a tap on a set tile.
4. End
   a. At zero, the phone shall give a `success` buzz when vibration is on.
   b. At zero, the footer shall read "Go" for 5 seconds.
5. Survives a lock or a reload
   a. The timer shall count from a stored end time, so it is right after the screen locks or the app reloads.
6. Setting
   a. Settings › Workout shall have a **Rest timer** switch, on by default. Off, no timer starts.

---

## Acceptance Criteria

1. Start
   a. Given Squat with 3 open sets, when the user logs set 1, then the footer shows a timer.
   b. Given Squat with one open set, when the user logs it, then the footer shows 2:30 while the next exercise comes up.
   c. Given one open set left in the session, when the user logs it, then no timer shows.
   d. Given set 1 logged and the timer at 1:00, when the user adjusts set 1, then the timer still shows about 1:00.
   e. Given the timer at 0:40, when the user logs the next set, then the timer starts again from its full length.
2. Length
   a. Given Squat at 4-6 reps, when a set is logged, then the timer shows 2:30. Given Lat Pulldown at 8-12, it shows 1:30. Given a curl, it shows 1:15.
3. Controls
   a. Given the timer runs, when the user looks at the footer, then the time left counts down each second.
   b. Given the timer at 0:50, when the user taps **+15 s**, then it shows 1:05.
   c. Given the timer runs, when the user taps **Skip**, then the timer is gone.
   d. Given the timer runs, when the user taps the next open set, then the set logs at once.
4. End
   a. Given vibration on and an Android phone, when the timer reaches zero, then the phone buzzes once.
   b. Given the timer reaches zero, when the user looks at the footer, then it reads "Go", and after 5 seconds the timer area is gone.
5. Survives a lock or a reload
   a. Given the timer at 1:30, when the user locks the phone for 40 seconds and opens it, then the timer shows about 0:50. The same holds after a reload and Resume.
6. Setting
   a. Given **Rest timer** off, when the user logs a set, then no timer shows.

---

## Tests

None. The time left is one subtraction, and a fault shows on screen at once.

---

## Related Docs

- [Set logging](../../architecture/set-logging.md)
- [Session lifecycle](../../architecture/session-lifecycle.md)
- [Workout records](../../architecture/workout-records.md)
- [Settings object](../../architecture/settings-object.md)
- [Tap feel](../../architecture/tap-feel.md)
- [Training guidelines](../../architecture/training-guidelines.md)
