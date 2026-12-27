import Image from '@tiptap/extension-image';
import { ReactNodeViewRenderer, NodeViewWrapper } from '@tiptap/react';
import { useRef, useState } from 'react';

function ResizableImageComponent({ node, updateAttributes, selected, editor }) {
  const imgRef = useRef(null);
  const [resizing, setResizing] = useState(false);

  const handleMouseDown = (e) => {
    if (!editor.isEditable) return;
    e.preventDefault();
    e.stopPropagation();

    const startX = e.clientX;
    const startWidth = imgRef.current ? imgRef.current.offsetWidth : 300;
    setResizing(true);

    const onMouseMove = (moveEvent) => {
      const diff = moveEvent.clientX - startX;
      const nextWidth = Math.max(80, Math.min(800, startWidth + diff));
      if (imgRef.current) {
        imgRef.current.style.width = `${nextWidth}px`;
      }
    };

    const onMouseUp = (upEvent) => {
      document.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseup', onMouseUp);
      setResizing(false);
      const diff = upEvent.clientX - startX;
      const finalWidth = Math.max(80, Math.min(800, startWidth + diff));
      updateAttributes({ width: `${finalWidth}px` });
    };

    document.addEventListener('mousemove', onMouseMove);
    document.addEventListener('mouseup', onMouseUp);
  };

  return (
    <NodeViewWrapper className="relative inline-block max-w-full my-2 group">
      <img
        ref={imgRef}
        src={node.attrs.src}
        alt={node.attrs.alt || ''}
        title={node.attrs.title || ''}
        style={{
          width: node.attrs.width || 'auto',
          maxWidth: '100%',
          height: 'auto',
        }}
        className={`rounded-lg block transition-shadow ${
          selected || resizing ? 'ring-2 ring-blue-500' : ''
        }`}
      />
      {editor.isEditable && (
        <div
          onMouseDown={handleMouseDown}
          title="Drag to resize image"
          className="absolute bottom-1.5 right-1.5 w-3.5 h-3.5 bg-blue-600 border-2 border-white rounded-xs cursor-nwse-resize opacity-0 group-hover:opacity-100 transition-opacity shadow-sm"
        />
      )}
    </NodeViewWrapper>
  );
}

export const ResizableImage = Image.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      width: {
        default: null,
        parseHTML: (element) => element.style.width || element.getAttribute('width') || null,
        renderHTML: (attributes) => {
          if (!attributes.width) return {};
          return {
            style: `width: ${attributes.width}; max-width: 100%; height: auto;`,
          };
        },
      },
    };
  },

  addNodeView() {
    return ReactNodeViewRenderer(ResizableImageComponent);
  },
});
