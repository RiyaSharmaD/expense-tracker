import { sortExpensesDescending } from '../utils/analytics';
import { formatCurrency, formatDate } from '../utils/formatters';
import './ExpenseTable.css';

export function ExpenseTable({
  expenses,
  categories,
  onRequestDelete,
  onAddExpense,
}) {
  const categoryMap = new Map(categories.map((cat) => [cat.id, cat]));
  const sortedExpenses = sortExpensesDescending(expenses);

  return (
    <section className="card" aria-labelledby="expenses-heading">
      <div className="section-header">
        <div className="section-header__title-group">
          <h2 id="expenses-heading" className="section-header__title">
            Expenses
          </h2>
          <span className="section-header__badge">{expenses.length}</span>
        </div>
        {expenses.length > 0 && (
          <span className="section-header__meta">Sorted by newest first</span>
        )}
      </div>

      {sortedExpenses.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state__icon" aria-hidden="true">
            $
          </div>
          <h3 className="empty-state__title">No expenses recorded yet</h3>
          <p className="empty-state__text">
            Start tracking your spending by adding your first expense. Everything stays
            saved right in your browser.
          </p>
          <button type="button" className="btn btn--primary" onClick={onAddExpense}>
            + Add Expense
          </button>
        </div>
      ) : (
        <div className="table-wrapper">
          <table className="expense-table">
            <thead>
              <tr>
                <th scope="col">Date</th>
                <th scope="col">Category</th>
                <th scope="col">Note</th>
                <th scope="col" className="expense-table__amount-col">
                  Amount
                </th>
                <th scope="col" className="expense-table__action-col">
                  Action
                </th>
              </tr>
            </thead>
            <tbody>
              {sortedExpenses.map((expense) => {
                const category = categoryMap.get(expense.categoryId);
                const categoryName = category?.name || 'Other';
                const colorClass = category?.color || 'charcoal';

                return (
                  <tr key={expense.id}>
                    <td className="expense-table__date">{formatDate(expense.date)}</td>
                    <td>
                      <span className={`cat-tag cat-tag--${colorClass}`}>
                        <span
                          className={`cat-dot cat-dot--${colorClass}`}
                          aria-hidden="true"
                        />
                        {categoryName}
                      </span>
                    </td>
                    <td
                      className={`expense-table__note ${
                        expense.note ? '' : 'expense-table__note--empty'
                      }`}
                    >
                      {expense.note || '—'}
                    </td>
                    <td className="expense-table__amount-col">
                      {formatCurrency(expense.amount)}
                    </td>
                    <td className="expense-table__action-col">
                      <button
                        type="button"
                        className="btn btn--danger-ghost btn--sm"
                        onClick={() => onRequestDelete(expense)}
                        aria-label={`Delete ${categoryName} expense of ${formatCurrency(
                          expense.amount
                        )}`}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
