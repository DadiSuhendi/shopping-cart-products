import { readonly, ref, watch } from 'vue';

export function useDebouncedSearch(query, delay = 300) {
  const debouncedQuery = ref(query.value);

  watch(query, (value, _previous, onCleanup) => {
    // Clearing the search should restore all results immediately.
    if (!value.trim()) {
      debouncedQuery.value = value;
      return;
    }

    const timer = setTimeout(() => {
      debouncedQuery.value = value;
    }, delay);

    // Vue runs cleanup before the next change and when the owning scope ends.
    onCleanup(() => clearTimeout(timer));
  }, { flush: 'sync' });

  return readonly(debouncedQuery);
}
