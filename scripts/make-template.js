// Generates templates/partner-hub-template.xlsx — upload to Google Sheets, share "Anyone with the link",
// then paste the sheet ID into server/config.js (SHEETS.hub).
import * as XLSX from 'xlsx';

const wb = XLSX.utils.book_new();
const add = (name, rows, widths) => {
  const ws = XLSX.utils.aoa_to_sheet(rows);
  ws['!cols'] = widths.map((wch) => ({ wch }));
  XLSX.utils.book_append_sheet(wb, ws, name);
};

add('Flyers', [['Title', 'Flyer Image Link', 'WhatsApp Message', 'CTA Link', 'Live From', 'Status']], [24, 50, 60, 36, 14, 12]);

const weeks = [['Week Starting (Monday)', 'Sent? (Yes / No / Pending)', 'Volume', 'Title Promoted', 'Confirmed By', 'Notes']];
for (let d = new Date('2026-11-16T12:00:00'); d <= new Date('2026-12-14T12:00:00'); d.setDate(d.getDate() + 7))
  weeks.push([d.toISOString().slice(0, 10), '', '', '', '', '']);
add('Weekly Bulk', weeks, [22, 24, 12, 28, 16, 40]);

add('Initiatives', [
  ['Initiative', 'Description', 'Owner', 'Status', 'Target Date'],
  ['WhatsApp flyer push before every release', 'A flyer and ready-to-forward WhatsApp copy for each new title, shared 2–3 days before release.', 'hoichoi', 'Proposed', ''],
  ['Title hook in the weekly bulk SMS', "Lead Ooredoo's weekly bulk with the week's biggest release and a one-tap access link.", 'hoichoi × Ooredoo', 'Proposed', ''],
  ['Bangladeshi content spotlight', 'Feature titles like Selfie for the Bangladeshi community in Oman.', 'hoichoi', 'Proposed', ''],
  ['Weekend reminders', 'Thursday evening nudges ahead of the Oman weekend, when viewing peaks.', 'Ooredoo', 'Proposed', ''],
], [40, 70, 18, 14, 14]);


XLSX.writeFile(wb, 'templates/partner-hub-template.xlsx');
console.log('wrote templates/partner-hub-template.xlsx');
