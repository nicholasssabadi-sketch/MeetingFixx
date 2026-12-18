export const ROOMS = ['Lantai 1', 'Lantai 2'];
export const DIVISIONS = ['Finance & Accounting', 'HRD & GA', 'Marketing Communication', 'Modern Market', 'Sales', 'Purchasing', 'Warehouse', 'Design', 'Lainnya'];
export const POINTS = Array.from({ length: 19 }, (_, i) => { const m = 8 * 60 + 30 + i * 30; return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`; });
