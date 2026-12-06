const t = new Map<string, string>([
  ["Search notes...", "搜索笔记…"],
  ["Search notes", "搜索笔记"],
  ["Select notes", "选择笔记"],
  ["New Note", "新建笔记"],
  ["Back to Notes", "返回笔记"],
  ["Trash", "回收站"],
  ["Settings", "设置"],
  ["New note", "新建笔记"],
  ["draft", "草稿"],
  ["Deselect All", "取消全选"],
  ["Select All", "全选"],
  ["Export", "导出"],
  ["Done", "完成"],
  ["Trash is empty", "回收站为空"],
  ["Open notes", "打开笔记"],
  ["Toggle attachments", "切换附件面板"],
  ["Heading", "标题"],
  ["Bold", "粗体"],
  ["Italic", "斜体"],
  ["Strikethrough", "删除线"],
  ["Inline code", "行内代码"],
  ["Code block", "代码块"],
  ["Link", "链接"],
  ["Quote", "引用"],
  ["Bullet list", "项目符号列表"],
  ["Checklist", "任务清单"],
  ["Insert table", "插入表格"],
  ["Add image", "添加图片"],
  ["Theme", "界面模式"],
  ["System", "跟随系统"],
  ["Light", "浅色"],
  ["Dark", "深色"],
  ["Appearance", "外观"],
  ["Show formatting toolbar", "显示格式工具栏"],
  ["Editor", "编辑器"],
  ["Font size", "字体大小"],
  ["Line height", "行间距"],
  ["Content width", "内容宽度"],
  ["Saving", "保存"],
  ["Trash retention", "回收站保留时间"],
  ["7 days", "7 天"],
  ["30 days (default)", "30 天（默认）"],
  ["90 days", "90 天"],
  ["1 year", "1 年"],
  ["Never auto-delete", "永不自动清理"],
  ["Data", "数据"],
  ["Export workspace", "导出全部笔记"],
  ["Download all notes, files, and settings as a .zip", "将笔记、附件和设置打包为 ZIP 文件"],
  ["Import workspace", "导入备份"],
  ["Restore from a .zip export (additive — keeps existing notes)", "从 ZIP 备份恢复，不覆盖现有笔记"],
  ["Import", "导入"],
  ["Clear all data", "清空所有数据"],
  ["Permanently delete all notes and files", "永久删除全部笔记和附件"],
  ["Clear", "清空"],
  ["About", "关于"],
  ["Everything stays in your browser", "所有内容仅保存在当前浏览器"],
  ["Welcome page", "使用说明"],
  ["Keyboard Shortcuts", "键盘快捷键"],
  ["Search", "搜索"],
  ["Report a bug", "反馈问题"],
  ["Feature request", "功能建议"],
  ["Privacy Policy", "隐私说明"],
  ["Terms of Service", "使用条款"],
  ["No notes to export", "没有可导出的笔记"],
  ["Workspace exported", "备份已导出"],
  ["Note exported", "笔记已导出"],
  ["Note restored", "笔记已恢复"],
  ["Note moved to trash", "笔记已移至回收站"],
  ["Note permanently deleted", "笔记已永久删除"],
  ["Restore", "恢复"],
  ["Delete Forever", "永久删除"],
  ["Undo", "撤销"],
  ["Never", "从未"],
  ["Just now", "刚刚"],
  ["Open Jotter", "打开笔记本"],
  ["Your quick notepad.", "轻便的个人笔记本。"],
  ["Offline. Private. Yours.", "离线使用 · 私密保存 · 完全属于你"],
  ["Markdown", "Markdown 编辑"],
  ["Files & Images", "文件与图片"],
  ["Works Offline", "支持离线"],
  ["No Account", "无需账号"],
  ["Learn more", "了解更多"],
  ["Privacy first", "隐私优先"],
  ["Features", "功能介绍"],
  ["Free and open source", "免费开源"],
  ["Failed to load. Please refresh.", "加载失败，请刷新页面。"],
  ["New version available", "发现新版本"],
  ["Refresh", "刷新"],
  ["Export note", "导出笔记"],
  ["Move to Trash", "移至回收站"],
  ["Last synced: Never", "上次同步：从未"],
  ["Search files...", "搜索附件…"],
  ["Search files", "搜索附件"],
  ["Select files", "选择附件"],
  ["Add Files", "添加附件"],
  ["Drop files here or click to upload", "拖放文件到这里，或点击上传"],
  ["No matching files", "没有找到匹配的附件"],
  ["No files yet", "还没有附件"],
  ["Click to select", "点击选择"],
  ["Click to insert", "点击插入"],
  ["Delete", "删除"],
  ["just now", "刚刚"],
  ["selected", "已选择"],
  ["Untitled", "无标题"],
  ["Note actions", "笔记操作"],
  ["Today", "今天"],
  ["Yesterday", "昨天"],
  ["This Week", "本周"],
  ["Older", "更早"],
  ["File", "文件"],
  ["Files", "附件"],
  ["Upload", "上传"],
  ["Cancel", "取消"],
  ["Save", "保存"],
  ["Permanently delete", "永久删除"],
  ["This will permanently delete ALL notes, files, settings, and Drive connection. This cannot be undone. Continue?", "这将永久删除全部笔记、附件和设置，且无法撤销。确定继续吗？"],
  ["Add Files", "添加附件"],
  ["No matching files", "没有找到匹配的附件"]
]);
function scan(root: ParentNode): void {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const nodes: Text[] = [];
  while (walker.nextNode()) nodes.push(walker.currentNode as Text);
  for (const node of nodes) {
    const parent = node.parentElement;
    if (!parent || parent.closest("input,textarea,.cm-editor,.cm-content,.cm-line,code,pre,script,style")) continue;
    const raw = node.nodeValue || "";
    const key = raw.trim();
    const translated = t.get(key);
    if (translated) node.nodeValue = raw.replace(key, translated);
  }
  if (root instanceof Element) {
    for (const el of [root, ...Array.from(root.querySelectorAll("*"))]) {
      for (const attr of ["placeholder", "title", "aria-label"]) {
        const value = el.getAttribute(attr);
        const translated = value ? t.get(value) : undefined;
        if (translated) el.setAttribute(attr, translated);
      }
    }
  }
}
export function installChineseLocalization(): void {
  document.documentElement.lang = "zh-CN";
  scan(document.body);
  const observer = new MutationObserver((records) => {
    for (const record of records) {
      if (record.type === "characterData" && record.target.parentElement) scan(record.target.parentElement);
      for (const node of Array.from(record.addedNodes)) {
        if (node instanceof Element) scan(node);
        else if (node.nodeType === Node.TEXT_NODE && node.parentElement) scan(node.parentElement);
      }
    }
  });
  observer.observe(document.body, { subtree: true, childList: true, characterData: true });
}
