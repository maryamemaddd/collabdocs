import { useRef, useState } from 'react';
import {
  Bold,
  Italic,
  Underline,
  Strikethrough,
  Subscript as SubIcon,
  Superscript as SupIcon,
  Heading1,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  RemoveFormatting,
  Table as TableIcon,
  ImagePlus,
  Undo,
  Redo,
  PlusSquare,
  Trash2,
  Rows3,
  Columns3,
} from 'lucide-react';

const FONTS = [
  { label: 'Default', value: '' },
  { label: 'Arial', value: 'Arial, sans-serif' },
  { label: 'Calibri', value: 'Calibri, sans-serif' },
  { label: 'Georgia', value: 'Georgia, serif' },
  { label: 'Times New Roman', value: '"Times New Roman", serif' },
  { label: 'Verdana', value: 'Verdana, sans-serif' },
  { label: 'Courier New', value: '"Courier New", monospace' },
];

const SIZES = ['12px', '14px', '16px', '18px', '20px', '24px', '30px', '36px'];

const ToolbarButton = ({ onClick, active, disabled, title, children }) => (
  <button
    type="button"
    onClick={onClick}
    disabled={disabled}
    title={title}
    className={`p-1.5 rounded-lg text-sm transition-all active:scale-95 ${
      active
        ? 'bg-blue-50 dark:bg-blue-500/20 text-blue-700 dark:text-blue-300 ring-1 ring-blue-200 dark:ring-blue-500/40'
        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100'
    } disabled:opacity-40 disabled:cursor-not-allowed`}
  >
    {children}
  </button>
);

export default function EditorToolbar({ editor, readOnly }) {
  const imageInputRef = useRef(null);
  const [tableMenuOpen, setTableMenuOpen] = useState(false);
  const [tableRows, setTableRows] = useState(3);
  const [tableCols, setTableCols] = useState(3);

  if (!editor || readOnly) return null;

  const currentFont = editor.getAttributes('textStyle').fontFamily || '';
  const currentSize = editor.getAttributes('textStyle').fontSize || '16px';
  const currentColor = editor.getAttributes('textStyle').color || '#0f172a';
  const inTable = editor.isActive('table');

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = '';
    if (!file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        editor.chain().focus().setImage({ src: reader.result }).run();
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="bg-white/95 dark:bg-slate-900/95 backdrop-blur-xs border-b border-slate-200 dark:border-slate-800 sticky top-16 z-20 transition-colors">
      <div className="max-w-5xl mx-auto flex flex-wrap items-center gap-1 px-3 sm:px-4 py-2">
        {/* Font Family */}
        <select
          value={currentFont}
          onChange={(e) => {
            const val = e.target.value;
            if (!val) editor.chain().focus().unsetFontFamily().run();
            else editor.chain().focus().setFontFamily(val).run();
          }}
          title="Font Family"
          className="text-xs px-2 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-blue-500 max-w-[120px]"
        >
          {FONTS.map((f) => (
            <option key={f.label} value={f.value}>
              {f.label}
            </option>
          ))}
        </select>

        {/* Font Size */}
        <select
          value={SIZES.includes(currentSize) ? currentSize : '16px'}
          onChange={(e) => editor.chain().focus().setFontSize(e.target.value).run()}
          title="Font Size"
          className="text-xs px-2 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-blue-500"
        >
          {SIZES.map((s) => (
            <option key={s} value={s}>
              {s.replace('px', '')}
            </option>
          ))}
        </select>

        <div className="w-px h-5 bg-slate-200 dark:bg-slate-700 mx-1" />

        {/* Text & Highlight Color */}
        <label title="Text Color" className="cursor-pointer flex items-center p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800">
          <span className="text-xs font-bold px-1 text-slate-700 dark:text-slate-200">A</span>
          <input
            type="color"
            value={currentColor}
            onChange={(e) => editor.chain().focus().setColor(e.target.value).run()}
            className="w-4 h-4 p-0 border-0 bg-transparent cursor-pointer"
          />
        </label>

        <label title="Highlight Color" className="cursor-pointer flex items-center p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800">
          <span className="text-[11px] font-semibold px-1 bg-yellow-200 text-slate-900 rounded">H</span>
          <input
            type="color"
            defaultValue="#fef08a"
            onChange={(e) => editor.chain().focus().toggleHighlight({ color: e.target.value }).run()}
            className="w-4 h-4 p-0 border-0 bg-transparent cursor-pointer ml-0.5"
          />
        </label>

        <div className="w-px h-5 bg-slate-200 dark:bg-slate-700 mx-1" />

        {/* Basic Formatting */}
        <ToolbarButton
          onClick={() => editor.chain().focus().toggleBold().run()}
          active={editor.isActive('bold')}
          title="Bold"
        >
          <Bold className="w-4 h-4" />
        </ToolbarButton>
        <ToolbarButton
          onClick={() => editor.chain().focus().toggleItalic().run()}
          active={editor.isActive('italic')}
          title="Italic"
        >
          <Italic className="w-4 h-4" />
        </ToolbarButton>
        <ToolbarButton
          onClick={() => editor.chain().focus().toggleUnderline().run()}
          active={editor.isActive('underline')}
          title="Underline"
        >
          <Underline className="w-4 h-4" />
        </ToolbarButton>
        <ToolbarButton
          onClick={() => editor.chain().focus().toggleStrike().run()}
          active={editor.isActive('strike')}
          title="Strikethrough"
        >
          <Strikethrough className="w-4 h-4" />
        </ToolbarButton>
        <ToolbarButton
          onClick={() => editor.chain().focus().toggleSubscript().run()}
          active={editor.isActive('subscript')}
          title="Subscript"
        >
          <SubIcon className="w-4 h-4" />
        </ToolbarButton>
        <ToolbarButton
          onClick={() => editor.chain().focus().toggleSuperscript().run()}
          active={editor.isActive('superscript')}
          title="Superscript"
        >
          <SupIcon className="w-4 h-4" />
        </ToolbarButton>
        <ToolbarButton
          onClick={() => editor.chain().focus().unsetAllMarks().clearNodes().run()}
          title="Clear Formatting"
        >
          <RemoveFormatting className="w-4 h-4" />
        </ToolbarButton>

        <div className="w-px h-5 bg-slate-200 dark:bg-slate-700 mx-1" />

        {/* Headings */}
        <ToolbarButton
          onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
          active={editor.isActive('heading', { level: 1 })}
          title="Heading 1"
        >
          <Heading1 className="w-4 h-4" />
        </ToolbarButton>
        <ToolbarButton
          onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
          active={editor.isActive('heading', { level: 2 })}
          title="Heading 2"
        >
          <Heading2 className="w-4 h-4" />
        </ToolbarButton>
        <ToolbarButton
          onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
          active={editor.isActive('heading', { level: 3 })}
          title="Heading 3"
        >
          <Heading3 className="w-4 h-4" />
        </ToolbarButton>

        <div className="w-px h-5 bg-slate-200 dark:bg-slate-700 mx-1" />

        {/* Alignment */}
        <ToolbarButton
          onClick={() => editor.chain().focus().setTextAlign('left').run()}
          active={editor.isActive({ textAlign: 'left' })}
          title="Align Left"
        >
          <AlignLeft className="w-4 h-4" />
        </ToolbarButton>
        <ToolbarButton
          onClick={() => editor.chain().focus().setTextAlign('center').run()}
          active={editor.isActive({ textAlign: 'center' })}
          title="Align Center"
        >
          <AlignCenter className="w-4 h-4" />
        </ToolbarButton>
        <ToolbarButton
          onClick={() => editor.chain().focus().setTextAlign('right').run()}
          active={editor.isActive({ textAlign: 'right' })}
          title="Align Right"
        >
          <AlignRight className="w-4 h-4" />
        </ToolbarButton>
        <ToolbarButton
          onClick={() => editor.chain().focus().setTextAlign('justify').run()}
          active={editor.isActive({ textAlign: 'justify' })}
          title="Justify"
        >
          <AlignJustify className="w-4 h-4" />
        </ToolbarButton>

        <div className="w-px h-5 bg-slate-200 dark:bg-slate-700 mx-1" />

        {/* Lists */}
        <ToolbarButton
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          active={editor.isActive('bulletList')}
          title="Bullet List"
        >
          <List className="w-4 h-4" />
        </ToolbarButton>
        <ToolbarButton
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          active={editor.isActive('orderedList')}
          title="Numbered List"
        >
          <ListOrdered className="w-4 h-4" />
        </ToolbarButton>

        <div className="w-px h-5 bg-slate-200 dark:bg-slate-700 mx-1" />

        {/* Tables & Images */}
        <div className="relative">
          <ToolbarButton
            onClick={() => setTableMenuOpen((v) => !v)}
            active={tableMenuOpen || inTable}
            title="Insert Table"
          >
            <TableIcon className="w-4 h-4" />
          </ToolbarButton>

          {tableMenuOpen && (
            <div className="absolute left-0 mt-2 w-52 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xl p-3 z-50 space-y-2.5">
              <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                Table Size
              </p>
              <div className="flex items-center gap-2">
                <label className="flex-1 text-[11px] text-slate-500 dark:text-slate-400">
                  Rows
                  <input
                    type="number"
                    min={1}
                    max={15}
                    value={tableRows}
                    onChange={(e) => setTableRows(Math.max(1, Math.min(15, Number(e.target.value) || 1)))}
                    className="mt-1 w-full px-2 py-1 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                  />
                </label>
                <label className="flex-1 text-[11px] text-slate-500 dark:text-slate-400">
                  Cols
                  <input
                    type="number"
                    min={1}
                    max={10}
                    value={tableCols}
                    onChange={(e) => setTableCols(Math.max(1, Math.min(10, Number(e.target.value) || 1)))}
                    className="mt-1 w-full px-2 py-1 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                  />
                </label>
              </div>
              <button
                type="button"
                onClick={() => {
                  editor
                    .chain()
                    .focus()
                    .insertTable({ rows: tableRows, cols: tableCols, withHeaderRow: true })
                    .run();
                  setTableMenuOpen(false);
                }}
                className="w-full py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg transition-colors"
              >
                Insert {tableRows} &times; {tableCols} Table
              </button>
            </div>
          )}
        </div>

        {inTable && (
          <div className="flex items-center gap-0.5 px-1.5 py-0.5 rounded-lg bg-blue-50/70 dark:bg-blue-500/10 border border-blue-200/70 dark:border-blue-500/30">
            <button
              type="button"
              onClick={() => editor.chain().focus().addRowBefore().run()}
              title="Add Row Above"
              className="px-1.5 py-1 text-[11px] font-medium rounded text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-800"
            >
              +Row↑
            </button>
            <button
              type="button"
              onClick={() => editor.chain().focus().addRowAfter().run()}
              title="Add Row Below"
              className="px-1.5 py-1 text-[11px] font-medium rounded text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-800"
            >
              +Row↓
            </button>
            <button
              type="button"
              onClick={() => editor.chain().focus().deleteRow().run()}
              title="Delete Row"
              className="px-1.5 py-1 text-[11px] font-medium rounded text-amber-700 dark:text-amber-300 hover:bg-white dark:hover:bg-slate-800"
            >
              -Row
            </button>
            <div className="w-px h-4 bg-blue-200 dark:bg-blue-500/30 mx-0.5" />
            <button
              type="button"
              onClick={() => editor.chain().focus().addColumnBefore().run()}
              title="Add Column Left"
              className="px-1.5 py-1 text-[11px] font-medium rounded text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-800"
            >
              +Col←
            </button>
            <button
              type="button"
              onClick={() => editor.chain().focus().addColumnAfter().run()}
              title="Add Column Right"
              className="px-1.5 py-1 text-[11px] font-medium rounded text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-800"
            >
              +Col→
            </button>
            <button
              type="button"
              onClick={() => editor.chain().focus().deleteColumn().run()}
              title="Delete Column"
              className="px-1.5 py-1 text-[11px] font-medium rounded text-amber-700 dark:text-amber-300 hover:bg-white dark:hover:bg-slate-800"
            >
              -Col
            </button>
            <div className="w-px h-4 bg-blue-200 dark:bg-blue-500/30 mx-0.5" />
            <button
              type="button"
              onClick={() => editor.chain().focus().mergeCells().run()}
              disabled={!editor.can().mergeCells()}
              title="Merge Selected Cells"
              className="px-1.5 py-1 text-[11px] font-medium rounded text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-800 disabled:opacity-40"
            >
              Merge
            </button>
            <button
              type="button"
              onClick={() => editor.chain().focus().splitCell().run()}
              disabled={!editor.can().splitCell()}
              title="Split Cell"
              className="px-1.5 py-1 text-[11px] font-medium rounded text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-800 disabled:opacity-40"
            >
              Split
            </button>
            <button
              type="button"
              onClick={() => editor.chain().focus().toggleHeaderRow().run()}
              title="Toggle Header Row"
              className="px-1.5 py-1 text-[11px] font-medium rounded text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-800"
            >
              Header
            </button>
            <ToolbarButton
              onClick={() => editor.chain().focus().deleteTable().run()}
              title="Delete Table"
            >
              <Trash2 className="w-3.5 h-3.5 text-red-500" />
            </ToolbarButton>
          </div>
        )}

        <ToolbarButton
          onClick={() => imageInputRef.current?.click()}
          title="Insert Image"
        >
          <ImagePlus className="w-4 h-4" />
        </ToolbarButton>
        <input
          ref={imageInputRef}
          type="file"
          accept="image/*"
          onChange={handleImageUpload}
          className="hidden"
        />

        <div className="w-px h-5 bg-slate-200 dark:bg-slate-700 mx-1" />

        {/* Undo / Redo */}
        <ToolbarButton
          onClick={() => editor.chain().focus().undo().run()}
          disabled={!editor.can().undo()}
          title="Undo"
        >
          <Undo className="w-4 h-4" />
        </ToolbarButton>
        <ToolbarButton
          onClick={() => editor.chain().focus().redo().run()}
          disabled={!editor.can().redo()}
          title="Redo"
        >
          <Redo className="w-4 h-4" />
        </ToolbarButton>
      </div>
    </div>
  );
}
