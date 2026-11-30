# Ocarina Tabs

Translate existing music — **MIDI, MusicXML (.musicxml/.xml/.mxl), ABC notation, or plain note text** — into
**ocarina fingering tabs** for **4-hole, 6-hole and 12-hole** ocarinas in any key and size.

It is built for two kinds of users:

- **People** use the web app: open a file or type notes, choose the ocarina, and get a printable tab sheet with playback.
  The **Music** tab shows **Tabs**, **Sheet music** (standard staff notation), or both **Side by side**. In
  side-by-side view each pane scrolls on its own. During playback, the current note is highlighted in both and
  each pane follows it (⇣ Auto-scroll). The −/+ slider resizes the diagrams and the staff (also Ctrl + mouse wheel).
  The **Library** tab keeps songs for later. Imported files are saved automatically (each melody once), typed songs
  with **Save to library**, and every song remembers its ocarina settings. It's stored in the browser, so use
  **Back up** / **Restore** (one JSON file) to keep a copy or move it to another device.
- **Claude and scripts** use the CLI, which reads files or inline text and writes text, JSON, SVG, HTML or MIDI.

Both run on the same platform-independent core (`src/core`, TypeScript, no dependencies). The **Android app** (`android/`) wraps
the same web app with Capacitor: see [Android app](#android-app).

## Quick start

```bash
npm install
```

```bash
npm run dev
```

The second command starts the web app on <http://localhost:5173>. To use the CLI:

```bash
npm run ocarina -- convert examples/amazing-grace.abc -i 12 -k C
```

```bash
npm test
```

## Supported ocarinas

| `-i` | Ocarina | Range (on a C instrument) | Fingering system |
|---|---|---|---|
| `4` | 4-hole pendant | C – C (13 notes) | English (John Taylor) |
| `6` | 6-hole pendant (4 + 2 thumb holes) | C – E (17 notes) | English |
| `12` | 12-hole transverse | A – F (21 notes, with sub-holes) | Japanese / Asian |

**Key** (`-k`) is any of the 12 keys: C, G, F, D, Bb, A, E, Eb, Ab, Db, B, F#.
**Size** (`--voice`) is `soprano`, `alto` (default) or `bass`. Alto tonics fall between F4 and E5
(Alto C = C5, Alto G = G4, Alto F = F4). Soprano is an octave higher and bass an octave lower. For an
unusual instrument, give the exact tonic instead: `-k G4`.

Hole names used in text and JSON output:

- 12-hole: `L1 L2 L3 L4` (left index→pinky), `R1 R2 R3 R4` (right index→pinky), `LT RT` (thumbs), `LS RS` (sub-holes)
- 4/6-hole: `L1 L2` (left upper/lower), `R1 R2` (right upper/lower, R1 is the small hole), `LT RT` (thumbs)

Fingering strings use one character per hole, in that order: `X` covered, `O` open, `H` half-covered.

The 12-hole diagram is a vector drawing traced from the common `12c_note` picture charts (a slanted body, with the thumb
holes drawn below it). Those charts finger C#6 and D#6 as L4 + R3, so the app uses those fingerings as primary;
the L1 + L4 fingerings are listed as alternates.

SVG output (Export → SVG, `-f svg`, the HTML page) has a transparent background and follows the viewer's light or dark
mode. In dark mode, covered holes are light and open holes are dark. Printing always uses the light colours. PNG
exports get a white background, since an image can't switch themes. Tools without CSS support show the light colours.

### Custom fingering charts

Makers differ slightly, especially in sharps on 4-hole pendants and in the 12-hole sub-holes. To use your own chart,
export a built-in one as a template, edit the `fingerings` (and optionally `holes` for the drawing), and pass the file
to the CLI:

```bash
npm run ocarina -- instruments --export 12 > my-ocarina.json
```

```bash
npm run ocarina -- convert song.mid --instrument-file my-ocarina.json
```

`examples/custom-instrument.json` is a worked example. Alternate fingerings (`"alt": true`) are listed but never chosen first.

## How a song is arranged

1. **Import.** The melody is extracted as one line of notes:
   - MIDI: the melody track is guessed (non-drum, highest, least chordal); pick another with `--track`. Timing is quantized to 1/12 beat.
   - MusicXML: the first part with notes, staff 1; pick with `--part` / `--staff`. Transposing instruments are converted to concert pitch, ties are merged and lyrics are kept.
   - ABC: key signatures and modes, accidentals, chords, ties, broken rhythms, tuplets, inline fields.
   - Chords are reduced to their top note. Repeats are read straight through, not expanded. The output warns you when this happens.
2. **Fit.** A transposition is chosen with `-t`:
   - `auto` (default): any shift that fits the most notes, then fewest half-holes, then keeps the key.
   - `octave`: whole octaves only, so the song stays in its key.
   - `none`: exactly as written.
   - A number, such as `-t -2`, shifts by that many semitones.
3. **Out-of-range notes** are moved by an octave and marked (`--out-of-range fold`, the default), or only marked (`mark`).
4. **Suggest.** `suggest` ranks which ocarinas (holes × key × size) play the song as written. The web app shows the same list as "Ocarinas that fit this song".

Note names can be shown as **sounding pitch** (`--names concert`) or **as read on a C chart** (`--names fingering`).
Many players of G or F ocarinas read the C-chart names.

## Note text format

The editor in the app and `--text` on the CLI use this format:

```
title: Ode to Joy
tempo: 110
time: 4/4

E4 E4 F4 G4 | G4 F4 E4 D4 | C4 C4 D4 E4 | E4. D4/2 D4:2 |
```

| Token | Meaning |
|---|---|
| `C4` `F#5` `Bb3` | note with octave (C4 = middle C) |
| `C D E` | letter tabs without octave: each note goes to the nearest octave |
| `:2` `:3/2` | length in beats (quarter = 1) |
| `/2` `/4` | half and quarter of a beat |
| `.` `..` | dotted, double dotted |
| `r` `r:2` | rest |
| `_` | hold the previous note one more beat |
| `\|` | bar line |
| `"la"` | lyric for the previous note |
| `# …` | comment |

## CLI reference

```
ocarina-tabs convert <file|-> [options]     Arrange a song for an ocarina and print tabs
ocarina-tabs suggest <file|-> [options]     Rank ocarinas (type/key/voice) for a song
ocarina-tabs inspect <file|-> [options]     Show tracks/parts, range and the melody as note text
ocarina-tabs chart [options]                Print a fingering chart
ocarina-tabs instruments [--json]           List supported ocarinas
ocarina-tabs instruments --export <id>      Print a full chart definition (template)
```

Common options: `-i 4|6|12`, `-k C`, `--voice alto`, `-t auto|octave|none|N`, `--out-of-range fold|mark`,
`-f text|ascii|json|svg|html|midi|notes`, `--names concert|fingering|both|none`, `--size 150` (diagram size in %),
`--notation tabs|staff|both` (SVG/HTML: tabs, sheet music, or sheet music above tabs), `--no-rests` (leave rests
out of the tabs; the app has a **Rests** toggle for the same thing), `-o file`,
`--text "<notes>"`, `--track N`, `--part N`, `--staff N`, `--tune N`.
Run `npm run ocarina -- help` for the full list.

To install the CLI as a command, run `npm run build` (this produces `dist-cli/ocarina-tabs.mjs`), then:

```bash
npm link
```

## Claude skill: import anything

`.claude/skills/ocarina-import` is a Claude Code skill. Give Claude any melody and ask for it in the app, and it
produces checked note text, saved to `songs/<title>.txt`. Accepted inputs:

- a sheet-music photo or PDF;
- MIDI, MusicXML or ABC;
- letter tabs, solfège, or jianpu numbers;
- guitar, bass or ukulele tabs;
- ocarina hole diagrams.

It converts each input with the rules in `reference.md` and validates the result with `inspect`.

## Sheet music images and PDFs

Scanned or PDF sheet music has to become MusicXML first. Optical music recognition, for example
[Audiveris](https://github.com/Audiveris/audiveris), MuseScore's PDF import, or a phone scanning app, can do this.
After that, open the MusicXML file here. Claude can also read a simple score from an image and write it as note text.

## Project layout

```
src/core/            platform-independent library (no DOM / Node APIs)
  pitch.ts           note names ↔ MIDI numbers
  score.ts           Score model, melody extraction
  instruments.ts     4/6/12-hole layouts + fingering charts, keys & voices
  arrange.ts         transposition search, fingering lookup, suggestions
  render/staff.ts    staff notation (clef, key, beams, ties, rests …) drawn without a music font
  library.ts         saved-song library: entries, search, backup format, merge
  parsers/           midi, musicxml (+ .mxl zip), abc, note text, format detection
  render/            SVG diagrams, tab sheet, text tabs, HTML page
src/cli/main.ts      command line interface
src/web/             web app (vanilla TS + Vite), WebAudio playback
  native.ts          Android-only behaviour (share-sheet export, back button)
android/             Capacitor Android project (generated web assets are git-ignored)
capacitor.config.json  app id, name and Android WebView settings
tests/               vitest suite
examples/            sample songs in each format, custom chart example
```

## Android app

`android/` is a [Capacitor](https://capacitorjs.com) project that runs the built web app (`dist/`) in a WebView, so
the phone app and the web app are the same code. App id `com.ocarinatabs.app`, Android 7 (API 24) and newer.

On Android the app behaves a little differently (`src/web/native.ts`):

- **Export** writes the file to the app's cache and opens the system share sheet (Save to Files, Drive, email, Print…),
  because WebViews ignore downloads. The separate **Print…** item is hidden for the same reason.
- **Open file** shows every file, because Android's picker would otherwise grey out `.abc`, `.musicxml` and `.mxl`.
- The **back button** closes the Export menu, stops playback, returns to the Music tab, and only then leaves the app.
- The page runs edge to edge and keeps clear of the status and navigation bars. Dark mode follows the phone's setting.
- Library, settings and songs live in the app's own storage (separate from any browser).

### Build and test

You need Android Studio (it brings the SDK and JDK 21). Then:

```bash
npm run android:sync
```

That builds the web app and copies it into `android/`. Run it after every web change. Then either:

- **Android Studio:** `npm run android:open`, pick an emulator or a phone with USB debugging, and press Run.
- **Command line:** `npm run android:run` builds, installs and starts it on a connected device or emulator.
- **APK for testers:** `npm run android:apk` writes `android/app/build/outputs/apk/debug/app-debug.apk`. Send it to
  a phone and open it there, allowing "Install unknown apps" for the app you opened it with. Testers who already have
  an older build can install over it.

`android:apk` uses Android Studio's bundled JDK when `JAVA_HOME` isn't set. For `android:run` or a plain Gradle build,
set it yourself if Gradle complains about the Java version (PowerShell):

```powershell
$env:JAVA_HOME = "C:\Program Files\Android\Android Studio\jbr"
```

### Test checklist

1. The app starts with the blue ocarina splash and icon, and the top bar sits below the status bar.
2. Examples load; **Play** sounds and highlights notes, and the page follows the playing note.
3. **Open file** with a `.mid`, `.musicxml`/`.mxl` and `.abc` file from Downloads or Drive.
4. **Export** → each format opens the share sheet; save one to Files and open it.
5. **Library**: save a song, close the app completely, reopen: it's still there. **Back up** shares a JSON file;
   **Restore** reads it back.
6. The back button closes menus first, then leaves the app.
7. Switch the phone to dark mode, rotate to landscape, and try the size slider and Side by side view.

The debug build is signed with the Android debug key, which is fine for testers but not for Google Play. A Play release
needs a release keystore (`npx cap build android` with signing options, or Android Studio's *Generate Signed Bundle*).

The page also exposes `window.ocarinaTabs` (`loadText`, `set`, `arrangement`) so a native shell or an automation agent can drive it.
