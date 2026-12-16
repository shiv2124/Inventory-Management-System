export const money = value => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format((Number(value) || 0) / 100);
export const paise = value => Math.round(Number(value || 0) * 100);
export const fractionalUnit = unit => ['kg','gm','g','l','ml','m','litre','liter','meter','metre'].includes(String(unit || 'pcs').toLowerCase());
export const day = value => new Date(value || Date.now()).toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
export const when = value => new Date(value).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'medium', timeStyle: 'short' });
export const expectedCash = session => session.openingPaise + session.cashSalesPaise - session.cashRefundsPaise + session.cashInPaise - session.cashOutPaise;
export function downloadCsv(name, rows) {
  const cell = value => '"' + String(value ?? '').replace(/^[=+@-]/, "'$&").replaceAll('"', '""') + '"';
  const url = URL.createObjectURL(new Blob(['\uFEFF' + rows.map(row => row.map(cell).join(',')).join('\r\n')], { type: 'text/csv;charset=utf-8;' }));
  const link = document.createElement('a'); link.href = url; link.download = name; link.click(); URL.revokeObjectURL(url);
}
