import { CATEGORY_COLOR_MAP } from './constants.js';
import { formatMonthLabel, getCurrentMonthKey } from './formatters.js';

export function getPreviousMonthKey(monthKey) {
  const [year, month] = monthKey.split('-').map(Number);
  const prevDate = new Date(year, month - 2, 1);
  const prevYear = prevDate.getFullYear();
  const prevMonth = String(prevDate.getMonth() + 1).padStart(2, '0');
  return `${prevYear}-${prevMonth}`;
}

export function getLastSixMonthKeys(referenceMonthKey = getCurrentMonthKey()) {
  const [year, month] = referenceMonthKey.split('-').map(Number);
  const keys = [];
  for (let offset = 5; offset >= 0; offset -= 1) {
    const d = new Date(year, month - 1 - offset, 1);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    keys.push(`${y}-${m}`);
  }
  return keys;
}

export function sortExpensesDescending(expenses) {
  return [...expenses].sort((a, b) => {
    if (a.date !== b.date) {
      return b.date.localeCompare(a.date);
    }
    return (b.createdAt || 0) - (a.createdAt || 0);
  });
}

export function getMonthlySummary(expenses, monthKey = getCurrentMonthKey()) {
  const previousMonthKey = getPreviousMonthKey(monthKey);
  let currentTotal = 0;
  let previousTotal = 0;
  let currentCount = 0;

  for (const expense of expenses) {
    const expenseMonth = (expense.date || '').slice(0, 7);
    const amount = Number(expense.amount) || 0;
    if (expenseMonth === monthKey) {
      currentTotal += amount;
      currentCount += 1;
    } else if (expenseMonth === previousMonthKey) {
      previousTotal += amount;
    }
  }

  let percentChange = null;
  if (previousTotal > 0) {
    percentChange = ((currentTotal - previousTotal) / previousTotal) * 100;
  } else if (currentTotal === 0) {
    percentChange = 0;
  }

  return {
    monthKey,
    previousMonthKey,
    currentTotal,
    previousTotal,
    currentCount,
    percentChange,
  };
}

export function getCategoryBreakdown(expenses, categories, monthKey) {
  const categoryMap = new Map(categories.map((cat) => [cat.id, cat]));
  const totalsByCategory = new Map();

  for (const expense of expenses) {
    if ((expense.date || '').slice(0, 7) !== monthKey) {
      continue;
    }
    const prev = totalsByCategory.get(expense.categoryId) || 0;
    totalsByCategory.set(expense.categoryId, prev + (Number(expense.amount) || 0));
  }

  const items = [];
  for (const [categoryId, total] of totalsByCategory.entries()) {
    if (total <= 0) {
      continue;
    }
    const category = categoryMap.get(categoryId);
    const colorId = category?.color || 'charcoal';
    const colorInfo = CATEGORY_COLOR_MAP[colorId] || CATEGORY_COLOR_MAP.charcoal;
    items.push({
      categoryId,
      name: category?.name || 'Other',
      color: colorId,
      hex: colorInfo.hex,
      total,
    });
  }

  items.sort((a, b) => b.total - a.total);
  return items;
}

export function getSixMonthTrend(expenses, referenceMonthKey = getCurrentMonthKey()) {
  const monthKeys = getLastSixMonthKeys(referenceMonthKey);
  const totalsByMonth = new Map(monthKeys.map((key) => [key, 0]));

  for (const expense of expenses) {
    const expenseMonth = (expense.date || '').slice(0, 7);
    if (totalsByMonth.has(expenseMonth)) {
      totalsByMonth.set(
        expenseMonth,
        totalsByMonth.get(expenseMonth) + (Number(expense.amount) || 0)
      );
    }
  }

  return monthKeys.map((monthKey) => ({
    monthKey,
    label: formatMonthLabel(monthKey, true),
    total: totalsByMonth.get(monthKey) || 0,
  }));
}

export function getAvailableMonths(expenses, referenceMonthKey = getCurrentMonthKey()) {
  const monthSet = new Set(getLastSixMonthKeys(referenceMonthKey));
  for (const expense of expenses) {
    const monthKey = (expense.date || '').slice(0, 7);
    if (/^\d{4}-\d{2}$/.test(monthKey)) {
      monthSet.add(monthKey);
    }
  }
  return [...monthSet].sort((a, b) => b.localeCompare(a));
}
