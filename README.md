# Final Project

- [x] Read the [project requirements](http://game.singh.gg/docs/project/requirements).
- [x] Replace the sample proposal below with the one for your game idea.
- [x] Submit your proposal by November 17 @ 23:59 and get it greenlit by Vik.
- [x] Place any assets in `assets/` and add them to `src/assets.js`.
- [x] Decide on a width and height inside `src/config.js`. They will most likely be determined by the size of the assets you find. Pixel-art game? Set `PIXEL_ART` to `true`.
- [x] Build one feature per branch, constantly referring to your contract to keep yourself on track.
- [ ] Keep the **Checks** workflow green: write JSDoc as you go, and put shared typedefs in `src/globals.d.ts`.
- [x] Push the `slice` tag before class on December 8.
- [x] Amend your contract and add the Playtest section by December 11.
- [ ] Record your video in Teams and share it with Vik, fill in the Final evidence tab of the Contract Builder, download the itch.io build (see below), and upload to the game jam by December 17.
- [x] Good luck, you got this!

## 🕹️ itch.io Build

Every push to `main` runs the **Build for itch.io** workflow, which bundles and minifies your game. To get the build:

1. Open the **Actions** tab of your repo on GitHub and click the latest **Build for itch.io** run.
2. Under **Artifacts**, download **itch-build**. It's a zip with `index.html` at its root.
3. On your itch.io game page, set **Kind of project** to **HTML** and upload the zip.

Using Matter.js? Uncomment its `<script>` tag in `index.html` and the build will include it.

---

# AI Factory

## ✒️ Pitch

_AI Factory_ is an incremental game inspired by the 2013 game _Cookie Clicker_ by Julien "Orteil" Thiennot where the player will click on a large GPU to earn AI tokens. The player will use these tokens to purchase upgrades that increase the amount of tokens earned and also purchase items that will automatically create tokens over time. The main objective is to continuously increase token production, with the players progress saved between multiple sessions.

## 📜 Contract

[Open in the contract builder](https://game.singh.gg/docs/project/contract#c=tVhNc-M2Ev0rXbjkwsjyVbfJTDI7qWTiWo1rqzY1hybQJDECAS4atFaVyn_faoCUKFlOxvbsxSVTYH-8fv26oT_UA0W2wavNbaWSTY7URr35AD-hTiEeVKV66muKrDa_q3-j7jAe4E1NsSWnPlcqhr189YeyiXq1US33qlIee7GjKhX2nqLafH9bqSFYn1ht1pXadxTlAEd9wwkT8Y2qlAme_tWRVxv14wPFA6SInm2ywUNNaU_kIXUEnyTMCj54TnHU8jVXcOfwAOgN_OgNbIklKSi2QaMYgBRt21IkA_UhGxocHiiuVKUGjMmiUxv1m6drfidLlqG3zNa38haTa9RG9ZSU5HQoKSfbEyfsh_KvDiZj8Wd1BMl6fhlIy5S38mj1hc-B-9QR2MUpYB0lfvrv4NB6hi7sIQUgjB5S2JFgN4xRd8gE49BGNMQZyHq0zljfcpX_ZXwgaLEnGGJoIzFfAucKqjWy1aCd1TvrW9DBpxgcA0aawyDzGvham54B3zk-Ut46otcdDBShIUxjJOiF0AasTwF6tL6CvU0d6ND3NjEED5jAEXKC2zUY2zQUyScweLiA4YdsnEq6I5OpoB4T9IHT0Zx8ZQuXnZjcE-0WgPhwAuSdNf67BD3uqFA2Bom7nryU0phyqJMKLUJ-FOlXkrN7JjlD_YV04pu7QiOsnfCygrdCgftCqfzgh4lRj1i7PJkzmk-C9R1FmyR3G4E7lPad-Crfu9BaDU0MPSzdn_kG63UkZFGCEHaWONc-M_TS23wQxxR6TELk_IoAb0pPXaF98AQ81tohZ42w_eCoJ5_IZAf7EHev1Ix0GF5MehGFtx3pHedIGhf2MCBLnqHQsLEe3cSdCiirbzP6nG_OoKTWIQPCz9t3QUPtgt4V_qXDQIYanutTH6APUQiLPmPTWEfg7EOmvVCmdaFGxyuzShf983SspZE49HQMjSHEEhpxob8Py_BeA_gkDSfQ75fiOFOGT6VY_22DPGqI5ZfbLgyPHj7ZMZ-O4ytPt6OCH2UqdZFo0f9HaU8dpiPRc_H9KBMeQjMNhDwcpM3mJlnNvUUMhqQN5pOZGijiUxNIeGCbxWgFE4iP0kQ-jG03vXq9iaYo54k9p1W66NSdk_dTgN-yzv-k2sbUfU1hp7E8vXF9It8VJCJhGQugKSa0HrAPo08L2DOYXQglQ4jHOE5A3Z1KPg6TKE7nwNEDOdh3ZUs6FI8Lf8II7oIzrwDL4HNGr0BkMOGNvM2rLxz8Vc6fA3Z_dQnJQ9MFNGSK3IsO_faxSIvsGGi9SHjBRCKUxSZaPRk66TfUwY9MvIKPtAfuwgA5vpl0aMSHzP-QB7exzWGyDD_jA251tIMMc0Pn0rU9mboMVkIt-oUmTxpP--lopP-MNhKf2e7Qt8SvofXw7BWT4oOgdbPFB_oVPbYU_0J2vpu6EGp06DVV4GxDEte5ilSLJl4U05vFshkJInEKMjuwSblbGiHrDPuALT0eE2f-ZezORgrSX-XXh_QalFmHFy5LnyT4t6IAT8CcQkL3pDZblluK3pEBpgEjJnKHwrW0rJEeY5b_CaUV_GqdoORz6raxGssgxWEgjEf5mAV8lq3b9bqC22q9XmcMb9f540XJz0v0ywUfBO455rK1cnYyb8hPBSbr-evvXN1oXlipf9y_O87lSfDzDXSbb1bXRf_tBPt8w7oAqno0wcoedXrIpIM3OfkjTmDGKB0hlzB5soLME4lFbhoyW07zvgnyZ-bD_ApIMo8aSS-jPTaURHRagxf6KWQ7j6xUUByF1En0CZPlZPU3Kx_58ZnlIz_mmXNemI_Yk5F5wQl9Ot3SoAmx3G6nm36-8s6CnjdczhdrQiPd2GE0EqYBTjFLS4hTs160wfuF0ZEpj6ZFBNNWe-FJDj5y8Rr80OD_Yx68cU5-GBBWCmAy8uSz3FEX7TtQbEKUtFMX8w64tAkfw0SbcslArSkv9C5odNsUIrbCtUg6ucPFyC2-rWz_3rjrHgrEc2x_b_6lGOuRU1j8_PU-OEMe3t_dw2nJvAL87fWtsrz-_u7-L_dKyyA3XlkYJyGB9uQ3L_tF2hkiehP6vGnnXi0_DVWLldGEaX8qSpAb3TKYMNaOzFObaPF78srPxvDzn_8D) · Fingerprint `505087`

**Team**: Zachary Abergel · **Total**: 110 / 110

| Type | Item | Pts | Owner | Where | Done when | Partial |
| --- | --- | --- | --- | --- | --- | --- |
| Core | Global state machine | 10 |  | `src/states/` | Every transition between the Title, Instructions, Play and End Session states can be triggered by the player. | One transition between states is missing. |
| Core | Instructions | 5 |  | `src/states/InstructionsState.js` | The instructions screen explains how to earn tokens, purchase upgrades and buildings, and save game progress. | Only the basic clicking controls are explained. |
| Core | Git usage | 5 |  |  | One branch per feature merged into main, with commits on at least 10 different days. | Branches are used, but most commits are in the last week. |
| Core | Inheritance | 10 |  | `src/objects/Purchasable.js, ClickUpgrade.js, Building.js` | ClickUpgrade and Building inherit their shared purchasing logic from Purchasable. ClickUpgrade increases tokens per click and Building increases automatic token production. | Only one subclass is implemented and working. |
| Core | Types & JSDoc | 10 |  |  | The Checks workflow passes on the final commit, every function and class has a JSDoc block, and typedefs shared by more than one file live in src/globals.d.ts. | The Checks workflow passes, but some functions or classes have no JSDoc block. |
| Feature | Upgrades and Buildings | 10 | Zachary Abergel | `src/objects/ClickUpgrade.js, src/objects/Shop.js, src/objects/Building.js` | The player can purchase at least three different upgrades that increase the number of tokens earned per click. Purchases deduct tokens and can't be done if the player doesn't have enough tokens | Only one upgrade can be purchased and increases tokens per click. |
| Feature | Rebirth | 10 | Zachary Abergel | `src/states/RebirthState.js` | Player reaches a certain amount of tokens and chooses to rebirth | Player can up their rebirth level when they reach a certain threshold. |
| Feature | Golden GPU | 10 | Zachary Abergel | `src/states/GoldenGPUState.js` | Player is able to click a golden GPU that appears randomly on the screen, when they do their token rate is doubled. | Player can click golden GPUs. |
| Technique | Data-driven content | 10 |  | `src/data/items.json, src/objects/Shop.js` | Upgrades and buildings are loaded from a JSON file containing their names, prices and production bonuses. New shop items can be added without modifying the JavaScript code. | Shop items are loaded from JSON, but adding new items requires JavaScript changes. |
| Technique | Persistence, save/load | 10 |  | `src/services/SaveManager.js` | The player's token balance, lifetime tokens earned, purchased buildings and upgrades are restored after refreshing the page. | The token balance is restored, but purchased buildings and upgrades are not. |
| Technique | Scoring / rewards | 5 |  | `src/objects/TokenCounter.js` | The total number of tokens earned is tracked separately from the player's current balance. Milestone notifications appear when the player reaches 100, 1,000 and 10,000 lifetime tokens. | Lifetime tokens are tracked and displayed, but milestone notifications are missing. |
| Technique | HUD & fonts | 5 |  | `src/objects/HUD.js, src/states/TitleScreenState.js` | Current tokens, lifetime tokens, tokens per click and tokens per second are displayed during gameplay. The title uses a different font from the gameplay HUD. | The current token balance and automatic production rate are displayed, but the other statistics are missing. |
| Technique | Enums | 5 |  | `src/enums.js` | Named constants are used for game states and shop item types instead of hardcoded strings or numbers. | Game states use named constants, but shop item types use hardcoded strings. |
| Technique | Adapter | 5 |  | `src/services/SaveManager.js` | All saving and loading operations are performed through SaveManager. No other class accesses localStorage directly. | Saving is handled through SaveManager, but loading accesses localStorage directly. |

## 🤖 State Diagram

```mermaid
stateDiagram-v2
    [*] --> Title: Game loads
    Title --> Instructions: Click Instructions
    Instructions --> Title: Click Back
    Title --> Play: Click Play
    Play --> EndSession: Click End Session
    EndSession --> Title: Return to Title
```

## 🗺️ Types Table

| Thing with types | Base class | Subclasses | What the base class shares |
| --- | --- | --- | --- |
| Purchasable items | `Purchasable` | `Upgrade`, `Building` | Name, cost, quantity, affordability check and purchase logic |                                               |

## 🧵 Wireframes

![Title screen](./docs/wireframes/title.png)

The title screen will have the games name towards the top of the screen, with the play game and instructions below it. To the left and right of the screen will be some animated art gifs on loop.

![Gameplay](./docs/wireframes/play.png)

The clicable AI will be at the center of the screen, I'm thinking it will look like Hal 9000. On the right side will be the clicker upgrades that increase how much a player makes per click and on the left will be the building upgrades that will automatically get tokens for the player. 

## 🎨 Assets

### 🖼️ Images

- The spire sheets will come from [Free Pixel Game UI for Cyberpunk](https://free-game-assets.itch.io/free-gui-for-cyberpunk-pixel-art) by Free Game Assets.

### ✏️ Fonts

- [Boldpixels](https://yukipixels.itch.io/boldpixels) by Yūki💫 for the text.

### 🔊 Sounds

- Sound effects from [Ultimate UI Sounds LITE](https://walrussoundqueen.itch.io/ultimate-ui-sounds-lite) by walrussoundqueen.

---

## 🎬 Final Submission

Video shared with Vik in Teams on **16/12/26**. Our itch.io page is [AI-Factory](https://rickk82.itch.io/ai-factory).

## 🧪 Playtest

What our playtesters told us:

- Needs the features to be fully implemented
- UI needs to be added, not just the placeholder assets
- Upgrades and buildings should be combined
- Add a rebirth feature

What we're changing because of it:

- Adding the assets from the packs
- Upgrades and buildings are combined
- Buyout (rebirth) feature added