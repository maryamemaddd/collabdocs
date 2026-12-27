import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  HeadingLevel,
  AlignmentType,
  Table,
  TableRow,
  TableCell,
  WidthType,
} from 'docx';

const downloadFile = (filename, content, mimeType) => {
  const blob = content instanceof Blob ? content : new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};

const htmlToPlainText = (html) => {
  const div = document.createElement('div');
  div.innerHTML = html || '';
  return (div.innerText || div.textContent || '').trim();
};

const htmlToMarkdown = (html) => {
  let md = html || '';
  md = md.replace(/<h1[^>]*>(.*?)<\/h1>/gi, '# $1\n\n');
  md = md.replace(/<h2[^>]*>(.*?)<\/h2>/gi, '## $1\n\n');
  md = md.replace(/<h3[^>]*>(.*?)<\/h3>/gi, '### $1\n\n');
  md = md.replace(/<strong[^>]*>(.*?)<\/strong>/gi, '**$1**');
  md = md.replace(/<b[^>]*>(.*?)<\/b>/gi, '**$1**');
  md = md.replace(/<em[^>]*>(.*?)<\/em>/gi, '*$1*');
  md = md.replace(/<i[^>]*>(.*?)<\/i>/gi, '*$1*');
  md = md.replace(/<u[^>]*>(.*?)<\/u>/gi, '__$1__');
  md = md.replace(/<s[^>]*>(.*?)<\/s>/gi, '~~$1~~');
  md = md.replace(/<li[^>]*><p[^>]*>(.*?)<\/p><\/li>/gi, '- $1\n');
  md = md.replace(/<li[^>]*>(.*?)<\/li>/gi, '- $1\n');
  md = md.replace(/<\/?(ul|ol)[^>]*>/gi, '\n');
  md = md.replace(/<p[^>]*>(.*?)<\/p>/gi, '$1\n\n');
  md = md.replace(/<br\s*\/?>/gi, '\n');
  md = md.replace(/<[^>]+>/g, '');
  return md.replace(/\n{3,}/g, '\n\n').trim();
};

export const exportAsTxt = (title, html) => {
  const safeName = (title || 'document').replace(/[^a-z0-9-_ ]/gi, '_');
  downloadFile(`${safeName}.txt`, htmlToPlainText(html), 'text/plain;charset=utf-8');
};

export const exportAsMarkdown = (title, html) => {
  const safeName = (title || 'document').replace(/[^a-z0-9-_ ]/gi, '_');
  downloadFile(`${safeName}.md`, htmlToMarkdown(html), 'text/markdown;charset=utf-8');
};

export const exportAsPdf = (title, html) => {
  const printWindow = window.open('', '_blank', 'width=850,height=900');
  if (!printWindow) return;
  printWindow.document.write(`
    <!doctype html>
    <html>
      <head>
        <title>${title || 'Document'}</title>
        <style>
          body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; padding: 48px; color: #0f172a; line-height: 1.7; max-width: 780px; margin: 0 auto; }
          h1 { font-size: 2rem; margin-bottom: 0.75rem; }
          h2 { font-size: 1.5rem; margin-top: 1.25rem; }
          h3 { font-size: 1.25rem; margin-top: 1rem; }
          ul, ol { padding-left: 1.5rem; }
          table { border-collapse: collapse; width: 100%; margin: 1rem 0; }
          td, th { border: 1px solid #cbd5e1; padding: 6px 10px; }
          img { max-width: 100%; height: auto; }
          @media print { body { padding: 0; } }
        </style>
      </head>
      <body>${html || ''}</body>
    </html>
  `);
  printWindow.document.close();
  printWindow.focus();
  setTimeout(() => {
    printWindow.print();
  }, 250);
};

const parseAlignment = (el) => {
  const align = el.style?.textAlign;
  if (align === 'center') return AlignmentType.CENTER;
  if (align === 'right') return AlignmentType.RIGHT;
  if (align === 'justify') return AlignmentType.JUSTIFIED;
  return AlignmentType.LEFT;
};

const collectRuns = (node, inherited = {}) => {
  if (node.nodeType === Node.TEXT_NODE) {
    const text = node.textContent;
    if (!text) return [];
    return [
      new TextRun({
        text,
        bold: inherited.bold,
        italics: inherited.italics,
        underline: inherited.underline ? {} : undefined,
        strike: inherited.strike,
        subScript: inherited.subScript,
        superScript: inherited.superScript,
        color: inherited.color,
        font: inherited.font,
        size: inherited.size,
      }),
    ];
  }

  if (node.nodeType !== Node.ELEMENT_NODE) return [];

  const tag = node.tagName.toLowerCase();
  const next = { ...inherited };

  if (tag === 'strong' || tag === 'b') next.bold = true;
  if (tag === 'em' || tag === 'i') next.italics = true;
  if (tag === 'u') next.underline = true;
  if (tag === 's' || tag === 'del') next.strike = true;
  if (tag === 'sub') next.subScript = true;
  if (tag === 'sup') next.superScript = true;

  if (node.style?.fontFamily) {
    next.font = node.style.fontFamily.replace(/['"]/g, '').split(',')[0].trim();
  }
  if (node.style?.fontSize) {
    const px = parseFloat(node.style.fontSize);
    if (!Number.isNaN(px)) next.size = Math.round(px * 1.5);
  }
  if (node.style?.color && node.style.color.startsWith('#')) {
    next.color = node.style.color.replace('#', '');
  }

  const runs = [];
  node.childNodes.forEach((child) => {
    runs.push(...collectRuns(child, next));
  });
  return runs;
};

export const exportAsDocx = async (title, html) => {
  const container = document.createElement('div');
  container.innerHTML = html || '<p></p>';

  const children = [];

  container.childNodes.forEach((node) => {
    if (node.nodeType !== Node.ELEMENT_NODE) return;
    const tag = node.tagName.toLowerCase();

    if (tag === 'h1' || tag === 'h2' || tag === 'h3') {
      const headingMap = {
        h1: HeadingLevel.HEADING_1,
        h2: HeadingLevel.HEADING_2,
        h3: HeadingLevel.HEADING_3,
      };
      children.push(
        new Paragraph({
          heading: headingMap[tag],
          alignment: parseAlignment(node),
          children: collectRuns(node),
        })
      );
    } else if (tag === 'ul' || tag === 'ol') {
      node.querySelectorAll('li').forEach((li, idx) => {
        children.push(
          new Paragraph({
            bullet: tag === 'ul' ? { level: 0 } : undefined,
            children:
              tag === 'ol'
                ? [new TextRun({ text: `${idx + 1}. ` }), ...collectRuns(li)]
                : collectRuns(li),
          })
        );
      });
    } else if (tag === 'table') {
      const rows = [];
      node.querySelectorAll('tr').forEach((tr) => {
        const cells = [];
        tr.querySelectorAll('th, td').forEach((cell) => {
          cells.push(
            new TableCell({
              children: [new Paragraph({ children: collectRuns(cell) })],
            })
          );
        });
        if (cells.length > 0) rows.push(new TableRow({ children: cells }));
      });
      if (rows.length > 0) {
        children.push(
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            rows,
          })
        );
      }
    } else {
      children.push(
        new Paragraph({
          alignment: parseAlignment(node),
          children: collectRuns(node),
        })
      );
    }
  });

  if (children.length === 0) {
    children.push(new Paragraph({ children: [new TextRun('')] }));
  }

  const doc = new Document({
    sections: [{ children }],
  });

  const blob = await Packer.toBlob(doc);
  const safeName = (title || 'document').replace(/[^a-z0-9-_ ]/gi, '_');
  downloadFile(
    `${safeName}.docx`,
    blob,
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  );
};
