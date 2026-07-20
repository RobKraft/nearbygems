const CATEGORY_ICONS: Record<string, string> = {
  restaurant: '🍽️',
  park: '🌳',
  activity: '🎯',
  attraction: '📍',
  free: '🆓',
  entertainment: '🎭',
  shopping: '🛍️',
  other: '✨',
};

export function categoryIcon(category: string): string {
  return CATEGORY_ICONS[category] ?? '✨';
}
