function stripUnsafeKeys(target) {
  if (!target || typeof target !== 'object') return target;
  if (Array.isArray(target)) {
    return target.map(stripUnsafeKeys);
  }

  for (const key of Object.keys(target)) {
    if (key.startsWith('$') || key.includes('.')) {
      delete target[key];
    } else if (typeof target[key] === 'object' && target[key] !== null) {
      stripUnsafeKeys(target[key]);
    }
  }
  return target;
}

export function sanitizeInput(req, _res, next) {
  if (req.body && typeof req.body === 'object') {
    stripUnsafeKeys(req.body);
  }
  if (req.query && typeof req.query === 'object') {
    stripUnsafeKeys(req.query);
  }
  if (req.params && typeof req.params === 'object') {
    stripUnsafeKeys(req.params);
  }
  next();
}
