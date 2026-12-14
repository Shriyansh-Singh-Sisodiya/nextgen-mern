export const formatDate = (iso) =>
  iso ? new Date(iso).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '-';
export const formatTime = (iso) =>
  iso ? new Date(iso).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }) : '-';
export const formatDateTime = (iso) => (iso ? `${formatDate(iso)}, ${formatTime(iso)}` : '-');
export const statusClass = (s = '') => s.toLowerCase().replace(/\s+/g, '-');
export const STATUSES = ['New', 'Contacted', 'In Progress', 'Converted', 'Closed'];
export const PRIORITIES = [
  'Reduce owner dependence',
  'Improve cash flow & profitability',
  'Build processes & accountability',
  'Prepare for growth',
  'Plan succession or exit',
  'Discuss another challenge',
];
