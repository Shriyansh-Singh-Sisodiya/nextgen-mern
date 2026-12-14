function getOffset() {
  const o = process.env.APP_UTC_OFFSET || '+05:30';
  return /^[+-]\d{2}:\d{2}$/.test(o) ? o : '+05:30';
}

function offsetMinutes() {
  const o = getOffset();
  const sign = o[0] === '-' ? -1 : 1;
  return sign * (Number(o.slice(1, 3)) * 60 + Number(o.slice(4, 6)));
}

const startOfDay = (ymd) => new Date(`${ymd}T00:00:00.000${getOffset()}`);
const endOfDay = (ymd) => new Date(`${ymd}T23:59:59.999${getOffset()}`);

/** Returns the last `n` local calendar days as YYYY-MM-DD (oldest first). */
function lastDays(n) {
  const shifted = Date.now() + offsetMinutes() * 60000;
  const days = [];
  for (let i = n - 1; i >= 0; i--) days.push(new Date(shifted - i * 86400000).toISOString().slice(0, 10));
  return days;
}

module.exports = { getOffset, startOfDay, endOfDay, lastDays };
