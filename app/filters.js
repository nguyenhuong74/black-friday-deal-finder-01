// Filtering and sorting for Bargain Beacon. Pure functions over the
// deal records in deals.js, so the list, the counts and the detail
// pages all agree on what "matching" means.

export function discountPercent(deal) {
  return Math.round((1 - deal.price / deal.was) * 100);
}

export function savings(deal) {
  return Math.round((deal.was - deal.price) * 100) / 100;
}

// state: { q, category, store, minDiscount, signal, sort }
//   q           free text, matched against title, store, category
//   category    one category name, or 'all'
//   store       one store name, or 'all'
//   minDiscount 0, 20, 40 or 50 (percent)
//   signal      one signal name, or 'all'
//   sort        'discount' | 'savings' | 'price-asc' | 'price-desc' | 'name'
export function applyFilters(deals, state) {
  const q = (state.q || '').trim().toLowerCase();
  const kept = deals.filter((d) => {
    if (state.category && state.category !== 'all' && d.category !== state.category) return false;
    if (state.store && state.store !== 'all' && d.store !== state.store) return false;
    if (state.signal && state.signal !== 'all' && d.signal !== state.signal) return false;
    if (state.minDiscount && discountPercent(d) < state.minDiscount) return false;
    if (q) {
      const hay = `${d.title} ${d.store} ${d.category}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
  return sortDeals(kept, state.sort || 'discount');
}

export function sortDeals(deals, sort) {
  const list = [...deals];
  switch (sort) {
    case 'savings':
      list.sort((a, b) => savings(b) - savings(a) || discountPercent(b) - discountPercent(a));
      break;
    case 'price-asc':
      list.sort((a, b) => a.price - b.price || discountPercent(b) - discountPercent(a));
      break;
    case 'price-desc':
      list.sort((a, b) => b.price - a.price || discountPercent(b) - discountPercent(a));
      break;
    case 'name':
      list.sort((a, b) => a.title.localeCompare(b.title));
      break;
    case 'discount':
    default:
      list.sort((a, b) => discountPercent(b) - discountPercent(a) || savings(b) - savings(a));
      break;
  }
  return list;
}

// Deals for the same product at other stores, for the "also at" box
// on a deal's detail page.
export function sameProductElsewhere(deals, deal) {
  if (!deal.group) return [];
  return deals.filter((d) => d.group === deal.group && d.id !== deal.id);
}

export function countBySignal(deals) {
  const counts = { 'new-low': 0, strong: 0, routine: 0, inflated: 0 };
  for (const d of deals) counts[d.signal] = (counts[d.signal] || 0) + 1;
  return counts;
}
