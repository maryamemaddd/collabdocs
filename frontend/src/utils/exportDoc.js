const downloadFile = (filename, content, mimeType) => {
  const blob = new Blob([content], { type: mimeType });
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
