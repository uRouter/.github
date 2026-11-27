# uRouter chat walkthrough

The GitHub profile shows a conversation about the seasons. The user asks GPT-4o Mini a question, opens the DeepSeek lab in the model picker, scrolls to DeepSeek V3.2, and scrubs its discount history. They select the model, send a follow-up, and open a new chat. The desktop scene includes the app’s navigation rail. The phone composition places New chat beside the model selector and keeps the message box at the bottom. Spent and Saved show the running total below the desktop composer and above the phone composer.

## Rebuild the images

The renderer uses Node.js 20.19 or later, FFmpeg and Chrome. From the profile repository, run the following commands with a scratch directory of your choice.

```sh
git clone https://github.com/benjitaylor/skills.git /tmp/urouter-art-tools
git -C /tmp/urouter-art-tools checkout 802057409787133703c56001080169e347305572
npm ci --prefix /tmp/urouter-art-tools/stageshow --ignore-scripts
node artwork/render.mjs /tmp/urouter-art-tools/stageshow
```

If using Chromium, set `CHROME_PATH` to its executable. The renderer uses a local preview and synthetic conversation data. The finished GIFs and reduced-motion posters go into `profile/assets`.

## Artwork

The chat layout, model and pricing controls, dotted wordmark and Earth Rotating backdrop come from the uRouter interface. The picker preserves the lab and model menus from the November 27, 2026 guest view. It shows a snapshot of the V3.2 prices and history, with sample prompts, responses, spend, and savings. The compact scene uses the mobile lab overlay and shows the desktop history hovercard during the cursor sequence.

- The [Stageshow AI Chat example](https://github.com/benjitaylor/skills/tree/802057409787133703c56001080169e347305572/stageshow/examples/ai-chat) supplies the typing and streaming sequence. [MIT license](licenses/Stageshow.txt)
- The Earth Rotating scene comes from the uRouter adaptation of [ASCII Magic](https://github.com/kailashsr38/ascii-magic-art). [MIT license](licenses/ASCII-Magic.txt)
- The model lab marks come from the uRouter app’s assets. Most are from [Lobe Icons](https://github.com/lobehub/lobe-icons/tree/ea434b96e75813517b377825e01c0df61dee8836/packages/static-svg/icons). [MIT license](licenses/Lobe-Icons.txt)
- The Abliteration AI and Elorian marks come from their official sites. [Abliteration AI](https://abliteration.ai/icon.svg) · [Elorian](https://elorian.ai/assets/favicon.svg)
- The picker uses Inter, as in the uRouter app. [SIL Open Font License](licenses/Inter-OFL.txt)
- The interface uses [Lucide icons](https://lucide.dev). [License](licenses/Lucide.txt)

## Review

The desktop export measures 840 by 392 pixels. The phone export measures 358 by 352 pixels. Both use the fixed 60 Hz Stageshow clock and sample at 15 frames per second. The posters show the completed DeepSeek response.

Review in Chromium and of the exported GIF frames confirmed the model list scroll, price-history hover and scrub, selected-model change, follow-up, both totals updates, and return to the greeting. The desktop loop runs for 22.80 seconds and the phone loop runs for 21.74 seconds. The profile selected the expected GIF or reduced-motion poster at 375, 390, 1024, and 1080 pixels.
