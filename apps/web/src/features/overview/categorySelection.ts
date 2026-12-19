import { useState } from 'react';
export function useOverviewCategorySelection(favoriteIds: string[], categories: { id: string }[]) {
 const [chosen, setChosen] = useState(() => [...new Set(favoriteIds)]);
 const available = new Set(categories.map(category => category.id));
 return { selectedIds: chosen.filter(id => available.has(id)), setSelectedIds: (ids: string[]) => setChosen(previous => {
  const next = new Set(ids.filter(id => available.has(id)));
  return [...previous.filter(id => !available.has(id) || next.has(id)), ...ids.filter((id, index) => available.has(id) && !previous.includes(id) && ids.indexOf(id) === index)];
 }) };
}
