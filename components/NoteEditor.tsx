"use client";

import {
  EditorContent,
  useEditor,
  useEditorState,
  type Editor,
  type JSONContent,
} from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";

type ToolbarItem = {
  label: string;
  text: string;
  className?: string;
  run: (editor: Editor) => void;
  isActive?: (editor: Editor) => boolean;
};

const chain = (editor: Editor) => editor.chain().focus();

const TOOLBAR: ToolbarItem[] = [
  {
    label: "Bold",
    text: "B",
    className: "font-bold",
    run: (e) => chain(e).toggleBold().run(),
    isActive: (e) => e.isActive("bold"),
  },
  {
    label: "Italic",
    text: "I",
    className: "italic",
    run: (e) => chain(e).toggleItalic().run(),
    isActive: (e) => e.isActive("italic"),
  },
  {
    label: "Normal text",
    text: "Normal",
    run: (e) => chain(e).setParagraph().run(),
    isActive: (e) => e.isActive("paragraph"),
  },
  ...([1, 2, 3] as const).map((level) => ({
    label: `Heading ${level}`,
    text: `H${level}`,
    run: (e: Editor) => chain(e).toggleHeading({ level }).run(),
    isActive: (e: Editor) => e.isActive("heading", { level }),
  })),
  {
    label: "Bullet list",
    text: "List",
    run: (e) => chain(e).toggleBulletList().run(),
    isActive: (e) => e.isActive("bulletList"),
  },
  {
    label: "Inline code",
    text: "Code",
    className: "font-mono",
    run: (e) => chain(e).toggleCode().run(),
    isActive: (e) => e.isActive("code"),
  },
  {
    label: "Code block",
    text: "Block",
    className: "font-mono",
    run: (e) => chain(e).toggleCodeBlock().run(),
    isActive: (e) => e.isActive("codeBlock"),
  },
  {
    label: "Horizontal rule",
    text: "―",
    run: (e) => chain(e).setHorizontalRule().run(),
  },
];

function Toolbar({ editor }: { editor: Editor }) {
  // The editor doesn't re-render on every transaction, so track active states.
  const active = useEditorState({
    editor,
    selector: ({ editor }) =>
      TOOLBAR.map((item) => item.isActive?.(editor) ?? false),
  });

  return (
    <div
      role="toolbar"
      aria-label="Text formatting"
      className="flex flex-wrap gap-1 border-b border-neutral-300 p-2 dark:border-neutral-700"
    >
      {TOOLBAR.map((item, i) => (
        <button
          key={item.label}
          type="button"
          title={item.label}
          aria-label={item.label}
          aria-pressed={item.isActive ? active[i] : undefined}
          onClick={() => item.run(editor)}
          className={`min-w-9 rounded px-2 py-1 text-sm hover:bg-neutral-200 aria-pressed:bg-foreground aria-pressed:text-background dark:hover:bg-neutral-800 ${item.className ?? ""}`}
        >
          {item.text}
        </button>
      ))}
    </div>
  );
}

export default function NoteEditor({
  initialContent,
  onChange,
}: {
  initialContent: JSONContent;
  onChange: (json: JSONContent) => void;
}) {
  const editor = useEditor({
    extensions: [StarterKit.configure({ heading: { levels: [1, 2, 3] } })],
    content: initialContent,
    immediatelyRender: false,
    onUpdate: ({ editor }) => onChange(editor.getJSON()),
    editorProps: {
      attributes: {
        "aria-label": "Note content",
        class:
          "prose prose-neutral dark:prose-invert max-w-none min-h-60 p-3 focus:outline-none",
      },
    },
  });

  return (
    <div className="rounded border border-neutral-300 focus-within:ring-2 focus-within:ring-neutral-400 dark:border-neutral-700">
      {editor && <Toolbar editor={editor} />}
      <EditorContent editor={editor} />
    </div>
  );
}
