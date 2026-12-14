# hoichoi × Ooredoo Oman — Partner Hub

Live partner site for Ooredoo Oman: daily accesses, weekly pulse + bulk status, upcoming titles with asset links,
WhatsApp flyers, engagement initiatives and hoichoi global updates. All content comes from Google Sheets.

## Run
    npm run build && npm start      # → http://localhost:5174
    npm run dev                     # live-reload while editing → http://localhost:5173

## Data sources (server/config.js)
| Sheet | What it feeds |
|---|---|
| Daily accesses (one tab per month, col A date, col B acquisitions) | Hero, KPIs, daily chart, weekly pulse |
| Upcoming titles (Creatives Link cells hyperlinked to Drive) | Content slate |
| Partner Hub (upload `templates/partner-hub-template.xlsx`) — tabs Flyers, Weekly Bulk, Initiatives | Flyers, bulk status, initiatives |

Every sheet must be shared "Anyone with the link → Viewer". Flyer images must be Drive *file* links shared the same way.
Data is cached 5 minutes; the "Synced" pill in the nav forces a refresh.
