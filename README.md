# Stringpilot

[**Open the interactive demo**](https://ninijiangcoconut.github.io/stringpilot/) · [AI Connect integration](integration.txt) · [Review logic](app.js)

A small localization workbench for mobile game teams. The sample game, *Starfall*, is fictional. Try six reward strings in Brazilian Portuguese, Mexican Spanish and Indonesian. No login is required for the walkthrough.

## Try it in one minute

1. Start with **Claim {count} gems** in Portuguese. The translation drops the quantity and runs past the edge of the button.
2. Choose **AI review**, then **Try example**. Apply the scripted suggestion. The preview now shows **120** while the translation keeps the `{count}` token.
3. Select **Next flagged**. The offer promises 500 coins where the source says 50. Switch to **320 px** and apply the shorter fix.
4. Export a JSON snapshot to see each translation, remaining issues and measured width.

## What earns a model call?

A missing placeholder or an extra zero can change what players think they will receive. The browser can detect these errors at no model cost. It also checks selected glossary terms and measures text against the simulated button. A reviewer can ask for a rewrite when a grammatically correct line still feels awkward or takes too much space.

## AI Connect and user control

- **Try example** runs a local, scripted provider session through the [AI Connect](https://github.com/tensorpass/aiconnect) conversation loop. It does not call a live model.
- **Connect wallet** opens the site's approval flow. The reviewer can inspect the fields before choosing **Send one string**. Live review needs AI Wallet and may use the visitor's plan or credits.
- The model receives the selected source and translation, locale, UI context, sample values, width, relevant glossary entry and editing instructions. Other queue items stay on the page.
- **Stop review** cancels the pending request. **Disconnect site** removes the site's wallet approval.
- A suggestion must pass local checks before the reviewer can apply it. Undo keeps the previous edit available.

Changes live in tab memory. Reloading resets them. Use sample text only. Browser measurements depend on fonts and runtime values. Check the final wording on device with a native speaker.

## Run locally

Download the code and run `python3 -m http.server 8000` in this directory. Open [localhost:8000](http://localhost:8000/). The browser bundle is included. No API key or build step is needed for the walkthrough.

The bundled SDK is `@tensorpass/aiconnect` 0.1.27. See its [license](vendor/AI-Connect-LICENSE.txt) and [notice](vendor/AI-Connect-NOTICE.txt). GPT-6 assisted with implementation, testing and copy. The scene uses generated artwork.
