const CATEGORY_COLORS = {
  Electrónica: ['#dbeafe', '#1d4ed8'],
  Accesorios: ['#dcfce7', '#15803d'],
  Audio: ['#fee2e2', '#b91c1c'],
  Impresión: ['#fef3c7', '#b45309']
};

const FALLBACK_COLORS = [
  ['#ede9fe', '#6d28d9'],
  ['#e0f2fe', '#0369a1'],
  ['#fce7f3', '#be185d'],
  ['#f1f5f9', '#475569']
];

export function money(value) {
  return `Bs. ${Number(value || 0).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })}`;
}

export function initials(name = '') {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');
}

export function capitalize(text = '') {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export function longDate(date = new Date()) {
  return capitalize(
    new Intl.DateTimeFormat('es-ES', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    }).format(date)
  );
}

export function shortDate(value) {
  return new Intl.DateTimeFormat('es-ES', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  }).format(new Date(value));
}

export function categoryColor(category = '') {
  if (CATEGORY_COLORS[category]) return CATEGORY_COLORS[category];
  const index = String(category).length % FALLBACK_COLORS.length;
  return FALLBACK_COLORS[index];
}
