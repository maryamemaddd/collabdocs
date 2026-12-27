import Image from '@tiptap/extension-image';
import { ReactNodeViewRenderer, NodeViewWrapper } from '@tiptap/react';
import { useRef, useState } from 'react';

const HANDLES = [
  { id: 'nw', xDir: -1, yDir: -1, cls: '-top-1 -left-1 cursor-nwse-resize' },
  { id: 'n', xDir: 0, yDir: -1, cls: '-top-1 left-1/2 -translate-x-1/2 cursor-ns-resize' },
  { id: 'ne', xDir: 1, yDir: -1, cls: '-top-1 -right-1 cursor-nesw-resize' },
  { id: 'w', xDir: -1, yDir: 0, cls: 'top-1/2 -translate-y-1/2 -left-1 cursor-ew-resize' },
  { id: 'e', xDir: 1, yDir: 0, cls: 'top-1/2 -translate-y-1/2 -right-1 cursor-ew-resize' },
  { id: 'sw', xDir: -1, yDir: 1, cls: '-bottom-1 -left-1 cursor-nesw-resize' },
  { id: 's', xDir: 0, yDir: 1, cls: '-bottom-1 left-1/2 -translate-x-1/2 cursor-ns-resize' },
  { id: 'se', xDir: 1, yDir: 1, cls: '-bottom-1 -right-1 cursor-nwse-resize' },
];

function ResizableImageComponent({ node, updateAttributes, selected, editor }) {
  const imgRef = useRef(null);
  const [resizing, setResizing] = useState(false);

  const startResize = (xDir, yDir) => (e) => {
    if (!editor.isEditable) return;
    e.preventDefault();
    e.stopPropagation();

    const startX = e.clientX;
    const startY = e.clientY;
    const startWidth = imgRef.current ? imgRef.current.offsetWidth : 300;
    const startHeight = imgRef.current ? imgRef.current.offsetHeight : 200;
    setResizing(true);

    const calcSize = (ev) => {
      const nextWidth =
        xDir === 0
          ? null
          : Math.max(60, Math.min(800, startWidth + (ev.clientX - startX) * xDir));
      const nextHeight =
        yDir === 0
          ? null
          : Math.max(40, Math.min(800, startHeight + (ev.clientY - startY) * yDir));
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

  return (
    <NodeViewWrapper
      data-drag-handle
      draggable={editor.isEditable}
      className={`relative inline-block max-w-full my-2 group ${
        selected || resizing ? 'outline-1 outline-dashed outline-slate-400' : ''
      }`}
    >
      <img
        ref={imgRef}
        src={node.attrs.src}
        alt={node.attrs.alt || ''}
        title={node.attrs.title || ''}
        style={{
          width: node.attrs.width || 'auto',
          height: node.attrs.height || 'auto',
          maxWidth: '100%',
        }}
        className={`rounded-lg block transition-shadow ${
          editor.isEditable ? 'cursor-grab active:cursor-grabbing' : ''
        } ${selected || resizing ? 'ring-2 ring-blue-500' : ''}`}
      />
      {editor.isEditable &&
        HANDLES.map((h) => (
          <div
            key={h.id}
            onMouseDown={startResize(h.xDir, h.yDir)}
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
        renderHTML: (attributes) => {
          const styles = ['max-width: 100%'];
          if (attributes.width) styles.push(`width: ${attributes.width}`);
          if (attributes.height) styles.push(`height: ${attributes.height}`);
          else styles.push('height: auto');
          return { style: styles.join('; ') };
        },
      },
    };
  },

  addNodeView() {
    return ReactNodeViewRenderer(ResizableImageComponent);
  },
});
