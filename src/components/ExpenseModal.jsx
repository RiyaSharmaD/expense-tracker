import { useEffect, useRef, useState } from 'react';
import { MAX_NOTE_LENGTH } from '../utils/constants';
import { getTodayDateString } from '../utils/formatters';
import './ExpenseModal.css';

export function ExpenseModal({ isOpen, categories, onClose, onAddExpense }) {
  const [amount, setAmount] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [date, setDate] = useState(getTodayDateString);
  const [note, setNote] = useState('');
  const [errors, setErrors] = useState({});
  const amountInputRef = useRef(null);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!isOpen) {
      return undefined;
    }
    setAmount('');
    setCategoryId('');
    setDate(getTodayDateString());
    setNote('');
    setErrors({});

    const timer = window.setTimeout(() => {
      amountInputRef.current?.focus();
    }, 0);

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onCloseRef.current();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  if (!isOpen) {
    return null;
  }

  const validate = () => {
    const nextErrors = {};
    const parsedAmount = Number(amount);

    if (!amount.trim() || Number.isNaN(parsedAmount) || parsedAmount <= 0) {
      nextErrors.amount = 'Enter an amount greater than 0.';
    }

    if (!categoryId || !categories.some((cat) => cat.id === categoryId)) {
      nextErrors.categoryId = 'Please select a category.';
    }

    if (!date) {
      nextErrors.date = 'Please select a date.';
    }

    if (note.length > MAX_NOTE_LENGTH) {
      nextErrors.note = `Note cannot exceed ${MAX_NOTE_LENGTH} characters.`;
    }

    return nextErrors;
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    onAddExpense({
      amount: Math.round(Number(amount) * 100) / 100,
      categoryId,
      date,
      note: note.trim(),
    });
    onClose();
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="expense-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="expense-modal-title"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="expense-modal__header">
          <h2 id="expense-modal-title" className="expense-modal__title">
            Add Expense
          </h2>
          <button
            type="button"
            className="expense-modal__close"
            onClick={onClose}
            aria-label="Close modal"
          >
            &times;
          </button>
        </div>

        <form className="expense-modal__form" onSubmit={handleSubmit} noValidate>
          <div className="form-field">
            <label htmlFor="expense-amount" className="form-field__label">
              Amount<span className="form-field__required">*</span>
            </label>
            <input
              ref={amountInputRef}
              id="expense-amount"
              type="number"
              step="0.01"
              min="0.01"
              placeholder="0.00"
              className={`input ${errors.amount ? 'input--error' : ''}`}
              value={amount}
              onChange={(event) => {
                setAmount(event.target.value);
                if (errors.amount) {
                  setErrors((prev) => ({ ...prev, amount: undefined }));
                }
              }}
            />
            {errors.amount && <p className="field-error">{errors.amount}</p>}
          </div>

          <div className="form-field">
            <label htmlFor="expense-category" className="form-field__label">
              Category<span className="form-field__required">*</span>
            </label>
            <select
              id="expense-category"
              className={`select ${errors.categoryId ? 'select--error' : ''}`}
              value={categoryId}
              onChange={(event) => {
                setCategoryId(event.target.value);
                if (errors.categoryId) {
                  setErrors((prev) => ({ ...prev, categoryId: undefined }));
                }
              }}
            >
              <option value="">Select a category</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
            {errors.categoryId && <p className="field-error">{errors.categoryId}</p>}
          </div>

          <div className="form-field">
            <label htmlFor="expense-date" className="form-field__label">
              Date<span className="form-field__required">*</span>
            </label>
            <input
              id="expense-date"
              type="date"
              className={`input ${errors.date ? 'input--error' : ''}`}
              value={date}
              onChange={(event) => {
                setDate(event.target.value);
                if (errors.date) {
                  setErrors((prev) => ({ ...prev, date: undefined }));
                }
              }}
            />
            {errors.date && <p className="field-error">{errors.date}</p>}
          </div>

          <div className="form-field">
            <div className="form-field__label-row">
              <label htmlFor="expense-note" className="form-field__label">
                Note
              </label>
              <span className="form-field__hint">
                {note.length}/{MAX_NOTE_LENGTH}
              </span>
            </div>
            <input
              id="expense-note"
              type="text"
              maxLength={MAX_NOTE_LENGTH}
              placeholder="Optional description (e.g. Groceries)"
              className={`input ${errors.note ? 'input--error' : ''}`}
              value={note}
              onChange={(event) => {
                setNote(event.target.value);
                if (errors.note) {
                  setErrors((prev) => ({ ...prev, note: undefined }));
                }
              }}
            />
            {errors.note && <p className="field-error">{errors.note}</p>}
          </div>

          <div className="expense-modal__actions">
            <button type="button" className="btn btn--secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn--primary">
              Save Expense
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
