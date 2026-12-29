# TabRetake 网页演示

在 GitHub Actions 中重放保存的浏览器操作，网页改版后可重新生成 README 动图和 MP4。

[English](README.md) · [改版前后对照](https://gnawbit.github.io/tabretake/retake-readme-gif/) · [TabRetake 中文指南](https://github.com/gnawbit/tabretake/blob/main/docs/README.zh-CN.md)

## 运行前

使用已安装 Chrome 的 GitHub 托管 Ubuntu 运行器和 Node.js 24。先启动应用并等待服务就绪，确认故事中的网址指向该应用。按中文指南捕获操作，将检查过的 JSON 故事提交到仓库。

仅运行可信代码和故事。重放会实际操作网页，使用虚构数据，重试前先重置应用状态。请勿使用生产账号、个人录屏或密钥，也不要给未经审查的拉取请求授予特权。

## 输入

| 参数 | 默认值 | 用途 |
| --- | --- | --- |
| `story` | 必填 | 包含操作步骤的 JSON 故事路径，相对于已检出的工作区。 |
| `readme` | `true` | 优化横屏 GIF，输出 `review.png`、`report.json` 和 `embed.md`。 |
| `vertical` | `false` | 另生成竖屏 MP4 和 GIF。 |

Action 在运行器临时目录安装锁定的 [TabRetake CLI 0.8.1](https://www.npmjs.com/package/@gnawbit/tabretake/v/0.8.1)。应用和浏览器需提前准备。未开启文件上传。

## 输出

- `gif` 返回 `demo.gif` 的绝对路径。
- `directory` 返回临时导出目录。横屏视频为 `demo-16x9.mp4`，竖屏文件为 `demo-9x16.mp4` 和 `demo-9x16.gif`。

Action 不自动提交或上传文件。目录中还有原始录像和时间线，请勿整体分享。任务结束前只保存需要的成片，发布前检查内容。

[MIT 许可](LICENSE) · [问题反馈](https://github.com/gnawbit/tabretake-action/issues)
