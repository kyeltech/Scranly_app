# ADR-0013: Reading barcodes on Android

- **Status:** OPEN — options and findings only. No decision, nothing installed.
- **Split from:** [ADR-0004](0004-readers.md), which chose the camera's built-in scanner
  believing it worked on both platforms
- **Raised:** 26 December 2026, by the first Maestro run that reached the scanner

## The question

> Does Scranly read barcodes on Android, and if so, with what?

It only needs an answer before the app goes to anyone on Android. Today it ships to iPhones
through TestFlight, where the built-in scanner works. Android is where the end-to-end flows run.

## What was found

vision-camera reads barcodes through an "object output". Its Android half does not have one, and
throws the moment it is asked: `CameraObjectOutput is not available on Android!`
(`HybridCameraFactory.kt`, 5.2.4). The scan screen asked anyway, so it crashed on every Android
device, with the camera itself working.

## What happens until this is decided

`hasBarcodeReader` in `src/readers/useReaders.ts` is false on Android. The scanner shows its drawn
stand-in, says "No barcode reader on Android yet — showing an example", and walks to the example
product. That keeps the flows running. **It is not fit for a real Android user**, who would be
offered a cheddar they did not scan and could log it.

## Options

| Option | For | Against |
| --- | --- | --- |
| **`react-native-vision-camera-barcode-scanner`** (Margelo, MIT; 5.2.5 looked at) | From the makers of the camera already here, and attaches to it as an output, so it fits behind `useBarcodeReader`. On device. | Two complications, below. ML Kit's bundled model adds about 2.4 MB on Android, by Google's figure. |
| **Android without a scanner** | No dependency. Search and typing it in still work. | The stand-in has to go, and the scan buttons with it: an honest Android build cannot offer an example as a result. |
| **Stay iPhone only** | Nothing to do. | Decides who can be invited. |

### The two complications

1. **It needs `react-native-nitro-modules` 0.37.2 or later.** This project pins 0.37.0 exactly.
   MMKV and the camera are built on the same module, so moving it means retesting both on a phone.
2. **It would pull a second ML Kit version into iOS.** Its pod asks for `GoogleMLKit` 9.0.0; the
   label reader has 8.0.0 installed. Those are likely to conflict at `pod install`. iOS does not
   need this library, so linking it on Android only should avoid the clash. Neither has been tried.

## Still to find out

- Whether it builds here at all. ADR-0004 records what assuming that cost with nitro-ocr.
- Whether it reads the same four symbologies, and whether a 12-digit US code arrives with the
  leading zero the lookup expects.

## How it would be tested

The live read needs a real barcode in front of a real Android camera: a device walk, with the ten
cupboard products from ADR-0004. Maestro cannot hold up a tin.
