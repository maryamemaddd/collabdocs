const escapeHtml = (str) =>
  str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const formatInlineMarkdown = (line) => {
  let text = escapeHtml(line);
  text = text.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
  text = text.replace(/\*(.+?)\*/g, '<em>$1</em>');
  text = text.replace(/__(.+?)__/g, '<u>$1</u>');
  return text;
};

/**
 * Converts plain text or basic Markdown into clean HTML suitable for Tiptap.
 */
const convertTextToHtml = (rawText, ext = '.txt') => {
  if (!rawText || !rawText.trim()) {
    return '<p></p>';
  }

  const lines = rawText.replace(/\r\n/g, '\n').split('\n');

  if (ext !== '.md') {
    return lines
      .map((line) => (line.trim() === '' ? '<p></p>' : `<p>${escapeHtml(line)}</p>`))
      .join('');
  }

  const htmlParts = [];
  let inBulletList = false;
  let inOrderedList = false;

  const closeLists = () => {
    if (inBulletList) {
      htmlParts.push('</ul>');
      inBulletList = false;
    }
    if (inOrderedList) {
      htmlParts.push('</ol>');
      inOrderedList = false;
    }
  };

  for (const line of lines) {
    const trimmed = line.trim();

    if (trimmed === '') {
      closeLists();
      continue;
    }

    const headingMatch = trimmed.match(/^(#{1,3})\s+(.*)$/);
    if (headingMatch) {
      closeLists();
      const level = headingMatch[1].length;
      htmlParts.push(`<h${level}>${formatInlineMarkdown(headingMatch[2])}</h${level}>`);
      continue;
    }

    const bulletMatch = trimmed.match(/^[-*]\s+(.*)$/);
    if (bulletMatch) {
      if (inOrderedList) {
        htmlParts.push('</ol>');
        inOrderedList = false;
      }
      if (!inBulletList) {
        htmlParts.push('<ul>');
        inBulletList = true;
      }
      htmlParts.push(`<li><p>${formatInlineMarkdown(bulletMatch[1])}</p></li>`);
      continue;
    }

    const orderedMatch = trimmed.match(/^\d+\.\s+(.*)$/);
    if (orderedMatch) {
      if (inBulletList) {
        htmlParts.push('</ul>');
        inBulletList = false;
      }
      if (!inOrderedList) {
        htmlParts.push('<ol>');
        inOrderedList = true;
      }
      htmlParts.push(`<li><p>${formatInlineMarkdown(orderedMatch[1])}</p></li>`);
      continue;
    }

    closeLists();
    htmlParts.push(`<p>${formatInlineMarkdown(trimmed)}</p>`);
  }

  closeLists();
  return htmlParts.join('') || '<p></p>';
};

module.exports = { convertTextToHtml };
