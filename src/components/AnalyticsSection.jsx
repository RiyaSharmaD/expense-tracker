import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArcElement,
  BarController,
  BarElement,
  CategoryScale,
  Chart,
  DoughnutController,
  LinearScale,
  Tooltip,
} from 'chart.js';
import {
  getAvailableMonths,
  getCategoryBreakdown,
  getMonthlySummary,
  getSixMonthTrend,
} from '../utils/analytics';
import {
  formatCurrency,
  formatMonthLabel,
  getCurrentMonthKey,
} from '../utils/formatters';
import './AnalyticsSection.css';

Chart.register(
  ArcElement,
  BarController,
  BarElement,
  CategoryScale,
  LinearScale,
  DoughnutController,
  Tooltip
);

function CategoryBreakdownChart({ breakdown }) {
  const canvasRef = useRef(null);
  const chartInstanceRef = useRef(null);

  useEffect(() => {
    if (!canvasRef.current || breakdown.length === 0) {
      if (chartInstanceRef.current) {
        chartInstanceRef.current.destroy();
        chartInstanceRef.current = null;
      }
      return undefined;
    }

    if (chartInstanceRef.current) {
      chartInstanceRef.current.destroy();
    }

    chartInstanceRef.current = new Chart(canvasRef.current, {
      type: 'doughnut',
      data: {
        labels: breakdown.map((item) => item.name),
        datasets: [
          {
            data: breakdown.map((item) => item.total),
            backgroundColor: breakdown.map((item) => item.hex),
            borderColor: '#FFFFFF',
            borderWidth: 2,
            hoverOffset: 4,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: false,
        cutout: '62%',
        plugins: {
          legend: {
            display: false,
          },
          tooltip: {
            callbacks: {
              label(context) {
                const value = Number(context.raw) || 0;
                const total = breakdown.reduce((sum, item) => sum + item.total, 0);
                const pct = total > 0 ? ((value / total) * 100).toFixed(1) : '0.0';
                return ` ${context.label}: ${formatCurrency(value)} (${pct}%)`;
              },
            },
          },
        },
      },
    });

    return () => {
      if (chartInstanceRef.current) {
        chartInstanceRef.current.destroy();
        chartInstanceRef.current = null;
      }
    };
  }, [breakdown]);

  return (
    <div className="chart-container chart-container--donut">
      <canvas ref={canvasRef} aria-label="Category breakdown donut chart" />
    </div>
  );
}

function MonthlyTrendChart({ trend }) {
  const canvasRef = useRef(null);
  const chartInstanceRef = useRef(null);

  useEffect(() => {
    if (!canvasRef.current) {
      return undefined;
    }

    if (chartInstanceRef.current) {
      chartInstanceRef.current.destroy();
    }

    chartInstanceRef.current = new Chart(canvasRef.current, {
      type: 'bar',
      data: {
        labels: trend.map((item) => item.label),
        datasets: [
          {
            label: 'Total Spending',
            data: trend.map((item) => item.total),
            backgroundColor: '#2F6F4E',
            hoverBackgroundColor: '#24573D',
            borderRadius: 5,
            maxBarThickness: 36,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: false,
        plugins: {
          legend: {
            display: false,
          },
          tooltip: {
            callbacks: {
              label(context) {
                return ` ${formatCurrency(context.raw)}`;
              },
            },
          },
        },
        scales: {
          x: {
            grid: {
              display: false,
            },
            ticks: {
              color: '#555C57',
              font: {
                size: 11,
              },
            },
          },
          y: {
            beginAtZero: true,
            border: {
              display: false,
            },
            grid: {
              color: '#E2DFD7',
            },
            ticks: {
              color: '#78807A',
              font: {
                size: 11,
              },
              callback(value) {
                return `$${value}`;
              },
            },
          },
        },
      },
    });

    return () => {
      if (chartInstanceRef.current) {
        chartInstanceRef.current.destroy();
        chartInstanceRef.current = null;
      }
    };
  }, [trend]);

  return (
    <div className="chart-container">
      <canvas ref={canvasRef} aria-label="Six month spending trend bar chart" />
    </div>
  );
}

export function AnalyticsSection({ expenses, categories }) {
  const currentMonthKey = getCurrentMonthKey();
  const [selectedMonth, setSelectedMonth] = useState(currentMonthKey);

  const availableMonths = useMemo(
    () => getAvailableMonths(expenses, currentMonthKey),
    [expenses, currentMonthKey]
  );

  const activeMonth = availableMonths.includes(selectedMonth)
    ? selectedMonth
    : currentMonthKey;

  const summary = useMemo(
    () => getMonthlySummary(expenses, currentMonthKey),
    [expenses, currentMonthKey]
  );

  const breakdown = useMemo(
    () => getCategoryBreakdown(expenses, categories, activeMonth),
    [expenses, categories, activeMonth]
  );

  const trend = useMemo(
    () => getSixMonthTrend(expenses, currentMonthKey),
    [expenses, currentMonthKey]
  );

  const prevMonthShort = formatMonthLabel(summary.previousMonthKey, true);

  let changeText = `0.0% vs ${prevMonthShort}`;
  let changeModifier = 'neutral';

  if (summary.percentChange === null) {
    changeText = `No spending in ${prevMonthShort}`;
    changeModifier = 'neutral';
  } else if (summary.percentChange > 0) {
    changeText = `+${summary.percentChange.toFixed(1)}% vs ${prevMonthShort}`;
    changeModifier = 'up';
  } else if (summary.percentChange < 0) {
    changeText = `${summary.percentChange.toFixed(1)}% vs ${prevMonthShort}`;
    changeModifier = 'down';
  }

  return (
    <section className="analytics-grid" aria-label="Expense analytics">
      <article className="card analytics-card analytics-card--summary">
        <div className="analytics-card__header">
          <h2 className="analytics-card__title">This Month</h2>
          <span className="analytics-card__subtitle">
            {formatMonthLabel(summary.monthKey)}
          </span>
        </div>

        <div className="summary-body">
          <p className="summary-total">{formatCurrency(summary.currentTotal)}</p>
          <span className={`summary-change summary-change--${changeModifier}`}>
            {changeText}
          </span>
        </div>

        <div className="summary-meta">
          <span>
            {summary.currentCount}{' '}
            {summary.currentCount === 1 ? 'expense' : 'expenses'} recorded
          </span>
          <span>
            Previous month: {formatCurrency(summary.previousTotal)}
          </span>
        </div>
      </article>

      <article className="card analytics-card">
        <div className="analytics-card__header">
          <h2 className="analytics-card__title">By Category</h2>
          <select
            aria-label="Select month for category breakdown"
            className="select month-select"
            value={activeMonth}
            onChange={(event) => setSelectedMonth(event.target.value)}
          >
            {availableMonths.map((monthKey) => (
              <option key={monthKey} value={monthKey}>
                {formatMonthLabel(monthKey)}
              </option>
            ))}
          </select>
        </div>

        {breakdown.length === 0 ? (
          <div className="chart-empty">
            No expenses recorded for {formatMonthLabel(activeMonth)}.
          </div>
        ) : (
          <>
            <CategoryBreakdownChart breakdown={breakdown} />
            <div className="breakdown-legend">
              {breakdown.map((item) => (
                <div key={item.categoryId} className="breakdown-legend__item">
                  <span className="breakdown-legend__label">
                    <span
                      className={`cat-dot cat-dot--${item.color}`}
                      aria-hidden="true"
                    />
                    {item.name}
                  </span>
                  <span className="breakdown-legend__value">
                    {formatCurrency(item.total)}
                  </span>
                </div>
              ))}
            </div>
          </>
        )}
      </article>

      <article className="card analytics-card">
        <div className="analytics-card__header">
          <h2 className="analytics-card__title">6-Month Trend</h2>
          <span className="analytics-card__subtitle">Monthly totals</span>
        </div>

        <MonthlyTrendChart trend={trend} />
      </article>
    </section>
  );
}
