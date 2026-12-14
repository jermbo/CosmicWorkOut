---
name: QR backup
description: 'How a backup moves from one screen to a camera as a loop of QR codes: what it sends, the frame format, the checksum, and how a date window applies.'
altitude: mechanism
tags:
  - data
  - backup
  - qr
parent: data-and-backup.md
---

[Wiki](../README.md) / [Data and backup](data-and-backup.md) / QR backup

# QR backup

You want your phone's records on your laptop, with no cable, no cloud, and no network. The QR backup shows the data as a loop of QR codes on one screen, and the other device reads them with its camera.

## What the sender sends

You pick a range: **Since last** (when this device sent before), the last 30 days, the last 90 days, or **Everything**. A range of days sends only the records dated in it, plus every definition — your habits, plans, custom items, baselines, goals, activity types, and kept Year audits — and none of your settings. Everything sends all of your data, with your settings. Built-in items and templates are never sent, because every device writes them on start.

## From data to frames

```mermaid
sequenceDiagram
  participant S as Sender
  participant R as Receiver
  S->>S: compress the backup, split into frames
  loop until every frame is read
    S-->>R: show the next frame as a QR code
    R->>R: keep each new frame
  end
  R->>R: join, check the checksum, unpack
  R->>R: ask, then apply
```

The backup travels over the [QR transfer](qr-transfer.md), with the namespace `CW` and the type `backup`: each code starts `QT1:CW:`. Each code holds 250, 450, or 800 bytes (low, medium, or high density), and shows for 500, 250, or 150 ms (slow, normal, or fast). A lower density makes a code that a weak camera reads more easily.

The receiver also reads the app's older codes, `CW1:<id>:<index>:<total>:<data>`, so a phone that has not updated can still send. An older receiver does not read the new codes.

## The receiver

The receiver keeps each frame that it has not seen, in any order, so a missed frame comes round again in the next loop. A frame with a new id, or the same id with a new total, starts a new transfer. When every frame is in, the receiver joins them, checks the CRC against the id, and unpacks. It then shows what it will change and asks first.

Codes it cannot use change nothing, and the camera keeps running. Another app's codes show "These codes are from another app." A newer format, or a type other than `backup`, shows "These codes were made by a newer version. Update the app, then scan again." The message clears when this app's codes come into view.

## How each range applies

**Everything** replaces every record, as a [file backup](file-backup.md) does. A **range of days** deletes and replaces only the dated records in that range, and adds or updates each definition and each kept Year audit (one for each year, so the sender's copy of a year wins); it never deletes a definition or an audit. It keeps the settings and any session in progress on the receiver. It runs as one transaction, so a failure leaves the device as it was.

### Example

On Sunday your phone sends "Since last", last sent Wednesday: four days of records. At medium density this is a short loop. Your laptop reads it in a few seconds, asks you to apply that range, and replaces those four days. The next send from the phone starts at Sunday.

## Further reading

- [QR Backup (design)](../initiatives/qr-backup/README.md): deflate compression, libraries, camera constraints, measured loop times, and design decisions. Store lists in code: `DATED_STORES` and `UPSERT_STORES` in `src/lib/db/backupPayload.ts`.
- [Offline](offline.md): why this works with no network at all.
- [localStorage keys](local-storage-keys.md): which keys a range of days carries.
