# uRouter chat walkthrough

The GitHub profile shows an illustrated conversation. The user types a question, sends it, reads the streamed answer and opens a new chat. The desktop scene includes the navigation rail. The phone composition places New chat beside the model selector and keeps the message box at the bottom.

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

The chat layout, model label, controls, dotted wordmark and Earth Rotating backdrop come from the uRouter interface. The prompt and answer were written for the illustration. The wordmarks identify uRouter. The OpenAI mark identifies the selected model’s creator.

- The [Stageshow AI Chat example](https://github.com/benjitaylor/skills/tree/802057409787133703c56001080169e347305572/stageshow/examples/ai-chat) supplies the typing and streaming sequence. [MIT license](licenses/Stageshow.txt)
- The Earth Rotating scene comes from the uRouter adaptation of [ASCII Magic](https://github.com/kailashsr38/ascii-magic-art). [MIT license](licenses/ASCII-Magic.txt)
- The OpenAI mark comes from [Lobe Icons](https://github.com/lobehub/lobe-icons/blob/ea434b96e75813517b377825e01c0df61dee8836/packages/static-svg/icons/openai.svg). [MIT license](licenses/Lobe-Icons.txt)
- The interface uses [Lucide icons](https://lucide.dev). [License](licenses/Lucide.txt)

## Review

The captures cover the landing, text entry, send action, streaming, completed response and return to a new conversation. The desktop export measures 840 by 392 pixels. The phone export measures 358 by 352 pixels. The posters keep the complete answer visible.

Desktop and phone compositions were reviewed against the public chat and the Stageshow reference. The review led to a delay between the greeting and the conversation, plus more space between the copy icon and composer on the phone.

The Stageshow framing gates passed at both widths. The live sampler reported small timing gaps under load. The exported GIFs were also checked on the renderer’s fixed 60 Hz clock. Chromium selected the expected wordmarks and media at 375, 390, 1024 and 1080 pixels with light, dark and reduced-motion preferences.
