[Wiki](../../README.md) › [Backlog](../../features/backlog.md) › QR transfer › Glossary

# Glossary: QR transfer

- **QR transfer** — the module that moves bytes from one screen to a camera as a loop of QR codes. It knows nothing about the data it carries. QR backup is one use of it.
- **Namespace** — the short name of the app that made a transfer, such as `CW` for Cosmic Workout. A receiver uses only codes with its own namespace.
- **Type** — what a transfer holds, named by the app, such as `backup`. The receiver picks how to handle a transfer by its type.
- **Payload** — the bytes of one whole transfer: a small header (the compression flag and the type), then the body.
- **Body** — the app's own data in a transfer. For Cosmic Workout, the backup envelope as JSON.
- **Old format** — the `CW1` codes that Cosmic Workout sent before v1.15.0. Its receiver still reads them.
