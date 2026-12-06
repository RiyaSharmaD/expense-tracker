import { useEffect, useState } from 'react';
import { CATEGORY_COLORS } from '../utils/constants';
import { ConfirmDialog } from './ConfirmDialog';
import './CategoryManager.css';

export function CategoryManager({
  categories,
  expenses,
  onAddCategory,
  onUpdateCategory,
  onDeleteCategory,
}) {
  const [isAdding, setIsAdding] = useState(false);
  const [newName, setNewName] = useState('');
  const [newColor, setNewColor] = useState(CATEGORY_COLORS[0].id);
  const [addError, setAddError] = useState('');

  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState('');
  const [editColor, setEditColor] = useState(CATEGORY_COLORS[0].id);
  const [editError, setEditError] = useState('');

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [reassignTargetId, setReassignTargetId] = useState('');

  const usageCounts = expenses.reduce((acc, expense) => {
    acc[expense.categoryId] = (acc[expense.categoryId] || 0) + 1;
    return acc;
  }, {});

  useEffect(() => {
    if (!deleteTarget) {
      return undefined;
    }
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setDeleteTarget(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [deleteTarget]);

  const isDuplicateName = (name, excludeId = null) => {
    const normalized = name.trim().toLowerCase();
    return categories.some(
      (cat) => cat.id !== excludeId && cat.name.trim().toLowerCase() === normalized
    );
  };

  const handleAddSubmit = (event) => {
    event.preventDefault();
    const trimmed = newName.trim();
    if (!trimmed) {
      setAddError('Category name is required.');
      return;
    }
    if (isDuplicateName(trimmed)) {
      setAddError('A category with this name already exists.');
      return;
    }

    onAddCategory({ name: trimmed, color: newColor });
    setNewName('');
    setNewColor(CATEGORY_COLORS[0].id);
    setAddError('');
    setIsAdding(false);
  };

  const startEditing = (category) => {
    setEditingId(category.id);
    setEditName(category.name);
    setEditColor(category.color);
    setEditError('');
  };

  const handleEditSubmit = (event, categoryId) => {
    event.preventDefault();
    const trimmed = editName.trim();
    if (!trimmed) {
      setEditError('Category name is required.');
      return;
    }
    if (isDuplicateName(trimmed, categoryId)) {
      setEditError('A category with this name already exists.');
      return;
    }

    onUpdateCategory(categoryId, { name: trimmed, color: editColor });
    setEditingId(null);
    setEditError('');
  };

  const handleRequestDelete = (category) => {
    const remaining = categories.filter((cat) => cat.id !== category.id);
    setDeleteTarget(category);
    setReassignTargetId(remaining[0]?.id || '');
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) {
      return;
    }
    const count = usageCounts[deleteTarget.id] || 0;
    if (count > 0 && !reassignTargetId) {
      return;
    }
    onDeleteCategory(deleteTarget.id, count > 0 ? reassignTargetId : null);
    setDeleteTarget(null);
    setReassignTargetId('');
  };

  const deleteUsageCount = deleteTarget ? usageCounts[deleteTarget.id] || 0 : 0;
  const remainingCategories = deleteTarget
    ? categories.filter((cat) => cat.id !== deleteTarget.id)
    : [];

  return (
    <section className="card" aria-labelledby="categories-heading">
      <div className="section-header">
        <div className="section-header__title-group">
          <h2 id="categories-heading" className="section-header__title">
            Categories
          </h2>
          <span className="section-header__badge">{categories.length}</span>
        </div>
        <button
          type="button"
          className="btn btn--secondary btn--sm"
          onClick={() => {
            setIsAdding((prev) => !prev);
            setAddError('');
          }}
        >
          {isAdding ? 'Close' : '+ New Category'}
        </button>
      </div>

      {isAdding && (
        <form className="category-form" onSubmit={handleAddSubmit} noValidate>
          <div className="category-form__row">
            <div className="category-form__name-field">
              <label htmlFor="new-category-name" className="form-field__label">
                Category Name
              </label>
              <input
                id="new-category-name"
                type="text"
                maxLength={32}
                placeholder="e.g. Health, Subscriptions"
                className={`input ${addError ? 'input--error' : ''}`}
                value={newName}
                onChange={(event) => {
                  setNewName(event.target.value);
                  if (addError) {
                    setAddError('');
                  }
                }}
              />
            </div>

            <div className="category-form__color-field">
              <span className="form-field__label">Colour</span>
              <div className="swatch-group" role="radiogroup" aria-label="Category colour">
                {CATEGORY_COLORS.map((color) => (
                  <button
                    key={color.id}
                    type="button"
                    className={`cat-swatch cat-swatch--${color.id} ${
                      newColor === color.id ? 'cat-swatch--selected' : ''
                    }`}
                    onClick={() => setNewColor(color.id)}
                    aria-label={color.label}
                    aria-pressed={newColor === color.id}
                    title={color.label}
                  />
                ))}
              </div>
            </div>

            <div className="category-form__actions">
              <button
                type="button"
                className="btn btn--secondary"
                onClick={() => {
                  setIsAdding(false);
                  setAddError('');
                }}
              >
                Cancel
              </button>
              <button type="submit" className="btn btn--primary">
                Add Category
              </button>
            </div>
          </div>
          {addError && <p className="field-error">{addError}</p>}
        </form>
      )}

      <div className="category-list">
        {categories.map((category) => {
          const count = usageCounts[category.id] || 0;
          const isEditing = editingId === category.id;

          if (isEditing) {
            return (
              <form
                key={category.id}
                className="category-item category-item__edit"
                onSubmit={(event) => handleEditSubmit(event, category.id)}
                noValidate
              >
                <div className="form-field">
                  <label
                    htmlFor={`edit-cat-${category.id}`}
                    className="form-field__label"
                  >
                    Edit Name
                  </label>
                  <input
                    id={`edit-cat-${category.id}`}
                    type="text"
                    maxLength={32}
                    className={`input ${editError ? 'input--error' : ''}`}
                    value={editName}
                    onChange={(event) => {
                      setEditName(event.target.value);
                      if (editError) {
                        setEditError('');
                      }
                    }}
                  />
                  {editError && <p className="field-error">{editError}</p>}
                </div>

                <div className="swatch-group" role="radiogroup" aria-label="Edit colour">
                  {CATEGORY_COLORS.map((color) => (
                    <button
                      key={color.id}
                      type="button"
                      className={`cat-swatch cat-swatch--${color.id} ${
                        editColor === color.id ? 'cat-swatch--selected' : ''
                      }`}
                      onClick={() => setEditColor(color.id)}
                      aria-label={color.label}
                      aria-pressed={editColor === color.id}
                      title={color.label}
                    />
                  ))}
                </div>

                <div className="category-item__edit-actions">
                  <button
                    type="button"
                    className="btn btn--secondary btn--sm"
                    onClick={() => {
                      setEditingId(null);
                      setEditError('');
                    }}
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn btn--primary btn--sm">
                    Save
                  </button>
                </div>
              </form>
            );
          }

          return (
            <div key={category.id} className="category-item">
              <div className="category-item__main">
                <div className="category-item__info">
                  <span className={`cat-tag cat-tag--${category.color}`}>
                    <span
                      className={`cat-dot cat-dot--${category.color}`}
                      aria-hidden="true"
                    />
                    {category.name}
                  </span>
                  <span className="category-item__count">
                    {count === 0
                      ? 'Unused'
                      : `${count} ${count === 1 ? 'expense' : 'expenses'}`}
                  </span>
                </div>

                <div className="category-item__actions">
                  <button
                    type="button"
                    className="btn btn--ghost btn--sm"
                    onClick={() => startEditing(category)}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    className="btn btn--danger-ghost btn--sm"
                    onClick={() => handleRequestDelete(category)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {deleteTarget && deleteUsageCount === 0 && (
        <ConfirmDialog
          isOpen
          title="Delete Category"
          message={`Are you sure you want to delete "${deleteTarget.name}"?`}
          confirmLabel="Delete"
          onConfirm={handleConfirmDelete}
          onCancel={() => setDeleteTarget(null)}
        />
      )}

      {deleteTarget && deleteUsageCount > 0 && (
        <div className="modal-backdrop" onClick={() => setDeleteTarget(null)}>
          <div
            className="reassign-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="reassign-modal-title"
            onClick={(event) => event.stopPropagation()}
          >
            <h2 id="reassign-modal-title" className="reassign-modal__title">
              Category In Use
            </h2>

            {remainingCategories.length > 0 ? (
              <>
                <p className="reassign-modal__text">
                  <strong>{deleteUsageCount}</strong>{' '}
                  {deleteUsageCount === 1 ? 'expense uses' : 'expenses use'}{' '}
                  <strong>{deleteTarget.name}</strong>. Reassign affected expenses to
                  another category before deleting:
                </p>

                <div className="form-field">
                  <label htmlFor="reassign-category" className="form-field__label">
                    Reassign expenses to
                  </label>
                  <select
                    id="reassign-category"
                    className="select"
                    value={reassignTargetId}
                    onChange={(event) => setReassignTargetId(event.target.value)}
                  >
                    {remainingCategories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="reassign-modal__actions">
                  <button
                    type="button"
                    className="btn btn--secondary"
                    onClick={() => setDeleteTarget(null)}
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    className="btn btn--danger"
                    onClick={handleConfirmDelete}
                  >
                    Reassign &amp; Delete
                  </button>
                </div>
              </>
            ) : (
              <>
                <p className="reassign-modal__text">
                  <strong>{deleteTarget.name}</strong> cannot be deleted because it is the
                  only remaining category and is currently used by{' '}
                  <strong>{deleteUsageCount}</strong>{' '}
                  {deleteUsageCount === 1 ? 'expense' : 'expenses'}.
                </p>
                <div className="reassign-modal__actions">
                  <button
                    type="button"
                    className="btn btn--primary"
                    onClick={() => setDeleteTarget(null)}
                  >
                    Got it
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
