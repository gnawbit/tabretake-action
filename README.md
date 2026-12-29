# TabRetake web demo

Replay a saved browser walkthrough on GitHub Actions. Refresh a README GIF and an MP4 after a UI change without recording the same clicks by hand.

[中文说明](README.zh-CN.md) · [See a before/after retake](https://gnawbit.github.io/tabretake/retake-readme-gif/) · [TabRetake CLI](https://github.com/gnawbit/tabretake)

## Before running

Use a GitHub-hosted Ubuntu runner with Node.js 24 and Chrome. Start the app and wait for it to be ready. The story URL must point to that running app. To create a story, follow the [capture guide](https://github.com/gnawbit/tabretake#readme) and check the JSON into your repository.

Use only reviewed stories and trusted code. Browser steps can change application state. Use synthetic data, reset it before a retry and avoid secrets, personal recordings and production accounts. Never run an untrusted pull request with privileged credentials.

## Example

This workflow assumes your repository contains the [sample site](https://github.com/gnawbit/tabretake/tree/7f14c2c40f9bebb3343ed45394d882458736ab13/examples/site) and [story](https://github.com/gnawbit/tabretake/blob/7f14c2c40f9bebb3343ed45394d882458736ab13/examples/story.json) under `examples/`. Replace the startup command, readiness check and story path for your own app. For a runnable check that fetches the sample itself, see [consumer.yml](.github/workflows/consumer.yml).

```yaml
name: Record a demo
on: workflow_dispatch
permissions:
  contents: read

jobs:
  demo:
    runs-on: ubuntu-latest
    timeout-minutes: 10
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
        with:
          persist-credentials: false
      - uses: actions/setup-node@8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce # v7.2.0
        with:
          node-version: "24"
          package-manager-cache: false
      - name: Start the app
        run: |
          python3 -m http.server 4173 --bind 127.0.0.1 --directory examples/site > "$RUNNER_TEMP/site.log" 2>&1 &
          curl -fsS --retry 10 --retry-connrefused --retry-delay 1 http://127.0.0.1:4173/ -o /dev/null
      - uses: gnawbit/tabretake-action@765ac3471ba63d2bf63232bac81aa7011b004e41
        id: demo
        with:
          story: examples/story.json
      - uses: actions/upload-artifact@cf430e030ddbb5b0abf93d22962f4752f3646cd9 # v7.0.2
        with:
          name: readme-preview
          path: ${{ steps.demo.outputs.gif }}
          if-no-files-found: error
          retention-days: 1
```

The separate upload step shares **only the GIF** with people who can access the run. Omit it if the recording needs to stay on the runner. Pin the action to a reviewed commit, independently of the CLI version.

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
