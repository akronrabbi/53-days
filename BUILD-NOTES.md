# 53 Days build notes

## Scene status

| Scene | Implemented sequence |
| --- | --- |
| 3 - Kiddush Levana | Night river, adjustable moon, STOP, the Alter Rebbe's dialogue, GO, the officer's request, quill writing, rolled-paper delivery, Kiddush Levana and travel to prison. |
| 4 - Inside the Prison | Fortress cell, knock, visitor entrance, identity quiz, standing to honor the Czar, dialogue and narrated departure. |
| 5 - Ayeka | Second official, both parts of his question, three-answer quiz, the Alter Rebbe's explanation and the specified narration about his exact age. |

Completing Ayeka saves Chapter 5, unlocks Chapter 6 and opens the scene-complete modal naming Ayeka. Continue Adventure opens Chapter Selection while the unlocked chapter is a stub. Scenes 6-11 and the finale are outside this batch.

## Files changed

- `js/save.js`, `js/engine.js`, `js/main.js` - consecutive progress restore through 11, chapter transitions, Continue Adventure, help and completion copy.
- `js/challenge.js`, `js/ui.js` - stepper, labeled buttons, quizzes, pointer dragging, cleanup and isolated RTL Hebrew runs.
- `js/art.js`, `css/style.css` - original boat and fortress SVGs, moon phases, motion, challenge controls, dialogue positioning and portrait layout.
- `js/audio.js` - silent missing narration and synthesized water, quill and cheer effects.
- `js/scenes/03.js`, `js/scenes/04.js`, `js/scenes/05.js` - approved story and interactions.
- `BUILD-NOTES.md` - implementation and verification notes.

## Playwright controls

Start can play through from Chapter 1. To start a fresh test at Chapter 3, seed localStorage key `53-days-adventure-v2` with `{"completedScenes":[1,2]}`, reload and click **Continue Adventure**. Use `.next` for narration pages and `.dialogue-next` for speech bubbles. Challenge success advances immediately. Pause is `#pause`.

| Challenge | Operation |
| --- | --- |
| Moon | Read `#moon[data-phase]`. Click `[data-target="minus"]` or `[data-target="plus"]`. The crescent starts at 1. Minus, plus, plus visits 0, 1 and then the first quarter at 2. The next page shows the quarter moon. |
| STOP / GO | Click `[data-target="go"]` for the retry hint, then `[data-target="stop"]` to stop. Continue past the dialogue and click GO to restart. |
| Quill | Press the center of `[data-target="quill"]`, move inside `[data-target="paper"]`, then sweep from 10% to 75% of its width and back with several pointer moves. Ink appears in `.paper polyline`. A cumulative distance of 90 normalized paper units completes writing. Release the pointer. |
| Rolled paper | Drag the center of `[data-target="scroll"]` onto the center of `[data-target="officer"]` and release. A missed drop returns the roll for another try. Keyboard activation also supports three quill strokes or selecting the roll and then activating the officer. |
| Visitor quiz | Use `[data-target="guard"]`, `[data-target="minister"]` or `[data-target="czar"]`. Czar advances. |
| Ayeka quiz | Use `[data-target="where"]`, `[data-target="hiding"]` or `[data-target="purpose"]`. Purpose advances. |

Wrong answers update `#hint` and preserve progress. Hebrew runs are addressable with `span[lang="he"][dir="rtl"]`.

## Voice-map additions

bracha (ברכה), mitzvah, Hashem, Adam Harishon, Adam, Eitz Hadaas, Ayeka (אַיֶּכָּה), Czar. The Hebrew spelling קידוש לבנה also appears alongside the known English term Kiddush Levana.

## Verification and limits

- A Node simulated-DOM run exercised all 46 pages across Scenes 1-5, including hotspot retries, quiz retries, moon changes, visible ink data, a missed drop, successful delivery and the Ayeka completion callback. Separate restore cases covered a gap and all 11 chapters. All 46 generated SVG documents parsed as XML.
- Missing narration is silent. A simulated media 404 fired the voice error listener and rejected playback. The rejection was handled, and the same voice element accepted the next available clip. The handler performs no retry or source reset. No narration files were generated.
- An actual browser pass was blocked. Local Chrome could not initialize its socket under the sandbox, and the Playwright connector required unavailable approval. Real-device layout, physical touch, pause/resume and audible playback remain unverified in a browser.

## Scenes 6-8

| Scene | Status |
| --- | --- |
| 6 - Heavenly Visitors | Implemented the quiet cell, glowing faceless visitors, four dialogue bubbles, three-choice quiz and fading departure. Scene 5 now leads into Scene 6. |
| 7 - The Chassidim Are Waiting | Implemented the fortress exterior, Tehillim, three coin deposits and a tap to gather the waiting Chassidim. The book opens and each mission lights its badge on the next step. The calendar advances in steps from Tishrei through Cheshvan and Kislev to Yud Tes Kislev before the 53-day narration. |
| 8 - The Alter Rebbe Is Freed | Implemented the narrated questioning, Tuesday date, RTL word puzzle, open door and door sound, officer's announcement and golden light. Music uses the existing synth/local-tune path. The Wrong House advances to the existing completion handler because Chapter 9 is a stub. |

Changed files: `js/scenes/05.js`, `js/scenes/06.js`, `js/scenes/07.js`, `js/scenes/08.js`, `js/art.js`, `js/challenge.js`, `js/ui.js`, `js/engine.js`, `css/style.css` and `BUILD-NOTES.md`.

Additional words: Shamayim, Baal Shem Tov, Mezritcher Maggid, daven, Tishrei (תשרי), Cheshvan (חשון), Kislev (כסלו), Yud Tes Kislev (י״ט כסלו), Padah Veshalom, פדה / בשלום / נפשי.

### Playwright controls

Seed the existing save key with `{"completedScenes":[1,2,3,4,5]}`, reload and choose **Continue Adventure**. Use `.next` for narration and `.dialogue-next` for dialogue.

| Challenge | Selectors and expected behavior |
| --- | --- |
| Chassidus quiz | Click `[data-target="stop"]` or `[data-target="less"]` to see the retry in `#hint`. Click `[data-target="more"]` to continue. |
| Tehillim | Click the book at `[data-target="tehillim"]`. |
| Tzedakah | Drag `[data-target="coin1"]`, `[data-target="coin2"]` and `[data-target="coin3"]` to `[data-target="tzedakah"]` in any order. Each accepted deposit updates the count. A missed drop preserves accepted coins. |
| Gather | Click the people on the right at `[data-target="gather"]`. They appear beside the others. Continue through the dates in `.calendar-page span[lang="he"][dir="rtl"]`. |
| Verse | Drag `[data-target="word-pada"]` to `[data-target="slot-1"]` (right), `[data-target="word-beshalom"]` to `[data-target="slot-2"]` (middle) and `[data-target="word-nafshi"]` to `[data-target="slot-3"]` (left). A wrong position shows a retry in `#hint`. Correct placements stay filled. |

Coins and words also support selecting the piece and then activating its destination by tap or keyboard. The existing Scene 3 drag handler and the global pause handler were left in place.

### Verification and limits

All 66 step illustrations across Scenes 1-8 parsed as XML. Browser verification stopped when local Chrome failed at sandbox socket setup, the Playwright connector blocked file navigation, and automatic approval review rejected the in-memory browser test because approval is unavailable. End-to-end play, touch layout, pause/resume and audible playback remain unverified for this batch. No narration assets were generated.

## Scenes 9-11, finale and certificate

| Part | Implementation |
| --- | --- |
| 9 - The Wrong House | Prison departure, mistaken visit to the Misnaged, three doors, friendly retry, joyful welcome and the reason for celebrating both days. The correct middle door is the Misnaged's home. |
| 10 - The Great Celebration | Animated street farbrengen with dancing figures, clapping arms, music notes and a prominent RTL holiday banner. Spread the Light advances. |
| 11 - Spread the Light of Chassidus | Ten individually lit houses brighten the village. Each teaching appears in the live hint. Repeated taps preserve progress. Continue after the tenth teaching reveals the RTL blessing and final narration. |
| Finale | Mazel Tov stage with the specified completion text, existing music and synthesized cheer. Name entry requires a trimmed name of up to 40 characters, prefills the saved name and persists it on the device. |
| Certificate | Original book ornament, personalized SVG, both RTL inscriptions and credit. Print uses a landscape certificate-only layout. Download renders the same SVG to a 2400 x 1350 PNG. Play Again preserves unlocks, and Select Chapter opens the existing selection dialog. |

Changed files include `js/scenes/09.js`, `js/scenes/10.js`, `js/scenes/11.js`, `js/art.js`, `js/challenge.js`, `js/engine.js`, `js/main.js`, `js/certificate.js`, `css/style.css`, `scripts/playthrough.mjs` and `BUILD-NOTES.md`.

Additional terms include Misnaged, Chossid, Chof Kislev, farbrengen, Yid, Torah, kavana, Tanya, Mazel Tov, ראש השנה לחסידות and יפוצו מעינותיך חוצה.

### Playwright selectors

Use `[data-target="ID"]` for each ID below. Scene 1 uses front, window and back (correct). Scene 2 uses wheel, horses and tree on successive challenges. Road is an incorrect tree choice. See earlier sections for Scenes 3-8.

| Scene 9 door | Result |
| --- | --- |
| west, east | Friendly retry in `#hint` |
| misnaged | Welcome and final narration |

| Scene 11 house ID | Teaching |
| --- | --- |
| house-1 | Love another Yid. |
| house-2 | Learn Torah. |
| house-3 | Give tzedakah. |
| house-4 | Daven with kavana. |
| house-5 | Serve Hashem with joy. |
| house-6 | Learn Tanya. |
| house-7 | Help someone in need. |
| house-8 | Teach someone else Chassidus. |
| house-9 | Trust in Hashem. |
| house-10 | Do a mitzvah with enthusiasm. |

The `all-lit` control advances from the final teaching. `.scene-banner[lang="he"][dir="rtl"]` contains the Hebrew on Scenes 10 and 11. Use `.next` to finish, `#player-name` for entry, **Create certificate** to confirm, and `#certificate #recipient` to check the name.

### Running the playthrough

With Playwright and its Chromium installed and the caller's HTTP server running, execute from this directory:

```sh
node scripts/playthrough.mjs http://127.0.0.1:8765/scenes-build/
```

The URL argument overrides `BASE_URL`. The default URL matches the example. Screenshots default to `/workspace/53days/shots/`. To keep a run inside this build root, set `SHOTS_DIR="$PWD/shots"`. An existing Chromium binary can be selected with `CHROMIUM_PATH`. The script starts a fresh browser context and leaves server management to the caller.

### Verification and stop point

All application modules and the playthrough script passed Node syntax checks. All 74 step illustrations across Scenes 1-11 parsed as XML. The local HTTP server failed at socket creation with `PermissionError: [Errno 1] Operation not permitted`. Browser verification stopped there under the requested stop rule. The full playthrough, screenshots, mobile layout, print and PNG output remain unverified. No screenshots or narration audio were generated in this pass.
