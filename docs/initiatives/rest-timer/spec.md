---
name: Rest timer — spec
description: 'A timer that starts when you log a set, with the rest time that the exercise card already shows.'
status: agreed
---

[Wiki](../../README.md) › [Backlog](../../features/backlog.md) › Rest timer › Spec

# Spec: Rest timer

**Story:** [US-075](../../features/v1.14.0/US-075-rest-timer.md), planned for v1.14.0 (part 2).

## The problem

Each exercise card says how long to rest, such as "Rest 1–2 min", from the [training guidelines](../../architecture/training-guidelines.md). You still have to time it with another app or guess. Most people guess short on heavy lifts and long on small ones.

## The solution

When you log a set, a timer starts by itself in the session footer: "Rest 1:30". It counts down. At zero, the phone buzzes once and the footer says "Go". You can add 15 seconds, or skip it. Logging the next set starts a new timer, so the timer never blocks a tap.

The length comes from the rest that the card shows: 2:30 for a heavy compound lift, 1:30 for other compound lifts, 1:15 for isolation work and holds.

## In scope

1. Logging a set starts the timer. Adjusting a set that is already logged does not
   - a. The last set of an exercise starts it too, so you rest before the next exercise. Its length is the rest of the exercise that you just did
2. The length is the middle of the rest that the card shows: 150, 90, or 75 seconds
3. The footer shows the time left. **+15 s** and **Skip** are one tap each
4. At zero, a `success` buzz when vibration is on, and the footer reads "Go" for 5 seconds
5. The timer counts from a stored end time, so it is right after the screen locks or the app reloads
6. The last set of the session starts no timer
7. A setting in Settings › Workout turns the timer off. It is on by default

## Out of scope

1. A sound. Many people train with music, and a sound would cut into it
2. A notification while the app is closed. A browser cannot schedule one reliably without a server
3. A rest length set by hand for each exercise

## Open questions

1. iPhone browsers do not vibrate. Is a visual "Go" enough there?

## What changes in the system

| Page                                                             | The change                                              |
| ---------------------------------------------------------------- | ------------------------------------------------------- |
| [Set logging](../../architecture/set-logging.md)                 | A logged set starts the timer                           |
| [Session lifecycle](../../architecture/session-lifecycle.md)     | The session in progress holds the end time of the timer |
| [Workout records](../../architecture/workout-records.md)         | A new optional field on the session in progress         |
| [Settings object](../../architecture/settings-object.md)         | A new setting: rest timer on or off                     |
| [Tap feel](../../architecture/tap-feel.md)                       | The buzz at zero                                        |
| [Training guidelines](../../architecture/training-guidelines.md) | The timer uses the rest table                           |

**Stored data.** One optional field on the session in progress, and one setting. No schema upgrade.

## How you test it

| Scope | How you know that it works                                                                  |
| ----- | ------------------------------------------------------------------------------------------- |
| 1, 2  | Log a set of Squat at 4-6; the footer shows 2:30. Log a set of Curl; it shows 1:15          |
| 1 a   | Log the last set of Squat; the footer shows 2:30 while the plate moves to the next exercise |
| 3     | Tap **+15 s**; the time goes up 15. Tap **Skip**; the timer is gone                         |
| 4     | Wait to zero; the phone buzzes and the footer says "Go"                                     |
| 5     | Lock the phone for 40 s and open it; the timer is 40 s lower                                |
| 7     | Turn the setting off; logging a set starts no timer                                         |

**Worth an automatic test:** none. The time left is one subtraction, and a fault shows on screen at once.
