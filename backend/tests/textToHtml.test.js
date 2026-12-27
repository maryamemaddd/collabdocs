const { convertTextToHtml } = require('../src/utils/textToHtml');

describe('convertTextToHtml', () => {
  test('converts plain text lines into paragraphs and escapes HTML', () => {
    const input = 'Hello <script>alert(1)</script>\nSecond line';
    const result = convertTextToHtml(input, '.txt');
    expect(result).toBe('<p>Hello &lt;script&gt;alert(1)&lt;/script&gt;</p><p>Second line</p>');
  });

  test('converts markdown headings, lists, and inline formatting', () => {
    const input = '# Title\n- **Bold** item\n- *Italic* item\n1. First';
    const result = convertTextToHtml(input, '.md');
    expect(result).toContain('<h1>Title</h1>');
    expect(result).toContain('<ul><li><p><strong>Bold</strong> item</p></li>');
    expect(result).toContain('<li><p><em>Italic</em> item</p></li></ul>');
    expect(result).toContain('<ol><li><p>First</p></li></ol>');
  });

  test('returns empty paragraph for blank input', () => {
    expect(convertTextToHtml('   \n  ', '.txt')).toBe('<p></p>');
  });
});
