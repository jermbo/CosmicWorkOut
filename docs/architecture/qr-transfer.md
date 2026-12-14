---
name: QR transfer
description: 'The module that moves bytes from one screen to a camera as a loop of QR codes, for any app: its two parts, the code format, the payload header, what a receiver reports, and how an app uses it.'
altitude: exact
tags:
  - data
  - qr
parent: data-and-backup.md
---

[Wiki](../README.md) / [Data and backup](data-and-backup.md) / QR transfer

# QR transfer

The QR transfer turns bytes into a loop of QR codes, and a camera back into the same bytes. It knows nothing about the data: each app says what it sends and what it does with what arrives. [QR backup](qr-backup.md) is how Cosmic Workout uses it. The code is in `src/lib/qrTransfer/`, in plain TypeScript, and a lint rule stops it from importing anything from the app, so it can move to its own package later.

## The two parts

| Part    | File         | What it holds                                                                                                                           |
| ------- | ------------ | --------------------------------------------------------------------------------------------------------------------------------------- |
| Pure    | `core.ts`    | The presets, the payload header, compression, base45, CRC-32, the code format, the receiver that collects codes, and the QR module grid |
| Browser | `browser.ts` | The camera, the QR reader, the scan loop, and drawing codes on a canvas                                                                 |

The pure part imports only `uqr`, so the tests run it in Node. Neither part stores anything or shows words to a person: camera problems and unusable codes come back as kinds, and the app writes the message.

## One code

```text
QT1:<namespace>:<id>:<index>:<total>:<data in base45>
```

| Field     | Value                                                                                      |
| --------- | ------------------------------------------------------------------------------------------ |
| `QT1`     | The QR transfer marker, format version 1. The same in every app                            |
| namespace | The app: 1 to 8 characters, `A`–`Z` and `0`–`9`. Cosmic Workout is `CW`                    |
| id        | The CRC-32 of the whole payload, as 8 hex digits. It names the transfer and checks it      |
| index     | The place of this code, from 0                                                             |
| total     | How many codes the transfer has                                                            |
| data      | Its slice of the payload, in base45, so that every character is in the QR alphanumeric set |

## The payload

| Bytes    | Holds                                                                 |
| -------- | --------------------------------------------------------------------- |
| 1        | Flags. Bit 0: the body is deflated. Every other bit is 0 in version 1 |
| 1        | The length of the type, 1 to 32                                       |
| 1 to 32  | The type, such as `backup`: `a`–`z`, `0`–`9`, `-`, `.`                |
| the rest | The body: the app's own bytes                                         |

The sender deflates the body only when that makes it smaller, so a tiny share is not made larger.

## Presets

| Density | Bytes per code | Speed  | Ms per code |
| ------- | -------------- | ------ | ----------- |
| low     | 250            | slow   | 500         |
| medium  | 450            | normal | 250         |
| high    | 800            | fast   | 150         |

An app may pass its own number in place of either preset.

## What a receiver reports

A receiver is made with its app's namespace and the types that it knows. For each code that the camera sees, it reports one of these:

| Report      | When                                                                                         |
| ----------- | -------------------------------------------------------------------------------------------- |
| `added`     | A new code of the current transfer                                                           |
| `duplicate` | A code that it already has                                                                   |
| `restarted` | A code of a new transfer, or of the same one at a new density                                |
| `foreign`   | A QR transfer code with another namespace. Nothing is kept                                   |
| `newer`     | A newer format version, or a whole transfer of a type that it does not know. Nothing is kept |
| `ignored`   | Not a QR transfer code at all                                                                |

When every code is in, it joins them, checks the CRC-32, reads the header, and hands back the type and the body. An app can also give the receiver a reader for an older format of its own; Cosmic Workout gives it one for its `CW1` codes.

## Further reading

- [Offline](offline.md): why a transfer needs no network.
- [QR transfer (initiative)](../initiatives/qr-transfer/decision-log.md): why the format is shaped this way.
- [Tech stack](tech-stack.md): the two QR libraries.
