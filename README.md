# On-Call Alert Counter

A modern, responsive single-page React application for efficiently counting and analyzing on-call alert updates. Perfect for on-call engineers who need to track alerts during handovers and generate shift summaries.

## Features

✨ **Core Features**
- **Alert Detection**: Automatically identifies and counts alerts from raw text (lines ending with `:`)
- **Priority Extraction**: Automatically detects and categorizes alerts by priority (P1, P2, P3, P4)
- **Real-time Analytics**: Live dashboard with total counts and priority breakdown

📊 **Data Visualization**
- **Pie Chart**: Visual distribution of alerts by priority
- **Bar Chart**: Top recurring alerts with counts
- **Detailed Table**: Searchable and sortable alert list with copy-to-clipboard

🎨 **UI/UX**
- **Dark Mode Support**: Toggle between light and dark themes
- **Responsive Design**: Works seamlessly on desktop, tablet, and mobile
- **Sticky Summary**: Quick stats always visible while scrolling
- **Modern Cards**: Clean, rounded design with subtle shadows

📥 **Export & Download**
- **Copy Summary**: One-click copy of shift summary to clipboard
- **Download as CSV**: Export all alerts for further analysis
- **Download as TXT**: Save formatted summary to file
- **Search & Filter**: Find specific alerts instantly

⚙️ **Advanced**
- **Collapsible Input Panel**: Hide/show raw input textarea
- **Sort Options**: Sort alerts by count or name
- **Multiline Support**: Handles alert descriptions spanning multiple lines
- **Duplicate Handling**: Properly counts recurring alerts

## Getting Started

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn

### Installation

```bash
# Navigate to project directory
cd "Alert updates project"

# Install dependencies
npm install

# Start development server
npm run dev
```

The app will automatically open in your browser at `http://localhost:5173`

### Building for Production

```bash
npm run build
npm run preview
```

## How to Use

### 1. Paste Alert Updates
- Copy your raw on-call alert notes into the "Paste Alert Updates" textarea
- The app automatically detects lines ending with `:` as alert titles
- Sample data is pre-loaded for demo purposes

### 2. View Analytics
- **Top Cards**: See total count and breakdown by priority
- **Priority Pie Chart**: Visual distribution at a glance
- **Top Alerts Chart**: Bar chart showing most frequent alerts
- **Alert Details Table**: Complete list with search and sort

### 3. Export Results
- **Copy Summary**: Click to copy formatted summary to clipboard
- **Download CSV**: Export for spreadsheets or further analysis
- **Download TXT**: Save summary as text file

### 4. Search & Filter
- Use the search box to find specific alerts
- Sort by count (most frequent) or name (alphabetical)

## Alert Format

Alerts are detected from lines ending with `:`. Example formats:

```
LogWorkflow.FailedProcessing_P1:
TaskService.FailedK8sJobs_P3:
DiffCache.Client.IndexFileAge_P2:
```

**Alert Naming Convention**: `ServiceName.AlertType_Priority:`
- Priority must be P1, P2, P3, or P4
- Lines can have descriptions on following lines (ignored)
- Empty lines and other text are ignored

## Project Structure

```
Alert updates project/
├── src/
│   ├── main.jsx              # React entry point
│   ├── App.jsx               # Main application component
│   ├── index.css             # Global styles with Tailwind
│   └── utils/
│       └── alertParser.js    # Alert parsing utilities
├── index.html                # HTML entry point
├── vite.config.js            # Vite configuration
├── tailwind.config.js        # Tailwind CSS configuration
├── postcss.config.js         # PostCSS configuration
└── package.json              # Dependencies
```

## Tech Stack

- **React 18**: UI framework with hooks
- **Vite**: Fast build tool
- **Tailwind CSS**: Utility-first CSS framework
- **Recharts**: React charting library
- **Lucide React**: Modern icon library

## Key Utilities

### Alert Parser (`src/utils/alertParser.js`)

- `parseAlerts(rawText)`: Extract alert lines from text
- `getAlertStats(alerts)`: Get counts and priorities for each alert
- `getPriorityBreakdown(alerts)`: Breakdown by P1/P2/P3/P4
- `generateSummary(alerts)`: Generate formatted shift summary
- `exportAsCSV(alerts)`: Convert to CSV format
- `copyToClipboard(text)`: Copy text to clipboard
- `downloadFile(content, filename)`: Download as file

## Sample Summary Output

```
Total Alerts: 11
P1 Alerts: 3
P2 Alerts: 3
P3 Alerts: 3
P4 Alerts: 1

Top Recurring Alerts:
  LogWorkflow.FailedProcessing_P1 — 3
  DiffCache.Client.IndexFileAge_P2 — 2
  TaskService.FailedK8sJobs_P3 — 2
  AlertMetrics.HighLatency_P2 — 1
  QueueProcessor.BacklogSize_P3 — 1
```

## Tips & Tricks

1. **Bulk Copy**: Click the copy button on the summary to get formatted text for handover notes
2. **CSV Export**: Use for trending analysis across multiple shifts
3. **Search**: Quickly find alerts by service name (e.g., "LogWorkflow")
4. **Dark Mode**: Toggle for comfortable reading at any time of day
5. **Mobile**: Works great on phones for on-the-go tracking

## Future Enhancements

- Time-based analytics (trends over time)
- Alert templates/presets
- Integration with alerting systems
- Custom priority definitions
- Alert pattern detection and anomalies

## License

MIT

## Support

For issues or suggestions, please report at the project repository.

---

**Pro Tip**: Save this app as a bookmark or PWA for quick access during shifts!
