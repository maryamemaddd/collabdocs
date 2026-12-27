import Image from '@tiptap/extension-image';
import { ReactNodeViewRenderer, NodeViewWrapper } from '@tiptap/react';
import { useRef, useState } from 'react';

function ResizableImageComponent({ node, updateAttributes, selected, editor }) {
  const imgRef = useRef(null);
  const [resizing, setResizing] = useState(false);

  const startResize = (mode) => (e) => {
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
        mode === 'height'
          ? null
          : Math.max(60, Math.min(800, startWidth + (ev.clientX - startX)));
      const nextHeight =
        mode === 'width'
          ? null
          : Math.max(40, Math.min(800, startHeight + (ev.clientY - startY)));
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
    <NodeViewWrapper className="relative inline-block max-w-full my-2 group">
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
          selected || resizing ? 'ring-2 ring-blue-500' : ''
        }`}
      />
      {editor.isEditable && (
        <>
          {/* Width-only handle (Right edge) */}
          <div
            onMouseDown={startResize('width')}
            title="Drag to resize width only"
            className="absolute top-1/2 -translate-y-1/2 right-1 w-2 h-7 bg-blue-600 border border-white rounded-full cursor-ew-resize opacity-0 group-hover:opacity-100 transition-opacity shadow-sm"
          />
          {/* Height-only handle (Bottom edge) */}
          <div
            onMouseDown={startResize('height')}
            title="Drag to resize height only"
            className="absolute bottom-1 left-1/2 -translate-x-1/2 h-2 w-7 bg-blue-600 border border-white rounded-full cursor-ns-resize opacity-0 group-hover:opacity-100 transition-opacity shadow-sm"
          />
          {/* Free corner handle (Width & Height) */}
          <div
            onMouseDown={startResize('both')}
            title="Drag to resize width & height"
            className="absolute bottom-1 right-1 w-3.5 h-3.5 bg-blue-600 border-2 border-white rounded-xs cursor-nwse-resize opacity-0 group-hover:opacity-100 transition-opacity shadow-sm"
          />
        </>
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
