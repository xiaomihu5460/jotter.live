# Jotter 简体中文版

基于原版 [Jotter](https://github.com/cankoe/jotter.live) 的个人本地笔记版本，采用简体中文界面与 macOS 风格视觉设计。

## 定制内容
- 简体中文界面与中文首次使用说明
- 磨砂玻璃侧边栏、极简 Markdown 编辑区
- 七种低饱和主题色：玫瑰红、琥珀橙、香槟金、鼠尾草绿、湖水青、雾霾蓝、薰衣草紫
- 面板背景透明度调节（65%–100%），不影响文字透明度
- 保留 Markdown 实时预览、搜索、附件、回收站和 ZIP 导入/导出
- 不显示 Google Drive 同步入口，不启用账号或云端笔记数据库

## 本地数据
- 笔记保存在浏览器 IndexedDB
- 图片和附件保存在浏览器 OPFS
- 主题、透明度等偏好保存在 localStorage
- 清除浏览器网站数据可能导致笔记丢失，请定期导出 ZIP 备份

网页静态文件通过 GitHub Pages 提供访问；这只负责提供网页程序，不保存笔记内容。笔记数据仍留在使用者自己的浏览器本机存储中。

## 构建
使用 Node.js 22 或更高版本：

```bash
npm ci
cd packages/capture-editor && npx tsc
cd ../../apps/jotter
npm run build
```

构建产物位于 `apps/jotter/dist`。

## 上游与许可
本项目基于 [cankoe/jotter.live](https://github.com/cankoe/jotter.live)，上游采用 MIT License。保留上游许可证与版权声明。
