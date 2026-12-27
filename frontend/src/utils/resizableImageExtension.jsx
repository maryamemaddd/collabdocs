import Image from '@tiptap/extension-image';
import { ReactNodeViewRenderer, NodeViewWrapper } from '@tiptap/react';
import { useRef, useState } from 'react';
import { AlignLeft, AlignCenter, AlignRight, Trash2 } from 'lucide-react';

const HANDLES = [
  { id: 'nw', xDir: -1, yDir: -1, corner: true, cls: '-top-1 -left-1 cursor-nwse-resize' },
  { id: 'n', xDir: 0, yDir: -1, corner: false, cls: '-top-1 left-1/2 -translate-x-1/2 cursor-ns-resize' },
  { id: 'ne', xDir: 1, yDir: -1, corner: true, cls: '-top-1 -right-1 cursor-nesw-resize' },
  { id: 'w', xDir: -1, yDir: 0, corner: false, cls: 'top-1/2 -translate-y-1/2 -left-1 cursor-ew-resize' },
  { id: 'e', xDir: 1, yDir: 0, corner: false, cls: 'top-1/2 -translate-y-1/2 -right-1 cursor-ew-resize' },
  { id: 'sw', xDir: -1, yDir: 1, corner: true, cls: '-bottom-1 -left-1 cursor-nesw-resize' },
  { id: 's', xDir: 0, yDir: 1, corner: false, cls: '-bottom-1 left-1/2 -translate-x-1/2 cursor-ns-resize' },
  { id: 'se', xDir: 1, yDir: 1, corner: true, cls: '-bottom-1 -right-1 cursor-nwse-resize' },
];

function ResizableImageComponent({ node, updateAttributes, deleteNode, selected, editor }) {
  const imgRef = useRef(null);
  const [resizing, setResizing] = useState(false);
  const align = node.attrs.align || 'left';

  const startResize = (xDir, yDir, corner) => (e) => {
    if (!editor.isEditable) return;
    e.preventDefault();
    e.stopPropagation();

    const startX = e.clientX;
    const startY = e.clientY;
    const startWidth = imgRef.current ? imgRef.current.offsetWidth : 300;
    const startHeight = imgRef.current ? imgRef.current.offsetHeight : 200;
    const aspectRatio = startHeight > 0 ? startWidth / startHeight : 1;
    setResizing(true);

    const calcSize = (ev) => {
      let nextWidth =
        xDir === 0
          ? null
          : Math.max(60, Math.min(720, startWidth + (ev.clientX - startX) * xDir));
      let nextHeight =
        yDir === 0
          ? null
          : Math.max(40, Math.min(800, startHeight + (ev.clientY - startY) * yDir));

      // Corners preserve aspect ratio
      if (corner && nextWidth !== null) {
        nextHeight = Math.round(nextWidth / aspectRatio);
      }
      return { nextWidth, nextHeight };
    };

    const onMouseMove = (moveEvent) => {
      const { nextWidth, nextHeight } = calcSize(moveEvent);
      if (imgRef.current) {
        if (nextWidth !== null) imgRef.current.style.width = `${nextWidth}px`;
        if (nextHeight !== null) imgRef.current.style.height = `${nextHeight}px`;
      }
    };

    const onMouseUp = (upEvent) => {
      document.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseup', onMouseUp);
      setResizing(false);
      const { nextWidth, nextHeight } = calcSize(upEvent);
      const attrs = {};
      if (nextWidth !== null) attrs.width = `${nextWidth}px`;
      if (nextHeight !== null) attrs.height = `${nextHeight}px`;
      updateAttributes(attrs);
    };

    document.addEventListener('mousemove', onMouseMove);
    document.addEventListener('mouseup', onMouseUp);
  };

  const wrapperAlignClass =
    align === 'center' ? 'mx-auto' : align === 'right' ? 'ml-auto' : 'mr-auto';

  const startMove = (e) => {
    if (!editor.isEditable) return;
    e.preventDefault();
    e.stopPropagation();

    const startX = e.clientX;
    const startY = e.clientY;
    const startLeft = parseInt(node.attrs.offsetX || '0', 10) || 0;
    const startTop = parseInt(node.attrs.offsetY || '0', 10) || 0;
    const editorEl = imgRef.current?.closest('.ProseMirror');
    const maxOffsetX = Math.max(
      0,
      (editorEl?.clientWidth || 640) - (imgRef.current?.offsetWidth || 200)
    );

    const clampMove = (ev) => ({
      nextLeft: Math.max(0, Math.min(maxOffsetX, startLeft + (ev.clientX - startX))),
      nextTop: Math.max(0, Math.min(300, startTop + (ev.clientY - startY))),
    });

    const onMouseMove = (moveEvent) => {
      const { nextLeft, nextTop } = clampMove(moveEvent);
      if (imgRef.current?.parentElement) {
        imgRef.current.parentElement.style.transform = `translate(${nextLeft}px, ${nextTop}px)`;
      }
    };

    const onMouseUp = (upEvent) => {
      document.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseup', onMouseUp);
      const { nextLeft, nextTop } = clampMove(upEvent);
      updateAttributes({ offsetX: nextLeft, offsetY: nextTop });
    };

    document.addEventListener('mousemove', onMouseMove);
    document.addEventListener('mouseup', onMouseUp);
  };

  return (
    <NodeViewWrapper
      style={{
        transform: `translate(${node.attrs.offsetX || 0}px, ${node.attrs.offsetY || 0}px)`,
      }}
      className={`relative block w-fit max-w-full my-2 group ${wrapperAlignClass} ${
        selected || resizing ? 'outline-1 outline-dashed outline-slate-400' : ''
      }`}
    >
      {selected && editor.isEditable && (
        <div className="absolute -top-9 left-1/2 -translate-x-1/2 z-20 flex items-center gap-0.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg shadow-lg px-1.5 py-1">
          <button
            type="button"
            onClick={() => updateAttributes({ align: 'left' })}
            title="Align Left"
            className={`p-1 rounded ${align === 'left' ? 'bg-blue-100 text-blue-600' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'}`}
          >
            <AlignLeft className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => updateAttributes({ align: 'center' })}
            title="Align Center"
            className={`p-1 rounded ${align === 'center' ? 'bg-blue-100 text-blue-600' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'}`}
          >
            <AlignCenter className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => updateAttributes({ align: 'right' })}
            title="Align Right"
            className={`p-1 rounded ${align === 'right' ? 'bg-blue-100 text-blue-600' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'}`}
          >
            <AlignRight className="w-3.5 h-3.5" />
          </button>
          <div className="w-px h-3.5 bg-slate-200 dark:bg-slate-700 mx-0.5" />
          <button
            type="button"
            onClick={deleteNode}
            title="Delete Image"
            className="p-1 rounded text-red-500 hover:bg-red-50 dark:hover:bg-red-500/15"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      <img
        ref={imgRef}
        src={node.attrs.src}
        alt={node.attrs.alt || ''}
        title={node.attrs.title || ''}
        onMouseDown={startMove}
        style={{
          width: node.attrs.width || 'auto',
          height: node.attrs.height || 'auto',
          maxWidth: '100%',
        }}
        className={`rounded-lg block transition-shadow ${
          editor.isEditable ? 'cursor-grab active:cursor-grabbing' : ''
        } ${selected || resizing ? 'ring-2 ring-blue-500' : ''}`}
      />
      {editor.isEditable && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            deleteNode();
          }}
          title="Delete Image"
          className="absolute top-2 right-2 z-20 p-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white shadow-md opacity-0 group-hover:opacity-100 transition-opacity"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      )}
      {editor.isEditable &&
        HANDLES.map((h) => (
          <div
            key={h.id}
            onMouseDown={startResize(h.xDir, h.yDir, h.corner)}
            title="Drag to resize"
            className={`absolute z-10 w-2.5 h-2.5 bg-slate-600 dark:bg-blue-500 border border-white rounded-[1px] opacity-0 group-hover:opacity-100 transition-opacity shadow-xs ${h.cls}`}
          />
        ))}
    </NodeViewWrapper>
  );
}

export const ResizableImage = Image.extend({
  draggable: true,

  addAttributes() {
    return {
      ...this.parent?.(),
      width: {
        default: null,
        parseHTML: (element) => element.style.width || element.getAttribute('width') || null,
        renderHTML: () => ({}),
      },
      height: {
        default: null,
        parseHTML: (element) => element.style.height || element.getAttribute('height') || null,
        renderHTML: () => ({}),
      },
      offsetX: {
        default: 0,
        parseHTML: (element) => parseInt(element.getAttribute('data-offset-x') || '0', 10) || 0,
        renderHTML: () => ({}),
      },
      offsetY: {
        default: 0,
        parseHTML: (element) => parseInt(element.getAttribute('data-offset-y') || '0', 10) || 0,
        renderHTML: () => ({}),
      },
      align: {
        default: 'left',
        parseHTML: (element) => element.getAttribute('data-align') || 'left',
        renderHTML: (attributes) => {
          const styles = ['max-width: 100%', 'display: block'];
          if (attributes.width) styles.push(`width: ${attributes.width}`);
          if (attributes.height) styles.push(`height: ${attributes.height}`);
          else styles.push('height: auto');
          if (attributes.align === 'center') styles.push('margin-left: auto; margin-right: auto');
          else if (attributes.align === 'right') styles.push('margin-left: auto; margin-right: 0');
          if (attributes.offsetX || attributes.offsetY) {
            styles.push(`transform: translate(${attributes.offsetX || 0}px, ${attributes.offsetY || 0}px)`);
          }
          return {
            'data-align': attributes.align || 'left',
            'data-offset-x': String(attributes.offsetX || 0),
            'data-offset-y': String(attributes.offsetY || 0),
            style: styles.join('; '),
          };
        },
      },
    };
  },

  addNodeView() {
    return ReactNodeViewRenderer(ResizableImageComponent);
  },
});
