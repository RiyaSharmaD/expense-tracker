export const STORAGE_KEYS = {
  EXPENSES: 'expense-tracker:expenses',
  CATEGORIES: 'expense-tracker:categories',
};

export const CATEGORY_COLORS = [
  { id: 'green', label: 'Forest Green', hex: '#2F6F4E' },
  { id: 'moss', label: 'Moss', hex: '#5B7B58' },
  { id: 'olive', label: 'Olive', hex: '#6F7D3B' },
  { id: 'ochre', label: 'Ochre', hex: '#9E702B' },
  { id: 'terracotta', label: 'Terracotta', hex: '#B05B45' },
  { id: 'rust', label: 'Rust', hex: '#8F473A' },
  { id: 'slate', label: 'Slate Blue', hex: '#3E667A' },
  { id: 'teal', label: 'Muted Teal', hex: '#2F7270' },
  { id: 'taupe', label: 'Warm Taupe', hex: '#7D7265' },
  { id: 'charcoal', label: 'Charcoal', hex: '#4B524E' },
];

export const CATEGORY_COLOR_MAP = Object.fromEntries(
  CATEGORY_COLORS.map((color) => [color.id, color])
);

export const DEFAULT_CATEGORIES = [
  { id: 'cat-food', name: 'Food', color: 'green' },
  { id: 'cat-transport', name: 'Transport', color: 'slate' },
  { id: 'cat-bills', name: 'Bills', color: 'ochre' },
  { id: 'cat-shopping', name: 'Shopping', color: 'terracotta' },
  { id: 'cat-entertainment', name: 'Entertainment', color: 'olive' },
  { id: 'cat-other', name: 'Other', color: 'charcoal' },
];

export const MAX_NOTE_LENGTH = 120;
