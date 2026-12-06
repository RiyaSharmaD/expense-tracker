import './Navbar.css';

export function Navbar({ onAddExpense, onExportCsv, hasExpenses }) {
  return (
    <header className="navbar">
      <div className="navbar__inner">
        <div className="navbar__brand">
          <span className="navbar__mark" aria-hidden="true">
            $
          </span>
          <h1 className="navbar__title">Expense Tracker</h1>
        </div>

        <div className="navbar__actions">
          <button
            type="button"
            className="btn btn--secondary"
            onClick={onExportCsv}
            disabled={!hasExpenses}
            title={hasExpenses ? 'Download all expenses as CSV' : 'No expenses to export'}
          >
            Export CSV
          </button>
          <button type="button" className="btn btn--primary" onClick={onAddExpense}>
            + Add Expense
          </button>
        </div>
      </div>
    </header>
  );
}
