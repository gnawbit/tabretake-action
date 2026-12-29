# TabRetake web demo

Replay a saved browser walkthrough on GitHub Actions. Refresh a README GIF and an MP4 after a UI change without recording the same clicks by hand.

[中文说明](README.zh-CN.md) · [See a before/after retake](https://gnawbit.github.io/tabretake/retake-readme-gif/) · [TabRetake CLI](https://github.com/gnawbit/tabretake)

## Before running

Use a GitHub-hosted Ubuntu runner with Node.js 24 and Chrome. Start the app and wait for it to be ready. The story URL must point to that running app. To create a story, follow the [capture guide](https://github.com/gnawbit/tabretake#readme) and check the JSON into your repository.

Use only reviewed stories and trusted code. Browser steps can change application state. Use synthetic data, reset it before a retry and avoid secrets, personal recordings and production accounts. Never run an untrusted pull request with privileged credentials.

## Inputs

| Input | Default | Purpose |
| --- | --- | --- |
| `story` | Required | Path to a JSON browser story with steps, relative to the checked-out workspace. |
| `readme` | `true` | Optimize the landscape GIF and include `review.png`, `report.json` and `embed.md`. |
| `vertical` | `false` | Also render a portrait MP4 and GIF. |

The action installs the locked [TabRetake CLI 0.8.1](https://www.npmjs.com/package/@gnawbit/tabretake/v/0.8.1) in runner temp. It does not start your app, install a browser or enable file uploads.

## Outputs

- `gif` is the absolute path to `demo.gif`.
- `directory` is the temporary export folder. The landscape video is `demo-16x9.mp4`. Portrait exports are `demo-9x16.mp4` and `demo-9x16.gif`.

The action does not push files or upload artifacts. The directory also contains the raw recording and timeline. Keep it private. Save only the intended media before the job ends, then review it before publishing.

[MIT license](LICENSE) · [Report an issue](https://github.com/gnawbit/tabretake-action/issues)
