import { marked } from "marked";
import { readFileSync, writeFileSync } from "node:fs";

const md = readFileSync("DATABASE_REPORT.md", "utf8");
const body = marked.parse(md);

const css = `
  @page { size: A4; margin: 20mm 18mm; }
  * { box-sizing: border-box; }
  body {
    font-family: "Segoe UI", Calibri, Arial, sans-serif;
    font-size: 11pt; line-height: 1.55; color: #1a1a1a; margin: 0;
  }
  h1 {
    font-size: 23pt; color: #0f4c81; margin: 0 0 4px;
    border-bottom: 3px solid #0f4c81; padding-bottom: 8px;
  }
  h2 {
    font-size: 15pt; color: #0f4c81; margin: 26px 0 8px;
    border-bottom: 1px solid #cdd9e5; padding-bottom: 4px;
    page-break-after: avoid;
  }
  h3 { font-size: 12.5pt; color: #1d3c5a; margin: 18px 0 6px; page-break-after: avoid; }
  p { margin: 6px 0; }
  strong { color: #0f2c44; }
  a { color: #0f4c81; text-decoration: none; }
  table {
    border-collapse: collapse; width: 100%; margin: 10px 0; font-size: 9.7pt;
    page-break-inside: avoid;
  }
  th, td { border: 1px solid #c4d0dc; padding: 6px 9px; text-align: left; vertical-align: top; }
  th { background: #0f4c81; color: #fff; font-weight: 600; }
  tr:nth-child(even) td { background: #f4f8fb; }
  code {
    font-family: "Cascadia Code", Consolas, monospace; font-size: 9.3pt;
    background: #eef2f6; padding: 1px 5px; border-radius: 3px; color: #b5197a;
  }
  pre {
    background: #1e2733; color: #e6edf3; padding: 12px 14px; border-radius: 6px;
    overflow-x: auto; font-size: 8.8pt; line-height: 1.45; page-break-inside: avoid;
    border-left: 4px solid #0f4c81;
  }
  pre code { background: none; color: #e6edf3; padding: 0; font-size: 8.8pt; }
  blockquote {
    border-left: 4px solid #f0a500; background: #fff8e8; margin: 10px 0;
    padding: 8px 14px; color: #5c4a1a; border-radius: 0 4px 4px 0;
  }
  ul, ol { margin: 6px 0 6px 4px; padding-left: 22px; }
  li { margin: 3px 0; }
  hr { border: none; border-top: 1px solid #d6dee6; margin: 22px 0; }
  h2 { page-break-before: auto; }
`;

const html = `<!doctype html><html><head><meta charset="utf-8">
<title>MaslaSolve Database Report</title><style>${css}</style></head>
<body>${body}</body></html>`;

writeFileSync("DATABASE_REPORT.html", html, "utf8");
console.log("HTML written: DATABASE_REPORT.html");
