# MediBridge – Patient Instruction Understanding System
**Understand Your Doctor. In Your Language.**

School science exhibition project · HTML + CSS + JavaScript · works offline · no API key

## 1. Problem
Many patients do not understand English. A doctor may say "Take medicine after food" and the patient
cannot read or understand it, so the medicine may be taken wrongly.

## 2. Solution
Hospital staff select a **pre-approved instruction**. MediBridge shows it to the patient in **Telugu, Hindi,
Tamil, Kannada or English** with a **big picture, large text and voice**. A small **understanding check**
question confirms that the patient understood.
The patient never has to read, type or select English.

## 3. How to run
1. Keep `index.html`, `style.css`, `script.js` in the same folder.
2. VS Code: install **Live Server** → right-click `index.html` → **Open with Live Server**.
   (Or simply double-click `index.html` and open it in **Chrome**.)

### QR code needs the app online
The QR code contains the web link of the app, so it appears only when the app is opened from a hosted link
(e.g. GitHub Pages). Steps: create a GitHub repository → upload all 5 files → Settings → Pages →
Branch `main` / root → open the `https://<username>.github.io/<repo>/` link on the staff laptop.
On a local file / localhost the card shows a note instead of a QR code.
The QR stores only instruction ids, language and the (optional) medicine name. **Do not type patient names.**

### Works on iPhone / iPad, Android and laptops
- **Install as an app (opened from the https link):**
  iPhone/iPad → open in **Safari** → Share button → **Add to Home Screen**.
  Android → Chrome → ⋮ menu → **Install app / Add to Home screen**.
- **Offline:** after the first visit the app opens even without internet (service worker). Updates appear when online.
- **Voice on iPhone/iPad:** Settings → Accessibility → Spoken Content → Voices → download **Telugu / Hindi / Tamil / Kannada**.
  Turn **Silent mode off** and raise the volume. Tap the 🔊 button once (iOS only speaks after a tap).
- **Voice on Android:** Settings → Text-to-speech → Google → install the language voice data.
- Layout handles the iPhone notch/home bar; input boxes use 16px text so iPhone does not zoom in.

## 4. How to use
1. Choose a language.
2. **Hospital Staff Mode** → tap instructions to add them → choose the patient's language →
   (optional) pick a colour sticker and type the medicine name written on the strip →
   **Show to Patient** (or **Print Instruction Card**).
3. **Patient Mode** → large text + picture, 🔊 listen, 🐢 slow, ⬅ ➡ for the next instruction,
   then answer the question. Correct answer = friendly confirmation.

## 5. Features
- 5 languages · 8 sample instructions · multiple instructions per patient
- Text-to-speech using the browser (SpeechSynthesis). A clear message is shown if the device has no voice
  for the chosen language.
- Medicine tag: colour sticker + name, so the patient knows *which* medicine the instruction is for
- Understanding check in the patient's language
- Printable instruction card with a **QR code**: the patient scans it and sees the same instructions (in their language, with voice) on their own phone
- Responsive (phone, tablet, laptop), large fonts, keyboard friendly

## 6. Medical safety
- Does **not** diagnose, recommend medicines or change dosage/timing.
- Shows only instructions selected by hospital staff. Medicine names are typed by staff and shown as given.
- Disclaimer on every screen: *"This app explains doctor-provided instructions. It does not replace medical advice."*
- Uses sample instructions and **no real patient information**. The only thing saved (localStorage) is the language.

## 7. Limitations (be honest at the exhibition)
- This is a **prototype**: instructions and translations are predefined (8 samples), not live AI translation.
- Translations should be checked by native speakers / a doctor before any real use.
- QR needs the app hosted online and the patient's phone needs internet to open the link.
- Voice depends on the voices installed on the device; always test on the actual iPhone/iPad/Android before the exhibition.
- Voice needs a Telugu/Hindi/Tamil/Kannada voice installed on the device (Android: Settings → Text-to-speech).

## 8. Future scope
1. **AI-based translation with human verification:** AI drafts the translation, a doctor or trained translator approves it before patients see it.
2. **Voice input for patients:** the patient speaks in their own language and the app finds the matching instruction.
3. **Support for more Indian languages:** Marathi, Bengali, Malayalam, Gujarati, Punjabi, Odia, Urdu and others.
4. **QR-based patient instruction cards:** *basic version is done in this prototype* (card QR opens the instructions on the patient's phone). Next step: link cards to hospital records so they stay valid and traceable.
5. **Integration with hospital systems:** instructions picked from the hospital's own approved prescription/records system.

## 9. Files
| File | Purpose |
|---|---|
| index.html | Page structure (4 screens) |
| style.css | Hospital-style design, responsive, print layout |
| qrcode.js | Small open-source (MIT) library by Kazuhiko Arase that draws the QR code; works offline |
| poster.html | Printable A4 "Scan to Try MediBridge" poster; builds its own QR for the hosted link (open it from the hosted folder, then Print / Save as PDF) |
| manifest.webmanifest, sw.js | Make the app installable and able to open offline |
| icon-192.png, icon-512.png, apple-touch-icon.png | App icons (Android / iPhone home screen) |
| script.js | Languages, instructions, translations, voice, quiz, staff/patient logic (commented) |

## 10. Viva – quick answers
- **Main idea?** Doctor's English instruction → patient's language as text + picture + voice.
- **Why not ask a relative?** The patient may be alone; the doctor may not speak the language; the card can be replayed at home.
- **Is it AI?** No. It is a *Medical Communication Assistant Prototype* using pre-approved translations.
- **Does it replace the doctor?** No. It only explains what the doctor already said.
- **How does the QR work?** It holds the app's web link plus the chosen language and instruction ids; scanning opens the patient screen directly. No personal data is stored.
- **What is next?** AI translation checked by a doctor, patient voice input, more Indian languages, QR cards, hospital integration.
- **How does the patient know which medicine?** Colour sticker + medicine name added by staff.
