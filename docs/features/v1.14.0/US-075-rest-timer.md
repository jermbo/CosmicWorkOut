[Wiki](../../README.md) › [Features](../README.md) › [v1.14.0](./README.md) › US-075

# US-075 — Rest Timer

> **Status:** Built — waiting on hands-on testing · **Persona:** Fitness user · **Depends on:** —
>
> **Scope:** [Rest timer spec](../../initiatives/rest-timer/spec.md). Open question taken as proposed: on iPhone, where the browser cannot vibrate, the on-screen "Go" is the signal. Changed after the first build, at the owner's request: the timer covers the whole workout area, not a strip in the footer, so it is easy to see; Skip is now the way to log a set early (requirement 3d). The Mascot works out on the rest screen with gym props: bench press, arm curls, sprints, and squats, with a water break or a towel nap between them.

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
   a. While it runs, the timer shall cover the whole workout area below the session header, with the time left, a bar that drains, and what comes next.
   b. **+15 s** shall add 15 seconds in one tap.
   c. **Skip** shall stop the timer in one tap.
   d. **Skip** shall bring back the set tiles and Finish, so the user can log the next set early.
4. End
   a. At zero, the phone shall give a `success` buzz when vibration is on.
   b. At zero, the whole area shall read "Go" for 5 seconds, then the exercises shall come back.
5. Survives a lock or a reload
   a. The timer shall count from a stored end time, so it is right after the screen locks or the app reloads.
6. Setting
   a. Settings › Workout shall have a **Rest timer** switch, on by default. Off, no timer starts.

---

## Acceptance Criteria

1. Start
   a. Given Squat with 3 open sets, when the user logs set 1, then the rest timer covers the workout area.
   b. Given Squat with one open set, when the user logs it, then the timer shows 2:30 and names the next exercise.
   c. Given one open set left in the session, when the user logs it, then no timer shows.
   d. Given set 1 logged and the timer at 1:00, when the user adjusts set 1, then the timer still shows about 1:00.
   e. Given the timer at 0:40, when the user logs the next set, then the timer starts again from its full length.
2. Length
   a. Given Squat at 4-6 reps, when a set is logged, then the timer shows 2:30. Given Lat Pulldown at 8-12, it shows 1:30. Given a curl, it shows 1:15.
3. Controls
   a. Given the timer runs, when the user looks at the screen, then it fills the area below the header and the time left counts down each second.
   b. Given the timer at 0:50, when the user taps **+15 s**, then it shows 1:05.
   c. Given the timer runs, when the user taps **Skip**, then the timer is gone.
   d. Given the timer runs, when the user taps **Skip** and then the next open set, then the set logs at once and a new timer starts.
4. End
   a. Given vibration on and an Android phone, when the timer reaches zero, then the phone buzzes once.
   b. Given the timer reaches zero, when the user looks at the screen, then it reads "Go", and after 5 seconds the exercises show again.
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
