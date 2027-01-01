# KOMBUCHA — The Hidden Chapter

A personalised, image-tracking WebAR anniversary experience for the KOMBUCHA magazine. Built with A-Frame + MindAR and designed for GitHub Pages. No app installation is required.

## Current build

This version includes the four videos uploaded for the project, converted to mobile-friendly H.264 MP4 files:

| Chapter | Included clip | Source upload |
|---|---|---|
| 01 — The little hellos | `assets/videos/01-the-little-hellos.mp4` | `141929.mp4` |
| 02 — Out together | `assets/videos/02-out-together.mp4` | `131953.mp4` |
| 03 — Close to home | `assets/videos/03-close-to-home.mp4` | `125522.mp4` |
| 04 — The little details | `assets/videos/04-the-little-details.mp4` | `147469.mp4` |

Poster frames are in `assets/images/posters/`. The clips are included in the ZIP; the original uploaded files are not duplicated.

The clips' own audio can be enabled with the sound control. Separate chapter soundtracks are supported, but the Samyak FM MP3 files have not yet been added to this project. To add a soundtrack, place an MP3 in `assets/audio/` and set that chapter's `audio` value in `js/app.js` to its relative path. The soundtrack will play instead of the clip's embedded audio.

## What the experience does

1. Menka scans a QR code that opens this website over HTTPS.
2. She taps **Open the camera** and grants camera permission.
3. She points the camera at the special target image printed in the magazine.
4. MindAR recognises the printed image and reveals the welcome card.
5. She taps **Start our journey** to play the four memory chapters.
6. Chapter controls let her move between memories. Each clip has its own title and caption.

## Required before AR can work: compile the magazine image target

The project still needs a compiled MindAR target file. A normal JPG/PNG cannot be used directly as `target.mind`.

1. Choose a distinctive, high-detail photograph or collage from the magazine. Avoid plain images, repeated patterns, large blank areas, or artwork that may change between print and screen.
2. Save the exact artwork as `assets/targets/magazine-target.jpg`.
3. Open the MindAR Image Target Compiler: https://hiukim.github.io/mind-ar-js-doc/tools/compile/ .
4. Upload `magazine-target.jpg`, compile it, and download the generated `.mind` file.
5. Rename the downloaded file to `target.mind` and place it in `assets/targets/target.mind`.
6. Print the exact same artwork in the magazine. Do not crop, recolour, or alter it after compiling.

The code is configured to recognise target index `0` in that compiled file. Until `target.mind` is added, the camera page will open but image recognition cannot complete.

## Add the Samyak FM / chapter music

Create or use these files in `assets/audio/` (names are suggestions):

- `01-the-little-hellos.mp3`
- `02-out-together.mp3`
- `03-close-to-home.mp3`
- `04-the-little-details.mp3`

Then edit the `audio` property for each chapter in `js/app.js`. Example:

```js
 audio: 'assets/audio/01-the-little-hellos.mp3'
```

If a chapter's `audio` is `null`, its original video audio is used when sound is enabled. Browser playback always needs a user gesture before sound can start.

## Run locally

Camera access requires a secure context. `localhost` is treated as secure by modern browsers.

```bash
python -m http.server 8000
```

Then open `http://localhost:8000` on your phone or computer. For phone-camera testing, use the deployed HTTPS GitHub Pages URL.

## Publish with GitHub Pages

1. Create a new GitHub repository, for example `kombucha-hidden-chapter`.
2. Upload the contents of this folder to the repository root (make sure `index.html` is at the root).
3. In **Settings → Pages**, choose **Deploy from a branch**, select `main` and `/ (root)`, then save.
4. Wait for GitHub Pages to publish the site. Your URL will look like `https://YOUR-USERNAME.github.io/kombucha-hidden-chapter/`.
5. Open that URL on a phone and test camera permission, target recognition, video playback and music before printing the QR code.

## QR code

Create the QR code only after the final GitHub Pages URL is live and tested. Point it to the website root, not to an asset file. Print the QR code near the exact target artwork in the magazine.

## Notes and limitations

- This is image-tracking AR: the phone camera recognises the printed target and the video plane is rendered over it. It is not face tracking and it does not automatically identify Samyak or Menka.
- Camera permission is requested by the browser. The site does not record or upload camera footage; MindAR processes the image target in the browser.
- The target must be visible, well lit, and reasonably flat. Recognition may be less reliable on glossy pages, glare, low light, or a target with too little visual detail.
- The old Menka Universe photo archive and Samyak FM MP3 files are not bundled in this version because the actual archive/media files were not present in the available uploads. They can be added later without changing the AR structure.
- The project uses third-party libraries and Google Fonts from CDNs, so an internet connection is required.
