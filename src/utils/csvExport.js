import { sortExpensesDescending } from './analytics.js';
import { getTodayDateString } from './formatters.js';

function escapeCsvField(value) {
  const str = String(value ?? '');
  const sanitized = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  if (/[",\r\n]/.test(sanitized)) {
    return `"${sanitized.replace(/"/g, '""')}"`;
  }
  return sanitized;
}

export function buildCsvContent(expenses, categories) {
  const categoryMap = new Map(categories.map((cat) => [cat.id, cat.name]));
  const sorted = sortExpensesDescending(expenses);

  const headers = ['Date', 'Category', 'Amount', 'Note'];
  const rows = sorted.map((expense) => [
    escapeCsvField(expense.date),
    escapeCsvField(categoryMap.get(expense.categoryId) || 'Other'),
    escapeCsvField(Number(expense.amount).toFixed(2)),
    escapeCsvField(expense.note || ''),
  ]);

  return [headers.join(','), ...rows.map((row) => row.join(','))].join('\r\n');
}

export function exportExpensesToCsv(expenses, categories) {
  const csvContent = buildCsvContent(expenses, categories);
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `expenses-${getTodayDateString()}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
