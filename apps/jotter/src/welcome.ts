import type { NotesDB } from "./storage/db";
import type { ImageStore } from "./storage/images";

const WELCOME_NOTE = `# 欢迎使用 Jotter 中文版

这是一个只在当前浏览器中保存内容的私人笔记本。无需注册账号，也不会自动上传笔记。

## 快速开始

- 在左侧点击「新建笔记」即可开始记录
- 输入内容会自动保存到本机浏览器
- 使用左侧搜索框查找笔记
- 点击右侧回形针图标管理图片和附件

## Markdown 格式示例

**粗体**、*斜体*、~~删除线~~、**行内代码**、==高亮==

### 清单

- [x] 打开笔记本
- [x] 阅读使用说明
- [ ] 创建第一篇笔记

### 代码块

~~~javascript
function hello(name) {
  return "你好，" + name + "！";
}
~~~

### 数学公式

行内公式：$E = mc^2$

$$
\\int_{-\\infty}^{\\infty} e^{-x^2} dx = \\sqrt{\\pi}
$$

### 表格

| 快捷键 | 功能 |
| --- | --- |
| Ctrl + N | 新建笔记 |
| Ctrl + Shift + F | 搜索笔记 |
| Ctrl + Shift + E | 导出备份 |
| Ctrl + B | 粗体 |
| Ctrl + I | 斜体 |

## 主题与外观

打开「设置」，可以选择七种柔和主题色，并调整侧边栏和附件面板的背景透明度。设置会保存在当前浏览器。

## 数据备份提醒

笔记和附件保存在本机浏览器的 IndexedDB 与 OPFS 中。若清除浏览器网站数据或浏览器配置文件损坏，可能导致笔记丢失。请定期使用「设置 → 数据 → 导出全部笔记」保存 ZIP 备份。

**重要：** 本中文版不启用 Google Drive 同步、账号登录或云端数据库。导出的 ZIP 文件请保存到 Windows 电脑中安全的位置。
`;

/** Create a small PNG image (blue gradient square with "J") */
function createSampleImage(): Blob {
  const canvas = document.createElement("canvas");
  canvas.width = 200;
  canvas.height = 200;
  const ctx = canvas.getContext("2d")!;

  // Gradient background
  const grad = ctx.createLinearGradient(0, 0, 200, 200);
  grad.addColorStop(0, "#3b82f6");
  grad.addColorStop(1, "#1d4ed8");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 200, 200);

  // White "J" letter
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 120px Georgia, serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("J", 100, 105);

  // Convert to blob synchronously via data URL
  const dataUrl = canvas.toDataURL("image/png");
  const binary = atob(dataUrl.split(",")[1]);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return new Blob([bytes], { type: "image/png" });
}

/** Create a sample text file */
function createSampleFile(): Blob {
  const text = `Jotter — Quick Notepad
======================

This is a sample file stored in Jotter.

Your files are stored locally in your browser using the
Origin Private File System (OPFS). They never leave your device.

You can attach any file type: images, PDFs, documents,
spreadsheets, and more. Drag-drop them onto the editor
or use the + button in the Files panel.

To export everything, press Cmd/Ctrl + Shift + E or
go to Settings > Data > Export workspace.

Happy jotting!
`;
  return new Blob([text], { type: "text/plain" });
}

export async function createWelcomeNote(
  db: NotesDB,
  fileStore: ImageStore,
): Promise<void> {
  // Store sample files
  const imgBlob = createSampleImage();
  await fileStore.store(imgBlob, "welcome.png");

  const txtBlob = createSampleFile();
  await fileStore.store(txtBlob, "readme.txt");

  // Create the welcome note
  await db.create(WELCOME_NOTE);
}
