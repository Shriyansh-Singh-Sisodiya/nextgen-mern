// Removes keys that could be interpreted as MongoDB operators ("$gt") or paths ("a.b").
function strip(value) {
  if (!value || typeof value !== 'object') return value;
  if (Array.isArray(value)) return value.forEach(strip);
  for (const key of Object.keys(value)) {
    if (key.startsWith('$') || key.includes('.')) delete value[key];
    else strip(value[key]);
  }
  return value;
}

const mongoSanitize = (req, res, next) => {
  strip(req.body);
  strip(req.params);
  next();
};

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const asString = (v) => (typeof v === 'string' ? v.trim() : '');

module.exports = { mongoSanitize, escapeRegex, asString };
