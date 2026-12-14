// ─── Google Sheets that power the hub ─────────────────────────────────────────
// Each sheet must be shared as "Anyone with the link → Viewer".
// Paste the ID from the sheet URL: docs.google.com/spreadsheets/d/<ID>/edit
export const SHEETS = {
  // Daily accesses — one tab per month (e.g. "November'26"), columns: date | acquisitions
  access: '1VvRkc37Hgekf9d--HwOwL-P9bm6Et0m3b3My_FpZzsE',
  // Upcoming titles — Month, Title, Type, Language, Genre, Release date, Synopsis, Creatives Link …
  titles: '1X2INfWDV_iuWKuhiqCph1tplCIDYT5hBKNBz-yeZjoY',
  // Partner hub — tabs: Flyers, Weekly Bulk, Initiatives, Global Updates
  // Upload templates/partner-hub-template.xlsx to Google Sheets and paste its ID here.
  hub: process.env.HUB_SHEET_ID || '',
};

export const CACHE_MINUTES = 1;
export const PORT = Number(process.env.PORT || 5174);
