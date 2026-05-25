// Extract priority (P1, P2, P3, P4, P5) from alert name
export const extractPriority = (alertName) => {
  const match = alertName.match(/(P[1-5])/i);
  return match ? match[1].toUpperCase() : 'UNKNOWN';
};

// Parse alert lines from raw text
export const parseAlerts = (rawText) => {
  if (!rawText.trim()) return [];

  const lines = rawText.split('\n');
  const alerts = [];

  for (const line of lines) {
    const trimmed = line.trim();

    // Match lines ending with colon (alert titles)
    if (trimmed && trimmed.endsWith(':')) {
      // Remove trailing colon and clean up
      const alertName = trimmed.slice(0, -1).trim();

      // Skip empty or very short lines
      if (alertName.length > 2) {
        alerts.push(alertName);
      }
    }
  }

  return alerts;
};

// Get unique alerts with counts
export const getAlertStats = (alerts) => {
  const stats = {};

  for (const alert of alerts) {
    stats[alert] = (stats[alert] || 0) + 1;
  }

  return Object.entries(stats).map(([name, count]) => ({
    name,
    count,
    priority: extractPriority(name),
  }));
};

// Get priority breakdown
export const getPriorityBreakdown = (alerts) => {
  const breakdown = { P1: 0, P2: 0, P3: 0, P4: 0, P5: 0, UNKNOWN: 0 };

  for (const alert of alerts) {
    const priority = extractPriority(alert);
    breakdown[priority]++;
  }

  return breakdown;
};

// Generate shift summary
export const generateSummary = (alerts) => {
  const totalCount = alerts.length;
  const priorityBreakdown = getPriorityBreakdown(alerts);
  const alertStats = getAlertStats(alerts);
  const topAlerts = alertStats
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  const lines = [
    `Total Alerts: ${totalCount}`,
    `P1 Alerts: ${priorityBreakdown.P1}`,
    `P2 Alerts: ${priorityBreakdown.P2}`,
    `P3 Alerts: ${priorityBreakdown.P3}`,
    `P4 Alerts: ${priorityBreakdown.P4}`,
    `P5 Alerts: ${priorityBreakdown.P5}`,
    ``,
    `Top Recurring Alerts:`,
    ...topAlerts.map(a => `  ${a.name} — ${a.count}`),
  ];

  return lines.join('\n');
};

// Export as CSV
export const exportAsCSV = (alerts) => {
  const stats = getAlertStats(alerts);
  const rows = [
    ['Alert Name', 'Count', 'Priority'],
    ...stats.map(s => [s.name, s.count, s.priority]),
  ];

  return rows.map(row =>
    row.map(cell => `"${cell}"`).join(',')
  ).join('\n');
};

// Copy to clipboard helper
export const copyToClipboard = async (text) => {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch (err) {
    console.error('Failed to copy:', err);
    return false;
  }
};

// Download file helper
export const downloadFile = (content, filename, type = 'text/plain') => {
  const blob = new Blob([content], { type });
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  window.URL.revokeObjectURL(url);
  document.body.removeChild(a);
};
