"use client";

import { useRef, useState } from "react";
import { useEditor, EditorContent, type Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import TiptapLink from "@tiptap/extension-link";
import TiptapImage from "@tiptap/extension-image";
import Placeholder from "@tiptap/extension-placeholder";
import Popup from "./Popup";
import { ACCEPTED_IMAGE_TYPES } from "@/lib/editor/media";
import { completeAddress } from "@/lib/editor/rich-text";

// The rich text body editor: what you see is close to the published page.
// It edits HTML; EntryEditor turns that back into Markdown on save.
// Images (pasted, dropped or picked) go through onImage, which asks for
// alt text and holds the file until Save; it returns the address to show,
// or null if cancelled.
export default function RichEditor({
  initialHtml,
  onChange,
  onImage,
}: {
  initialHtml: string;
  onChange: (html: string) => void;
  onImage: (file: File) => Promise<{ src: string; alt: string } | null>;
}) {
  const [linkPrompt, setLinkPrompt] = useState<{ href: string } | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  // Latest onImage for Tiptap's handlers, which are fixed at creation.
  const onImageRef = useRef(onImage);
  onImageRef.current = onImage;

  async function insertImages(editor: Editor, files: File[], at?: number) {
    for (const file of files) {
      const image = await onImageRef.current(file);
      if (!image) continue;
      const chain = editor.chain().focus();
      (at !== undefined ? chain.insertContentAt(at, { type: "image", attrs: image }) : chain.setImage(image)).run();
    }
  }

  const editor = useEditor({
    extensions: [
      StarterKit.configure({ heading: { levels: [2, 3] } }),
      TiptapLink.configure({ openOnClick: false, autolink: true }),
      TiptapImage,
      Placeholder.configure({ placeholder: "Start writing…" }),
    ],
    content: initialHtml,
    immediatelyRender: false,
    editorProps: {
      attributes: { class: "editor-surface prose", "aria-label": "Body", role: "textbox", "aria-multiline": "true" },
      handlePaste: (_view, event) => {
        const files = Array.from(event.clipboardData?.files ?? []).filter((file) => file.type.startsWith("image/"));
        if (!files.length || !editorRef.current) return false;
        insertImages(editorRef.current, files);
        return true;
      },
      handleDrop: (view, event) => {
        const files = Array.from(event.dataTransfer?.files ?? []).filter((file) => file.type.startsWith("image/"));
        if (!files.length || !editorRef.current) return false;
        event.preventDefault();
        const position = view.posAtCoords({ left: event.clientX, top: event.clientY })?.pos;
        insertImages(editorRef.current, files, position);
        return true;
      },
    },
    onUpdate: ({ editor }) => onChange(editor.getHTML()),
  });
  const editorRef = useRef<Editor | null>(null);
  editorRef.current = editor;

  if (!editor) return <div className="editor-surface prose shimmer" aria-hidden="true" />;

  const tool = (label: string, active: boolean, run: () => void, text: string) => (
    <button
      type="button"
      className={`tool${active ? " is-active" : ""}`}
      title={label}
      aria-label={label}
      aria-pressed={active}
      onMouseDown={(event) => event.preventDefault()} // keep the selection
      onClick={run}
    >
      {text}
    </button>
  );

  function saveLink(href: string) {
    const trimmed = href.trim();
    setLinkPrompt(null);
    if (!editor) return;
    if (!trimmed) {
      editor.chain().focus().extendMarkRange("link").unsetLink().run();
      return;
    }
    editor.chain().focus().extendMarkRange("link").setLink({ href: completeAddress(trimmed) }).run();
  }

  return (
    <div className="rich-editor">
      <div className="toolbar" role="toolbar" aria-label="Formatting">
        {tool("Bold (Ctrl+B)", editor.isActive("bold"), () => editor.chain().focus().toggleBold().run(), "B")}
        {tool("Italic (Ctrl+I)", editor.isActive("italic"), () => editor.chain().focus().toggleItalic().run(), "I")}
        <span className="tool-gap" />
        {tool("Heading", editor.isActive("heading", { level: 2 }), () => editor.chain().focus().toggleHeading({ level: 2 }).run(), "H2")}
        {tool("Subheading", editor.isActive("heading", { level: 3 }), () => editor.chain().focus().toggleHeading({ level: 3 }).run(), "H3")}
        <span className="tool-gap" />
        {tool("Bulleted list", editor.isActive("bulletList"), () => editor.chain().focus().toggleBulletList().run(), "•")}
        {tool("Numbered list", editor.isActive("orderedList"), () => editor.chain().focus().toggleOrderedList().run(), "1.")}
        {tool("Quote", editor.isActive("blockquote"), () => editor.chain().focus().toggleBlockquote().run(), "“”")}
        {tool("Code block", editor.isActive("codeBlock"), () => editor.chain().focus().toggleCodeBlock().run(), "</>")}
        <span className="tool-gap" />
        {tool("Link", editor.isActive("link"), () => setLinkPrompt({ href: editor.getAttributes("link").href ?? "" }), "Link")}
        {tool("Add an image", false, () => fileInput.current?.click(), "Image")}
        <input
          ref={fileInput}
          type="file"
          accept={ACCEPTED_IMAGE_TYPES}
          hidden
          onChange={(event) => {
            const files = Array.from(event.target.files ?? []);
            event.target.value = "";
            insertImages(editor, files);
          }}
        />
      </div>

      <EditorContent editor={editor} />

      {linkPrompt && (
        <LinkPopup initial={linkPrompt.href} onSave={saveLink} onCancel={() => setLinkPrompt(null)} />
      )}
    </div>
  );
}

function LinkPopup({ initial, onSave, onCancel }: { initial: string; onSave: (href: string) => void; onCancel: () => void }) {
  const [href, setHref] = useState(initial);
  return (
    <Popup title={initial ? "Edit link" : "Add a link"} confirmLabel="Save link" onConfirm={() => onSave(href)} onCancel={onCancel}>
      <label className="field">
        <span className="field-label">Address</span>
        <input type="text" value={href} onChange={(event) => setHref(event.target.value)} placeholder="https://example.com" />
      </label>
      <p className="field-help">Leave it empty to remove the link.</p>
    </Popup>
  );
}
