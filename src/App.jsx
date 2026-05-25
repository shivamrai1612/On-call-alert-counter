import React, { useState, useMemo } from 'react';
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import {
  Copy,
  Download,
  FileText,
  ChevronDown,
  ChevronUp,
  Search,
  Moon,
  Sun,
} from 'lucide-react';
import {
  parseAlerts,
  getAlertStats,
  getPriorityBreakdown,
  generateSummary,
  exportAsCSV,
  copyToClipboard,
  downloadFile,
} from './utils/alertParser';

const SAMPLE_DATA = `LogWorkflow.FailedProcessing_P1:
  Process failed at step 3 with timeout error

TaskService.FailedK8sJobs_P3:
  Multiple job retries exceeded

DiffCache.Client.IndexFileAge_P2:
  Index cache invalidation triggered

LogWorkflow.FailedProcessing_P1:
  Another failure in processing pipeline

AlertMetrics.HighLatency_P2:
  Response time exceeded threshold

DiffCache.Client.IndexFileAge_P2:
  Index cache invalidation triggered again

TaskService.MemoryLeak_P4:
  Memory usage normal

LogWorkflow.FailedProcessing_P1:
  Third consecutive failure

QueueProcessor.BacklogSize_P3:
  Processing backlog growing

TaskService.FailedK8sJobs_P3:
  Pod eviction detected`;

export default function App() {
  const [rawText, setRawText] = useState(SAMPLE_DATA);
  const [darkMode, setDarkMode] = useState(false);
  const [expanded, setExpanded] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('count'); // 'count' or 'name'
  const [copiedIndex, setCopiedIndex] = useState(null);

  // Parse alerts
  const alerts = useMemo(() => parseAlerts(rawText), [rawText]);
  const alertStats = useMemo(() => {
    const stats = getAlertStats(alerts);
    return sortBy === 'count'
      ? stats.sort((a, b) => b.count - a.count)
      : stats.sort((a, b) => a.name.localeCompare(b.name));
  }, [alerts, sortBy]);

  const priorityBreakdown = useMemo(
    () => getPriorityBreakdown(alerts),
    [alerts]
  );

  const summary = useMemo(() => generateSummary(alerts), [alerts]);

  // Filter alerts by search term
  const filteredStats = useMemo(() => {
    if (!searchTerm) return alertStats;
    return alertStats.filter(s =>
      s.name.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [alertStats, searchTerm]);

  // Prepare chart data
  const priorityChartData = Object.entries(priorityBreakdown).map(
    ([priority, count]) => ({
      name: priority,
      value: count,
    })
  );

  const topAlertsData = alertStats.slice(0, 8).map(s => ({
    name: s.name.substring(0, 20),
    fullName: s.name,
    count: s.count,
    priority: s.priority,
  }));

  // Color maps
  const priorityColors = {
    P1: '#ef4444',
    P2: '#f97316',
    P3: '#eab308',
    P4: '#22c55e',
    P5: '#0ea5e9',
    UNKNOWN: '#6b7280',
  };

  const handleCopy = async (text, index) => {
    const success = await copyToClipboard(text);
    if (success) {
      setCopiedIndex(index);
      setTimeout(() => setCopiedIndex(null), 2000);
    }
  };

  const handleDownloadCSV = () => {
    const csv = exportAsCSV(alerts);
    downloadFile(csv, 'alerts.csv', 'text/csv');
  };

  const handleDownloadSummary = () => {
    downloadFile(summary, 'alert-summary.txt', 'text/plain');
  };

  return (
    <div className={darkMode ? 'dark' : ''}>
      <div className="min-h-screen bg-white dark:bg-gray-950 transition-colors">
        {/* Header */}
        <header className="sticky top-0 z-50 border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 backdrop-blur-sm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center">
                <span className="text-white font-bold">AC</span>
              </div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                On-Call Alert Counter
              </h1>
            </div>
            <button
              onClick={() => setDarkMode(!darkMode)}
              className="btn btn-secondary btn-small"
            >
              {darkMode ? (
                <Sun className="w-4 h-4" />
              ) : (
                <Moon className="w-4 h-4" />
              )}
            </button>
          </div>
        </header>

        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left Panel - Input */}
            <div className="lg:col-span-2 space-y-6">
              {/* Summary Cards - Sticky */}
              <div className="sticky top-20 z-40 space-y-4">
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                  {/* Total Count Card */}
                  <div className="card">
                    <p className="text-sm text-gray-600 dark:text-gray-400 font-medium">
                      Total
                    </p>
                    <p className="text-3xl font-bold text-blue-600 dark:text-blue-400">
                      {alerts.length}
                    </p>
                  </div>

                  {/* Priority Cards */}
                  {['P1', 'P2', 'P3', 'P4', 'P5'].map(p => (
                    <div key={p} className="card">
                      <p className="text-sm text-gray-600 dark:text-gray-400 font-medium">
                        {p}
                      </p>
                      <p
                        className="text-3xl font-bold"
                        style={{ color: priorityColors[p] }}
                      >
                        {priorityBreakdown[p]}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Input Textarea */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="block text-lg font-semibold text-gray-900 dark:text-white">
                    Paste Alert Updates
                  </label>
                  <button
                    onClick={() => setExpanded(!expanded)}
                    className="btn btn-secondary btn-small"
                  >
                    {expanded ? (
                      <ChevronUp className="w-4 h-4" />
                    ) : (
                      <ChevronDown className="w-4 h-4" />
                    )}
                  </button>
                </div>

                {expanded && (
                  <textarea
                    value={rawText}
                    onChange={e => setRawText(e.target.value)}
                    placeholder="Paste your on-call alert updates here. Lines ending with ':' will be counted as alerts."
                    className="w-full h-64 p-4 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                  />
                )}
              </div>

              {/* Alert Details Table */}
              <div className="card space-y-4">
                <div className="flex items-center justify-between gap-4 flex-wrap">
                  <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                    Alert Details
                  </h2>
                  <div className="flex items-center gap-2 w-full sm:w-auto">
                    <Search className="w-4 h-4 text-gray-400 absolute ml-2" />
                    <input
                      type="text"
                      placeholder="Search alerts..."
                      value={searchTerm}
                      onChange={e => setSearchTerm(e.target.value)}
                      className="w-full sm:w-40 pl-8 pr-3 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                    />
                  </div>
                  <select
                    value={sortBy}
                    onChange={e => setSortBy(e.target.value)}
                    className="px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                  >
                    <option value="count">Sort by Count</option>
                    <option value="name">Sort by Name</option>
                  </select>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-gray-200 dark:border-gray-700">
                        <th className="text-left py-3 px-3 font-semibold text-gray-700 dark:text-gray-300">
                          Alert Name
                        </th>
                        <th className="text-center py-3 px-3 font-semibold text-gray-700 dark:text-gray-300 w-16">
                          Count
                        </th>
                        <th className="text-center py-3 px-3 font-semibold text-gray-700 dark:text-gray-300 w-16">
                          Priority
                        </th>
                        <th className="text-center py-3 px-3 font-semibold text-gray-700 dark:text-gray-300 w-12">
                          Copy
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredStats.length === 0 ? (
                        <tr>
                          <td
                            colSpan="4"
                            className="text-center py-8 text-gray-500 dark:text-gray-400"
                          >
                            No alerts found
                          </td>
                        </tr>
                      ) : (
                        filteredStats.map((stat, idx) => (
                          <tr
                            key={idx}
                            className="border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
                          >
                            <td className="py-3 px-3 text-gray-900 dark:text-gray-200">
                              {stat.name}
                            </td>
                            <td className="text-center py-3 px-3">
                              <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300 font-semibold text-xs">
                                {stat.count}
                              </span>
                            </td>
                            <td className="text-center py-3 px-3">
                              <span
                                className="inline-flex items-center justify-center px-2 py-1 rounded-full font-semibold text-xs text-white"
                                style={{
                                  backgroundColor: priorityColors[stat.priority],
                                }}
                              >
                                {stat.priority}
                              </span>
                            </td>
                            <td className="text-center py-3 px-3">
                              <button
                                onClick={() => handleCopy(stat.name, idx)}
                                className="btn btn-secondary btn-small"
                                title="Copy alert name"
                              >
                                <Copy
                                  className={`w-4 h-4 transition-all ${
                                    copiedIndex === idx
                                      ? 'text-green-500'
                                      : ''
                                  }`}
                                />
                              </button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            {/* Right Panel - Charts & Summary */}
            <div className="space-y-6">
              {/* Priority Pie Chart */}
              <div className="card">
                <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4">
                  Priority Distribution
                </h2>
                <ResponsiveContainer width="100%" height={250}>
                  <PieChart>
                    <Pie
                      data={priorityChartData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, value }) =>
                        value > 0 ? `${name}: ${value}` : null
                      }
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {priorityChartData.map((entry, index) => (
                        <Cell
                          key={`cell-${index}`}
                          fill={priorityColors[entry.name]}
                        />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'rgba(0,0,0,0.8)',
                        border: 'none',
                        borderRadius: '8px',
                        color: '#fff',
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              {/* Top Alerts Bar Chart */}
              {topAlertsData.length > 0 && (
                <div className="card">
                  <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4">
                    Top Recurring Alerts
                  </h2>
                  <ResponsiveContainer width="100%" height={250}>
                    <BarChart data={topAlertsData}>
                      <CartesianGrid
                        strokeDasharray="3 3"
                        stroke="#e5e7eb"
                      />
                      <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                      <YAxis tick={{ fontSize: 12 }} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: 'rgba(0,0,0,0.8)',
                          border: 'none',
                          borderRadius: '8px',
                          color: '#fff',
                        }}
                        content={({ active, payload }) => {
                          if (active && payload && payload[0]) {
                            return (
                              <div className="bg-gray-900 p-2 rounded text-white text-xs">
                                <p className="font-semibold">
                                  {payload[0].payload.fullName}
                                </p>
                                <p>Count: {payload[0].value}</p>
                              </div>
                            );
                          }
                          return null;
                        }}
                      />
                      <Bar dataKey="count" fill="#3b82f6" radius={[8, 8, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}

              {/* Summary Section */}
              <div className="card space-y-4">
                <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                  Shift Summary
                </h2>
                <pre className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg overflow-x-auto text-xs font-mono text-gray-900 dark:text-gray-200 leading-relaxed">
                  {summary}
                </pre>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleCopy(summary, 'summary')}
                    className="btn btn-primary flex-1"
                  >
                    <Copy className="w-4 h-4" />
                    Copy
                  </button>
                  <button
                    onClick={handleDownloadSummary}
                    className="btn btn-secondary"
                  >
                    <FileText className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Export Section */}
              <div className="card space-y-3">
                <h3 className="font-semibold text-gray-900 dark:text-white">
                  Export Options
                </h3>
                <button
                  onClick={handleDownloadCSV}
                  className="btn btn-secondary w-full"
                >
                  <Download className="w-4 h-4" />
                  Download as CSV
                </button>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  {alerts.length} alerts detected
                </p>
              </div>
            </div>
          </div>
        </main>

        {/* Footer */}
        <footer className="border-t border-gray-200 dark:border-gray-800 mt-16 py-6 text-center text-sm text-gray-600 dark:text-gray-400">
          <p>
            On-Call Alert Counter • Efficiently track and summarize shift
            alerts
          </p>
        </footer>
      </div>
    </div>
  );
}
