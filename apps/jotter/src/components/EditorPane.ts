import { JotterEditor } from "../editor/JotterEditor";
import type { ImageStore } from "../storage/images";
import { loadSettings, saveSettings, applySettings, type SettingsValues } from "./Settings";

export interface EditorPaneOptions {
  onChange: (content: string) => void;
  onImagePaste: (blob: Blob) => Promise<string>;
  onImageUpload?: (filename: string) => void;
  imageStore: ImageStore;
}

// SVG icons for toolbar buttons (16x16, stroke-based)
const ICONS: Record<string, string> = {
  bold: `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="0" stroke-linecap="round"><text x="2" y="13" font-size="14" font-weight="800" font-family="serif" fill="currentColor">B</text></svg>`,
  italic: `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="0"><text x="4" y="13" font-size="14" font-style="italic" font-family="serif" fill="currentColor">I</text></svg>`,
  strikethrough: `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><text x="2.5" y="13" font-size="14" font-family="serif" fill="currentColor" stroke-width="0">S</text><line x1="1" y1="8" x2="15" y2="8"/></svg>`,
  code: `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="5,3 1,8 5,13"/><polyline points="11,3 15,8 11,13"/></svg>`,
  heading: `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="0"><text x="1" y="13" font-size="14" font-weight="700" font-family="sans-serif" fill="currentColor">H</text></svg>`,
  checklist: `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="1" y="1" width="6" height="6" rx="1"/><polyline points="2.5,4 4,5.5 6,2.5"/><line x1="10" y1="4" x2="15" y2="4"/><rect x="1" y="9" width="6" height="6" rx="1"/><line x1="10" y1="12" x2="15" y2="12"/></svg>`,
  link: `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M6.5 8.5a3 3 0 004.2.3l2-2a3 3 0 00-4.2-4.2l-1.2 1.1"/><path d="M9.5 7.5a3 3 0 00-4.2-.3l-2 2a3 3 0 004.2 4.2l1.1-1.1"/></svg>`,
  quote: `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="0"><text x="0" y="14" font-size="18" font-family="serif" fill="currentColor">\u201C</text></svg>`,
  image: `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="1.5" y="2.5" width="13" height="11" rx="1.5"/><circle cx="5.5" cy="6.5" r="1.5"/><path d="M1.5 11l3.5-3.5 2.5 2.5 3-3 4 4"/></svg>`,
  bulletList: `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><circle cx="3" cy="4" r="1.2" fill="currentColor" stroke="none"/><circle cx="3" cy="8" r="1.2" fill="currentColor" stroke="none"/><circle cx="3" cy="12" r="1.2" fill="currentColor" stroke="none"/><line x1="7" y1="4" x2="14" y2="4"/><line x1="7" y1="8" x2="14" y2="8"/><line x1="7" y1="12" x2="14" y2="12"/></svg>`,
  codeBlock: `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="1.5" y="1.5" width="13" height="13" rx="2"/><polyline points="5,6 3.5,8 5,10"/><polyline points="11,6 12.5,8 11,10"/><line x1="9" y1="5" x2="7" y2="11"/></svg>`,
  table: `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="1.5" y="2" width="13" height="12" rx="1.5"/><line x1="1.5" y1="6" x2="14.5" y2="6"/><line x1="1.5" y1="10" x2="14.5" y2="10"/><line x1="6" y1="2" x2="6" y2="14"/><line x1="10.5" y1="2" x2="10.5" y2="14"/></svg>`,
};

interface ToolbarAction {
  icon: string;
  title: string;
  shortcut?: string;
  action: (pane: EditorPane) => void;
}

const SEPARATOR = "separator";

const TOOLBAR_ITEMS: (ToolbarAction | typeof SEPARATOR)[] = [
  {
    icon: ICONS.heading,
    title: "Heading",
    action: (p) => p.toggleLinePrefix("# "),
  },
  {
    icon: ICONS.bold,
    title: "Bold",
    shortcut: "Cmd+B",
    action: (p) => p.wrapSelection("**"),
  },
  {
    icon: ICONS.italic,
    title: "Italic",
    shortcut: "Cmd+I",
    action: (p) => p.wrapSelection("*"),
  },
  {
    icon: ICONS.strikethrough,
    title: "Strikethrough",
    action: (p) => p.wrapSelection("~~"),
  },
  SEPARATOR,
  {
    icon: ICONS.code,
    title: "Inline code",
    action: (p) => p.wrapSelection("`"),
  },
  {
    icon: ICONS.codeBlock,
    title: "Code block",
    action: (p) => p.insertCodeBlock(),
  },
  {
    icon: ICONS.link,
    title: "Link",
    action: (p) => p.insertLink(),
  },
  SEPARATOR,
  {
    icon: ICONS.quote,
    title: "Quote",
    action: (p) => p.toggleLinePrefix("> "),
  },
  {
    icon: ICONS.bulletList,
    title: "Bullet list",
    action: (p) => p.toggleLinePrefix("- "),
  },
  {
    icon: ICONS.checklist,
    title: "Checklist",
    action: (p) => p.toggleLinePrefix("- [ ] "),
  },
  {
    icon: ICONS.table,
    title: "Insert table",
    action: (p) => p.insertTable(),
  },
  SEPARATOR,
  {
    icon: ICONS.image,
    title: "Add image",
    action: (p) => p.openImagePicker(),
  },
];

function escapeHtml(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/\'/g, "&#39;");
}
function renderInlineMarkdown(value: string): string {
  let html = escapeHtml(value);
  html = html.replace(/`([^`]+)`/g, "<code>$1</code>");
  html = html.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
  html = html.replace(/~~(.+?)~~/g, "<del>$1</del>");
  html = html.replace(/(^|[^*])\*([^*]+)\*/g, "$1<em>$2</em>");
  html = html.replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>');
  return html;
}
function renderMarkdownPreview(markdown: string): string {
  const lines = markdown.replace(/\r\n/g, "\n").split("\n");
  const out: string[] = []; let inCode = false; let code: string[] = []; let list: "ul" | "ol" | null = null; let quote: string[] = [];
  const closeList = () => { if (list) { out.push(list === "ul" ? "</ul>" : "</ol>"); list = null; } };
  const closeQuote = () => { if (quote.length) { out.push("<blockquote>" + quote.map(x => "<p>" + renderInlineMarkdown(x) + "</p>").join("") + "</blockquote>"); quote = []; } };
  for (const line of lines) {
    if (/^~~~|^```/.test(line)) { closeList(); closeQuote(); if (inCode) { out.push("<pre><code>" + escapeHtml(code.join("\n")) + "</code></pre>"); code = []; inCode = false; } else inCode = true; continue; }
    if (inCode) { code.push(line); continue; }
    const heading = line.match(/^(#{1,6})\s+(.+)$/);
    if (heading) { closeList(); closeQuote(); const n = heading[1].length; out.push("<h" + n + ">" + renderInlineMarkdown(heading[2]) + "</h" + n + ">"); continue; }
    const q = line.match(/^>\s?(.*)$/); if (q) { closeList(); quote.push(q[1]); continue; } closeQuote();
    const task = line.match(/^\s*[-*+]\s+\[([ xX])\]\s+(.*)$/); const bullet = line.match(/^\s*[-*+]\s+(.*)$/); const number = line.match(/^\s*\d+[.)]\s+(.*)$/);
    if (task || bullet || number) { const next = number ? "ol" : "ul"; if (list !== next) { closeList(); list = next; out.push(next === "ul" ? "<ul>" : "<ol>"); } if (task) out.push("<li><input type=\"checkbox\" disabled " + (task[1].toLowerCase() === "x" ? "checked" : "") + "> " + renderInlineMarkdown(task[2]) + "</li>"); else out.push("<li>" + renderInlineMarkdown((bullet || number)![1]) + "</li>"); continue; }
    closeList(); if (!line.trim()) continue; if (/^\s*([-*_]\s*){3,}$/.test(line)) { out.push("<hr>"); continue; } out.push("<p>" + renderInlineMarkdown(line) + "</p>");
  }
  if (inCode) out.push("<pre><code>" + escapeHtml(code.join("\n")) + "</code></pre>"); closeList(); closeQuote();
  return out.join("\n") || '<p class="preview-empty">还没有内容，开始写点什么吧…</p>';
}
export class EditorPane {
  readonly el: HTMLElement;
  private editorWrap: HTMLElement;
  private previewWrap: HTMLElement;
  private previewMode = false;
  private editor: JotterEditor | null = null;
  private options: EditorPaneOptions;

  constructor(options: EditorPaneOptions) {
    this.options = options;
    this.el = document.createElement("main");
    this.el.className = "editor-pane";

    // Toolbar
    const toolbar = document.createElement("div");
    toolbar.className = "editor-toolbar";

    for (const item of TOOLBAR_ITEMS) {
      if (item === SEPARATOR) {
        const sep = document.createElement("div");
        sep.className = "editor-toolbar-sep";
        toolbar.appendChild(sep);
        continue;
      }
      const btn = document.createElement("button");
      btn.className = "editor-toolbar-btn";
      btn.title = item.shortcut ? `${item.title} (${item.shortcut})` : item.title;
      btn.innerHTML = item.icon;
      btn.addEventListener("mousedown", (e) => {
        e.preventDefault(); // Prevent editor blur
      });
      btn.addEventListener("click", () => {
        item.action(this);
        this.editor?.focus();
      });
      toolbar.appendChild(btn);
    }

    // Edit / preview controls and quick accent palette
    const controls = document.createElement("div");
    controls.className = "editor-view-controls";
    const editBtn = document.createElement("button");
    editBtn.type = "button"; editBtn.className = "editor-mode-btn active"; editBtn.textContent = "编辑";
    const previewBtn = document.createElement("button");
    previewBtn.type = "button"; previewBtn.className = "editor-mode-btn"; previewBtn.textContent = "预览";
    const modeGroup = document.createElement("div"); modeGroup.className = "editor-mode-group"; modeGroup.append(editBtn, previewBtn);
    const palette = document.createElement("div"); palette.className = "editor-quick-palette"; palette.setAttribute("aria-label", "主题颜色");
    const colors: {key: SettingsValues["accentTheme"]; color: string; name: string}[] = [
      {key:"red",color:"#B86A70",name:"红色"},{key:"orange",color:"#C58A58",name:"橙色"},{key:"yellow",color:"#B49A50",name:"黄色"},{key:"green",color:"#6F987D",name:"绿色"},{key:"cyan",color:"#5E9BA0",name:"青色"},{key:"blue",color:"#6D88B5",name:"蓝色"},{key:"purple",color:"#9278AD",name:"紫色"}
    ];
    const updatePalette = () => palette.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b.getAttribute("data-color") === loadSettings().accentTheme)));
    for (const item of colors) {
      const swatch = document.createElement("button"); swatch.type = "button"; swatch.className = "editor-quick-swatch";
      swatch.style.setProperty("--swatch", item.color); swatch.title = item.name; swatch.setAttribute("aria-label", item.name); swatch.dataset.color = item.key;
      swatch.addEventListener("click", () => { const settings = loadSettings(); settings.accentTheme = item.key; saveSettings(settings); applySettings(settings); updatePalette(); });
      palette.appendChild(swatch);
    }
    updatePalette(); controls.append(modeGroup, palette);

    // Editor and rendered reading view
    this.editorWrap = document.createElement("div");
    this.editorWrap.className = "editor-wrap";
    this.previewWrap = document.createElement("article");
    this.previewWrap.className = "editor-preview hidden";
    editBtn.addEventListener("click", () => { this.previewMode = false; this.editorWrap.classList.remove("hidden"); this.previewWrap.classList.add("hidden"); toolbar.classList.remove("hidden"); editBtn.classList.add("active"); previewBtn.classList.remove("active"); this.editor?.focus(); });
    previewBtn.addEventListener("click", () => { this.previewMode = true; this.refreshPreview(); this.editorWrap.classList.add("hidden"); this.previewWrap.classList.remove("hidden"); toolbar.classList.add("hidden"); previewBtn.classList.add("active"); editBtn.classList.remove("active"); });

    this.el.append(toolbar, controls, this.editorWrap, this.previewWrap);

    // Click anywhere in the editor wrap to focus
    this.editorWrap.addEventListener("click", (e) => {
      if (!this.editor) return;
      const target = e.target as HTMLElement;
      if (!target.closest(".cm-content")) {
        this.editor.focus();
      }
    });
  }

  openImagePicker(): void {
    const input = document.createElement("input");
    input.type = "file";
    input.multiple = true;
    input.accept = "image/*";
    input.addEventListener("change", async () => {
      if (!input.files) return;
      for (let i = 0; i < input.files.length; i++) {
        const file = input.files[i];
        if (file.type.startsWith("image/")) {
          const filename = await this.options.onImagePaste(file);
          this.insertAtCursor(`![image](jotter-file://${filename})\n`);
          this.options.onImageUpload?.(filename);
        }
      }
    });
    input.click();
  }

  /** Wrap selection with a symmetric marker (e.g. ** for bold, * for italic) */
  wrapSelection(marker: string): void {
    if (!this.editor) return;
    const view = this.editor.getEditorView();
    const { from, to } = view.state.selection.main;
    const selected = view.state.sliceDoc(from, to);

    if (selected.startsWith(marker) && selected.endsWith(marker) && selected.length >= marker.length * 2) {
      // Unwrap
      const inner = selected.slice(marker.length, -marker.length);
      view.dispatch({
        changes: { from, to, insert: inner },
        selection: { anchor: from, head: from + inner.length },
      });
    } else if (from === to) {
      // No selection — insert markers and place cursor between
      const text = `${marker}${marker}`;
      view.dispatch({
        changes: { from, to, insert: text },
        selection: { anchor: from + marker.length },
      });
    } else {
      // Wrap selection
      const text = `${marker}${selected}${marker}`;
      view.dispatch({
        changes: { from, to, insert: text },
        selection: { anchor: from, head: from + text.length },
      });
    }
  }

  /** Toggle a line prefix (e.g. "# ", "> ", "- [ ] ") */
  toggleLinePrefix(prefix: string): void {
    if (!this.editor) return;
    const view = this.editor.getEditorView();
    const { from } = view.state.selection.main;
    const line = view.state.doc.lineAt(from);
    const cursorOffset = from - line.from; // cursor position within line

    if (line.text.startsWith(prefix)) {
      // Remove prefix — move cursor back by prefix length
      const newCursor = Math.max(line.from, from - prefix.length);
      view.dispatch({
        changes: { from: line.from, to: line.from + prefix.length, insert: "" },
        selection: { anchor: newCursor },
      });
    } else {
      // Add prefix — move cursor forward by prefix length
      view.dispatch({
        changes: { from: line.from, to: line.from, insert: prefix },
        selection: { anchor: from + prefix.length },
      });
    }
  }

  /** Insert a markdown link */
  insertLink(): void {
    if (!this.editor) return;
    const view = this.editor.getEditorView();
    const { from, to } = view.state.selection.main;
    const selected = view.state.sliceDoc(from, to);

    if (selected) {
      // Wrap selection as link text
      const text = `[${selected}](url)`;
      view.dispatch({
        changes: { from, to, insert: text },
        selection: { anchor: from + selected.length + 3, head: from + selected.length + 6 },
      });
    } else {
      const text = "[text](url)";
      view.dispatch({
        changes: { from, to, insert: text },
        selection: { anchor: from + 1, head: from + 5 },
      });
    }
  }

  /** Insert a fenced code block */
  insertCodeBlock(): void {
    if (!this.editor) return;
    const view = this.editor.getEditorView();
    const { from, to } = view.state.selection.main;
    const selected = view.state.sliceDoc(from, to);

    if (selected) {
      const text = `\`\`\`\n${selected}\n\`\`\``;
      view.dispatch({
        changes: { from, to, insert: text },
        selection: { anchor: from + 4, head: from + 4 + selected.length },
      });
    } else {
      const text = "```\n\n```";
      view.dispatch({
        changes: { from, to, insert: text },
        selection: { anchor: from + 4 },
      });
    }
  }

  /** Insert a markdown table */
  insertTable(): void {
    if (!this.editor) return;
    const view = this.editor.getEditorView();
    const { from, to } = view.state.selection.main;
    const table = "| Header | Header | Header |\n| ------ | ------ | ------ |\n| Cell   | Cell   | Cell   |\n| Cell   | Cell   | Cell   |";
    view.dispatch({
      changes: { from, to, insert: table },
      selection: { anchor: from + 2, head: from + 8 },
    });
  }

  loadNote(content: string): void {
    if (this.editor) {
      this.editor.setContent(content);
    } else {
      this.editor = new JotterEditor(this.editorWrap, {
        content,
        onChange: this.options.onChange,
        onImagePaste: this.options.onImagePaste,
        imageStore: this.options.imageStore,
      });
    }
    this.editor.focus();
  }

  getContent(): string {
    return this.editor?.getContent() || "";
  }

  private refreshPreview(): void {
    this.previewWrap.innerHTML = renderMarkdownPreview(this.getContent());
  }

  focus(): void {
    this.editor?.focus();
  }

  updateTags(tags: string[]): void {
    this.editor?.updateTags(tags);
    if (this.previewMode) this.refreshPreview();
  }

  insertAtCursor(text: string): void {
    if (!this.editor) return;
    const view = this.editor.getEditorView();
    const { from, to } = view.state.selection.main;
    const insert = text + "\n";
    view.dispatch({
      changes: { from, to, insert },
      selection: { anchor: from + insert.length },
    });
    this.editor.focus();
  }

  destroy(): void {
    this.editor?.destroy();
    this.editor = null;
  }
}
