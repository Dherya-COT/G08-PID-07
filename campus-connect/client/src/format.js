const DAYS = ['', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
export const weekdayName = n => DAYS[n] || '';

export function time12(hhmm) {
  const [h, m] = hhmm.split(':').map(Number);
  return `${((h + 11) % 12) + 1}:${String(m).padStart(2, '0')} ${h >= 12 ? 'PM' : 'AM'}`;
}
export const formatWhen = iso =>
  new Intl.DateTimeFormat('en-IN', { weekday: 'long', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }).format(new Date(iso));
export const formatPrice = n => (n == null ? '' : '₹' + new Intl.NumberFormat('en-IN').format(n));
export const formatDate = iso =>
  new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }).format(new Date(iso));
export function dayLabel(daysAhead, weekday) {
  return daysAhead === 0 ? 'Today' : daysAhead === 1 ? 'Tomorrow' : weekdayName(weekday);
}
