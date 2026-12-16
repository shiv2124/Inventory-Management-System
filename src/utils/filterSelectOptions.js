export function filterSelectOptions(options, query) {
  const needle = query.trim().toLocaleLowerCase();
  if (!needle) return options;
  const label = option => String(option.label).replace(/^[^\p{L}\p{N}]+/u, '').toLocaleLowerCase();
  return options.filter(option => label(option).includes(needle))
    .sort((a, b) => Number(label(b).startsWith(needle)) - Number(label(a).startsWith(needle)));
}
