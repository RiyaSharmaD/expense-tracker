import { useState } from 'react';
import { AnalyticsSection } from './components/AnalyticsSection';
import { CategoryManager } from './components/CategoryManager';
import { ConfirmDialog } from './components/ConfirmDialog';
import { ExpenseModal } from './components/ExpenseModal';
import { ExpenseTable } from './components/ExpenseTable';
import { Navbar } from './components/Navbar';
import { useLocalStorage } from './hooks/useLocalStorage';
import { DEFAULT_CATEGORIES, STORAGE_KEYS } from './utils/constants';
import { exportExpensesToCsv } from './utils/csvExport';
import { formatCurrency } from './utils/formatters';
import './App.css';

function createId(prefix) {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export default function App() {
  const [expenses, setExpenses] = useLocalStorage(STORAGE_KEYS.EXPENSES, []);
  const [categories, setCategories] = useLocalStorage(
    STORAGE_KEYS.CATEGORIES,
    DEFAULT_CATEGORIES
  );

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [expenseToDelete, setExpenseToDelete] = useState(null);

  const handleAddExpense = ({ amount, categoryId, date, note }) => {
    const newExpense = {
      id: createId('exp'),
      amount,
      categoryId,
      date,
      note,
      createdAt: Date.now(),
    };
    setExpenses((prev) => [newExpense, ...prev]);
  };

  const handleConfirmDeleteExpense = () => {
    if (!expenseToDelete) {
      return;
    }
    setExpenses((prev) => prev.filter((item) => item.id !== expenseToDelete.id));
    setExpenseToDelete(null);
  };

  const handleAddCategory = ({ name, color }) => {
    const newCategory = {
      id: createId('cat'),
      name,
      color,
    };
    setCategories((prev) => [...prev, newCategory]);
  };

  const handleUpdateCategory = (categoryId, updates) => {
    setCategories((prev) =>
      prev.map((cat) => (cat.id === categoryId ? { ...cat, ...updates } : cat))
    );
  };

  const handleDeleteCategory = (categoryId, reassignToCategoryId) => {
    if (reassignToCategoryId) {
      setExpenses((prev) =>
        prev.map((expense) =>
          expense.categoryId === categoryId
            ? { ...expense, categoryId: reassignToCategoryId }
            : expense
        )
      );
    }
    setCategories((prev) => prev.filter((cat) => cat.id !== categoryId));
  };

  const handleExportCsv = () => {
    if (expenses.length === 0) {
      return;
    }
    exportExpensesToCsv(expenses, categories);
  };

  return (
    <div className="app-shell">
      <Navbar
        onAddExpense={() => setIsAddModalOpen(true)}
        onExportCsv={handleExportCsv}
        hasExpenses={expenses.length > 0}
      />

      <main className="dashboard">
        <AnalyticsSection expenses={expenses} categories={categories} />

        <ExpenseTable
          expenses={expenses}
          categories={categories}
          onRequestDelete={(expense) => setExpenseToDelete(expense)}
          onAddExpense={() => setIsAddModalOpen(true)}
        />

        <CategoryManager
          categories={categories}
          expenses={expenses}
          onAddCategory={handleAddCategory}
          onUpdateCategory={handleUpdateCategory}
          onDeleteCategory={handleDeleteCategory}
        />
      </main>

      <ExpenseModal
        isOpen={isAddModalOpen}
        categories={categories}
        onClose={() => setIsAddModalOpen(false)}
        onAddExpense={handleAddExpense}
      />

      <ConfirmDialog
        isOpen={Boolean(expenseToDelete)}
        title="Delete Expense"
        message={
          expenseToDelete
            ? `Are you sure you want to delete this ${formatCurrency(
                expenseToDelete.amount
              )} expense?`
            : ''
        }
        confirmLabel="Delete"
        onConfirm={handleConfirmDeleteExpense}
        onCancel={() => setExpenseToDelete(null)}
      />
    </div>
  );
}
