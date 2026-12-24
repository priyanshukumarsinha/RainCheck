/** Report styles, kept with the page so the saved file works on its own. */
const STYLES = `
* {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
}
body {
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
    background: linear-gradient(135deg, #0a0a0c 0%, #1a0f06 100%);
    color: #e5e7eb;
    line-height: 1.6;
    padding: 20px;
}
.container {
    max-width: 900px;
    margin: 0 auto;
    background: rgba(15, 18, 20, 0.8);
    border: 1px solid rgba(255, 193, 7, 0.2);
    border-radius: 12px;
    padding: 40px;
    box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5);
    backdrop-filter: blur(10px);
}
.header {
    text-align: center;
    margin-bottom: 40px;
    border-bottom: 2px solid rgba(255, 184, 77, 0.3);
    padding-bottom: 20px;
}
h1 {
    font-size: 2.5em;
    background: linear-gradient(135deg, #fbb60099 0%, #10b98099 100%);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
    margin-bottom: 10px;
}
.report-meta {
    font-size: 0.9em;
    color: #9ca3af;
    margin-top: 10px;
}
.section {
    margin-bottom: 40px;
}
.section h2 {
    font-size: 1.5em;
    color: #fcc34d;
    margin-bottom: 15px;
    padding-bottom: 10px;
    border-bottom: 1px solid rgba(255, 184, 77, 0.2);
}
.section h3 {
    font-size: 1.1em;
    color: #10b981;
    margin-top: 20px;
    margin-bottom: 10px;
}
.grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
    gap: 20px;
    margin: 20px 0;
}
.card {
    background: rgba(255, 255, 255, 0.05);
    border: 1px solid rgba(255, 184, 77, 0.1);
    border-radius: 8px;
    padding: 20px;
    backdrop-filter: blur(10px);
}
.card-label {
    font-size: 0.85em;
    color: #9ca3af;
    margin-bottom: 8px;
    text-transform: uppercase;
    letter-spacing: 0.05em;
}
.card-value {
    font-size: 1.8em;
    font-weight: 600;
    color: #fcc34d;
    word-break: break-word;
}
.card-unit {
    font-size: 0.85em;
    color: #6b7280;
    margin-top: 5px;
}
.status {
    display: inline-block;
    padding: 6px 12px;
    border-radius: 20px;
    font-size: 0.9em;
    font-weight: 500;
    margin-top: 10px;
}
.status.high {
    background: rgba(16, 185, 129, 0.2);
    color: #10b981;
}
.status.medium {
    background: rgba(251, 191, 36, 0.2);
    color: #fcc34d;
}
.status.low {
    background: rgba(239, 68, 68, 0.2);
    color: #ef4444;
}
.chart-placeholder {
    background: rgba(255, 255, 255, 0.03);
    border: 1px dashed rgba(255, 184, 77, 0.2);
    border-radius: 8px;
    padding: 40px;
    text-align: center;
    color: #6b7280;
    margin: 20px 0;
}
.list {
    list-style: none;
    margin: 15px 0;
}
.list li {
    padding: 10px 0;
    padding-left: 25px;
    position: relative;
}
.list li:before {
    content: "→";
    position: absolute;
    left: 0;
    color: #10b981;
    font-weight: bold;
}
.footer {
    text-align: center;
    margin-top: 40px;
    padding-top: 20px;
    border-top: 1px solid rgba(255, 184, 77, 0.2);
    color: #6b7280;
    font-size: 0.85em;
}
table {
    width: 100%;
    border-collapse: collapse;
    margin: 20px 0;
}
th, td {
    padding: 12px;
    text-align: left;
    border-bottom: 1px solid rgba(255, 184, 77, 0.1);
}
th {
    background: rgba(255, 184, 77, 0.1);
    color: #fcc34d;
    font-weight: 600;
}
.highlight {
    background: rgba(16, 185, 129, 0.1);
    padding: 15px;
    border-left: 4px solid #10b981;
    border-radius: 4px;
    margin: 20px 0;
}
@media print {
    body {
        background: white;
        color: black;
    }
    .container {
        box-shadow: none;
        border: none;
        background: white;
    }
    a {
        color: #0066cc;
    }
}
`;

const number = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 1 });
const money = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });

/** Turns anything into text that is safe to place inside HTML. */
export function safeText(value: unknown): string {
  return String(value ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
}

export const amount = (value: unknown, unit = "") =>
  typeof value === "number" && Number.isFinite(value) ? `${number.format(value)}${unit}` : "Not known";
export const rupees = (value: unknown) => (typeof value === "number" && Number.isFinite(value) ? money.format(value) : "Not known");

export const card = (label: string, value: string, unit = "") => `
      <div class="card">
        <div class="card-label">${label}</div>
        <div class="card-value">${value}</div>
        ${unit && value !== "Not known" ? `<div class="card-unit">${unit}</div>` : ""}
      </div>`;

export const section = (title: string, cards: string[]) => `
    <div class="section">
      <h2>${title}</h2>
      <div class="grid">${cards.join("")}</div>
    </div>`;

/** Wraps the sections in one page that works on its own once saved. */
export const page = (title: string, heading: string, meta: string, sections: string) => `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${safeText(title)}</title>
  <style>${STYLES}</style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>${safeText(heading)}</h1>
      <p class="report-meta">${safeText(meta)}</p>
    </div>
${sections}
    <div class="footer">
      <p>RainCheck</p>
      <p>This is a first estimate. Speak to a qualified contractor before you build.</p>
    </div>
  </div>
</body>
</html>`;

export const longDate = (date: Date) => date.toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });

/** Opens the page in a new tab, ready to print or save as a PDF. Downloads it instead when pop-ups are blocked. */
export function openPage(html: string, fileName: string): void {
  const tab = window.open("", "_blank");
  if (tab) {
    tab.document.open();
    tab.document.write(html);
    tab.document.close();
    setTimeout(() => tab.print(), 500);
    return;
  }
  const url = URL.createObjectURL(new Blob([html], { type: "text/html" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
