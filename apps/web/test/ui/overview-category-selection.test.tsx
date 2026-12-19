import { act, renderHook } from '@testing-library/react';
import { expect, test } from 'vitest';
import { useOverviewCategorySelection } from '../../src/features/overview/categorySelection.js';
test('favorites preserve order and unavailable choices return when available', () => {
 const a = { id: 'a' }, b = { id: 'b' }, c = { id: 'c' };
 const { result, rerender } = renderHook(({ categories }) => useOverviewCategorySelection(['b', 'a', 'stale'], categories), { initialProps: { categories: [a,b,c] } });
 expect(result.current.selectedIds).toEqual(['b','a']); act(() => result.current.setSelectedIds(['b','a','c'])); expect(result.current.selectedIds).toEqual(['b','a','c']); rerender({ categories: [a,c] }); expect(result.current.selectedIds).toEqual(['a','c']); rerender({ categories: [a,b,c] }); expect(result.current.selectedIds).toEqual(['b','a','c']);
});
test('no favorites starts empty', () => { const { result } = renderHook(() => useOverviewCategorySelection([], [{ id: 'a' }])); expect(result.current.selectedIds).toEqual([]); });
