
import { ExtractionResult, Project } from "../types";
import { createZip } from "./zipService";
import jsPDF from "https://esm.sh/jspdf@2.5.1";
import "https://esm.sh/jspdf-autotable@3.5.28";

export type ExportFormat = 
  | 'json' | 'txt' | 'csv' | 'md' | 'html' | 'pdf'
  | 'xml' | 'yaml' | 'tsv' | 'latex' | 'rdf' | 'zip';

export const exportProjectAsZip = async (project: Project) => {
  const baseFileName = `${project.name.replace(/\s+/g, '_')}_batch_${new Date().toISOString().slice(0, 10)}`;
  
  const zipFiles = await Promise.all(project.files.map(async (file) => {
    const fileBase = file.fileName.split('.')[0];
    return [
      { name: `${fileBase}/metadata.json`, content: JSON.stringify(file, null, 2) },
      { name: `${fileBase}/transcript.txt`, content: file.rawText },
      { name: `${fileBase}/summary.md`, content: `# ${file.fileName}\n\n${file.summary}` }
    ];
  }));

  // Flatten the array of arrays
  const flatZipFiles = zipFiles.flat();
  
  // Add a project manifest
  flatZipFiles.push({
    name: 'project_manifest.json',
    content: JSON.stringify({
      name: project.name,
      description: project.description,
      fileCount: project.files.length,
      exportedAt: new Date().toISOString()
    }, null, 2)
  });

  const zipBlob = await createZip(flatZipFiles);
  downloadBlob(zipBlob, `${baseFileName}.zip`);
};

export const exportResult = async (result: ExtractionResult, format: ExportFormat) => {
  const baseFileName = `${result.fileName.split('.')[0]}_export_${new Date().toISOString().slice(0, 10)}`;
  let content = '';
  let mimeType = 'text/plain';

  const swedishDate = new Intl.DateTimeFormat('sv-SE', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  }).format(new Date(result.timestamp));

  if (format === 'zip') {
    const zipFiles = [
      { name: 'data.json', content: JSON.stringify(result, null, 2) },
      { name: 'transcript.txt', content: result.rawText },
      { name: 'summary.md', content: `# ${result.fileName}\n\n${result.summary}` },
      { name: 'structured.csv', content: getCsvContent(result) }
    ];
    const zipBlob = await createZip(zipFiles);
    downloadBlob(zipBlob, `${baseFileName}.zip`);
    return;
  }

  if (format === 'pdf') {
    const doc = new jsPDF() as any;
    const margin = 20;
    let yPos = 20;

    // Title
    doc.setFontSize(22);
    doc.setTextColor(79, 70, 229); // Indigo-600
    doc.text("OmniExtract AI - Analys", margin, yPos);
    yPos += 10;

    // Filename
    doc.setFontSize(14);
    doc.setTextColor(15, 23, 42); // Slate-900
    doc.text(`Fil: ${result.fileName}`, margin, yPos);
    yPos += 7;

    // Date
    doc.setFontSize(10);
    doc.setTextColor(100, 116, 139); // Slate-500
    doc.text(`Datum: ${swedishDate}`, margin, yPos);
    yPos += 15;

    // Summary Box
    doc.setFillColor(248, 250, 252); // Slate-50
    doc.rect(margin, yPos, 170, 20, 'F');
    doc.setFontSize(11);
    doc.setTextColor(51, 65, 85); // Slate-700
    doc.setFont(undefined, 'italic');
    const summaryLines = doc.splitTextToSize(`"${result.summary}"`, 160);
    doc.text(summaryLines, margin + 5, yPos + 10);
    yPos += 30;

    // Structured Data Table
    if (result.structuredData.length > 0) {
      doc.setFont(undefined, 'bold');
      doc.setFontSize(12);
      doc.setTextColor(79, 70, 229);
      doc.text("Strukturerad Data", margin, yPos);
      yPos += 5;

      const tableData = result.structuredData.map(item => [item.category, item.label, item.value]);
      doc.autoTable({
        startY: yPos,
        head: [['Kategori', 'Etikett', 'Värde']],
        body: tableData,
        theme: 'striped',
        headStyles: { fillStyle: [79, 70, 229] },
        margin: { left: margin },
        styles: { fontSize: 9, font: 'helvetica' }
      });
      yPos = (doc as any).lastAutoTable.finalY + 20;
    }

    // Raw Text (OCR)
    if (yPos > 250) {
      doc.addPage();
      yPos = 20;
    }
    doc.setFont(undefined, 'bold');
    doc.setFontSize(12);
    doc.setTextColor(79, 70, 229);
    doc.text("Extraherad Text (OCR)", margin, yPos);
    yPos += 10;

    doc.setFont(undefined, 'normal');
    doc.setFontSize(9);
    doc.setTextColor(30, 41, 59); // Slate-800
    const rawLines = doc.splitTextToSize(result.rawText || "Ingen text extraherad.", 170);
    doc.text(rawLines, margin, yPos);

    doc.save(`${baseFileName}.pdf`);
    return;
  }

  switch (format) {
    case 'json':
      content = JSON.stringify(result, null, 2);
      mimeType = 'application/json';
      break;
    
    case 'csv':
      content = getCsvContent(result);
      mimeType = 'text/csv';
      break;

    case 'tsv':
      const tHeaders = ['Kategori', 'Etikett', 'Värde'];
      const tRows = result.structuredData.map(item => [item.category, item.label, item.value]);
      content = [tHeaders.join('\t'), ...tRows.map(r => r.join('\t'))].join('\n');
      mimeType = 'text/tab-separated-values';
      break;

    case 'md':
      content = `# Analys: ${result.fileName}\n\n`;
      content += `**Datum:** ${swedishDate}\n`;
      content += `**Sammanfattning:** ${result.summary}\n\n`;
      content += `## Strukturerad Data\n\n`;
      content += `| Kategori | Etikett | Värde |\n| --- | --- | --- |\n`;
      result.structuredData.forEach(item => {
        content += `| ${item.category} | ${item.label} | ${item.value} |\n`;
      });
      content += `\n## Fullständig Text (OCR)\n\n${result.rawText}`;
      mimeType = 'text/markdown';
      break;

    case 'html':
      content = `
        <!DOCTYPE html>
        <html lang="sv">
        <head>
          <meta charset="UTF-8">
          <title>${result.fileName}</title>
          <style>
            body { font-family: sans-serif; line-height: 1.6; max-width: 800px; margin: 40px auto; padding: 20px; color: #334155; }
            h1 { color: #4f46e5; border-bottom: 2px solid #e2e8f0; padding-bottom: 10px; }
            .meta { background: #f8fafc; padding: 15px; border-radius: 8px; margin-bottom: 20px; }
            table { width: 100%; border-collapse: collapse; margin: 20px 0; }
            th, td { text-align: left; padding: 12px; border-bottom: 1px solid #e2e8f0; }
            th { background: #f1f5f9; text-transform: uppercase; font-size: 12px; letter-spacing: 0.05em; }
            pre { background: #0f172a; color: #f8fafc; padding: 20px; border-radius: 8px; overflow-x: auto; white-space: pre-wrap; }
          </style>
        </head>
        <body>
          <h1>${result.fileName}</h1>
          <div class="meta">
            <p><strong>Datum:</strong> ${swedishDate}</p>
            <p><strong>Sammanfattning:</strong> ${result.summary}</p>
          </div>
          <h2>Strukturerad Data</h2>
          <table>
            <thead><tr><th>Kategori</th><th>Etikett</th><th>Värde</th></tr></thead>
            <tbody>
              ${result.structuredData.map(item => `<tr><td>${item.category}</td><td>${item.label}</td><td>${item.value}</td></tr>`).join('')}
            </tbody>
          </table>
          <h2>Originaltext</h2>
          <pre>${result.rawText}</pre>
        </body>
        </html>
      `;
      mimeType = 'text/html';
      break;

    case 'xml':
      content = `<?xml version="1.0" encoding="UTF-8"?>\n<extraction>\n`;
      content += `  <metadata>\n    <fileName>${result.fileName}</fileName>\n    <date>${swedishDate}</date>\n    <summary>${result.summary}</summary>\n  </metadata>\n`;
      content += `  <structuredData>\n`;
      result.structuredData.forEach(item => {
        content += `    <item>\n      <category>${item.category}</category>\n      <label>${item.label}</label>\n      <value>${item.value}</value>\n    </item>\n`;
      });
      content += `  </structuredData>\n  <rawText>${result.rawText}</rawText>\n</extraction>`;
      mimeType = 'application/xml';
      break;

    case 'yaml':
      content = `fileName: ${result.fileName}\ndate: ${swedishDate}\nsummary: ${result.summary}\nstructuredData:\n`;
      result.structuredData.forEach(item => {
        content += `  - category: ${item.category}\n    label: ${item.label}\n    value: "${item.value.replace(/"/g, '\\"')}"\n`;
      });
      content += `rawText: |\n  ${result.rawText.replace(/\n/g, '\n  ')}`;
      mimeType = 'text/yaml';
      break;

    case 'latex':
      content = `\\documentclass{article}\n\\usepackage[utf8]{inputenc}\n\\usepackage[swedish]{babel}\n\\usepackage{booktabs}\n\\title{Analys: ${result.fileName.replace(/_/g, '\\_')}}\n\\author{OmniExtract AI}\n\\date{${swedishDate}}\n\\begin{document}\n\\maketitle\n\n\\section*{Sammanfattning}\n${result.summary}\n\n\\section*{Strukturerad Data}\n\\begin{tabular}{lll}\n\\toprule\nKategori & Etikett & Värde \\\\\n\\midrule\n`;
      result.structuredData.forEach(item => {
        content += `${item.category} & ${item.label} & ${item.value} \\\\\n`;
      });
      content += `\\bottomrule\n\\end{tabular}\n\n\\section*{Originaltext}\n\\begin{verbatim}\n${result.rawText}\n\\end{verbatim}\n\\end{document}`;
      mimeType = 'application/x-latex';
      break;

    case 'rdf':
      content = `<rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#" xmlns:dc="http://purl.org/dc/elements/1.1/">\n`;
      content += `  <rdf:Description rdf:about="${result.id}">\n`;
      content += `    <dc:title>${result.fileName}</dc:title>\n`;
      content += `    <dc:date>${swedishDate}</dc:date>\n`;
      content += `    <dc:description>${result.summary}</dc:description>\n`;
      content += `  </rdf:Description>\n</rdf:RDF>`;
      mimeType = 'application/rdf+xml';
      break;

    case 'txt':
    default:
      content = `DOKUMENT: ${result.fileName}\nDATUM: ${swedishDate}\nSAMMANFATTNING: ${result.summary}\n\nSTRUKTURERAD DATA:\n`;
      result.structuredData.forEach(item => {
        content += `[${item.category}] ${item.label}: ${item.value}\n`;
      });
      content += `\n\nORIGINALTEXT:\n${result.rawText}`;
      mimeType = 'text/plain';
      break;
  }

  const blob = new Blob([content], { type: mimeType });
  downloadBlob(blob, `${baseFileName}.${format === 'latex' ? 'tex' : format}`);
};

function getCsvContent(result: ExtractionResult): string {
  const headers = ['Kategori', 'Etikett', 'Värde'];
  const rows = result.structuredData.map(item => [item.category, item.label, `"${item.value.replace(/"/g, '""')}"`]);
  return [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
