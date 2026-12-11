const fs = require('fs');
const path = require('path');
const { marked } = require('marked');

const docsDir = path.join(__dirname, '..', 'docs');
const sourcePath = path.join(docsDir, 'DOCUMENTATION.md');
const outputPath = path.join(docsDir, 'DOCUMENTATION.html');

const markdown = fs.readFileSync(sourcePath, 'utf8');
const contentHtml = marked.parse(markdown);

const styles = `
  @page { size: A4; margin: 18mm 16mm; }
  * { box-sizing: border-box; }
  body {
    font-family: 'Segoe UI', Arial, sans-serif;
    color: #292929;
    line-height: 1.55;
    font-size: 11pt;
    margin: 0;
  }
  .page { max-width: 100%; }
  h1 { font-size: 22pt; border-bottom: 3px solid #9CA48F; padding-bottom: 8px; color: #292929; }
  h2 { font-size: 16pt; color: #6B705C; margin-top: 26px; border-bottom: 1px solid #DCD8D0; padding-bottom: 4px; }
  h3 { font-size: 13pt; color: #838B76; margin-top: 18px; }
  p, li { font-size: 11pt; }
  code {
    font-family: 'Cascadia Code', Consolas, monospace;
    background: #EFEBE4;
    color: #8A4B36;
    padding: 1px 5px;
    border-radius: 4px;
    font-size: 0.92em;
  }
  pre {
    background: #292929;
    color: #F8F7F4;
    padding: 12px 14px;
    border-radius: 8px;
    overflow-x: auto;
    font-size: 9.5pt;
    line-height: 1.45;
    page-break-inside: avoid;
  }
  pre code { background: transparent; color: inherit; padding: 0; }
  table {
    border-collapse: collapse;
    width: 100%;
    margin: 12px 0;
    font-size: 10pt;
    page-break-inside: avoid;
  }
  th, td { border: 1px solid #DCD8D0; padding: 6px 9px; text-align: left; vertical-align: top; }
  th { background: #E8E1D8; color: #292929; }
  tr:nth-child(even) td { background: #F8F7F4; }
  img { max-width: 100%; height: auto; display: block; margin: 14px auto; }
  blockquote { border-left: 4px solid #9CA48F; margin: 12px 0; padding: 4px 14px; color: #79736C; background: #F8F7F4; }
  hr { border: none; border-top: 1px solid #DCD8D0; margin: 22px 0; }
  a { color: #6B705C; }
`;

const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Task Management System - Project Documentation</title>
  <style>${styles}</style>
</head>
<body>
  <div class="page">
    ${contentHtml}
  </div>
</body>
</html>`;

fs.writeFileSync(outputPath, html, 'utf8');
console.log(`Generated ${outputPath}`);
console.log('To create the PDF, open DOCUMENTATION.html in a browser and use Print > Save as PDF.');
