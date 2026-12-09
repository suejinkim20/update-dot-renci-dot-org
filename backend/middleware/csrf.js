function normalizeOrigin(value) {
  if (typeof value !== 'string' || value.length === 0) return null;

  try {
    return new URL(value).origin;
  } catch {
    return null;
  }
}

function getAllowedOrigin(req) {
  const configuredOrigin = normalizeOrigin(process.env.PUBLIC_BASE_URL);
  if (configuredOrigin) return configuredOrigin;

  const host = req.get('host');
  if (!host) return null;

  return `${req.protocol}://${host}`;
}

function getRequestOrigin(req) {
  const originHeader = normalizeOrigin(req.get('origin'));
  if (originHeader) return originHeader;

  return normalizeOrigin(req.get('referer'));
}

export function requireSameOrigin(req, res, next) {
  const allowedOrigin = getAllowedOrigin(req);
  const requestOrigin = getRequestOrigin(req);

  if (!allowedOrigin || !requestOrigin || requestOrigin !== allowedOrigin) {
    return res.status(403).json({ message: 'Invalid request origin.' });
  }

  return next();
}
