import session from 'express-session';

const SESSION_MAX_AGE_MS = 8 * 60 * 60 * 1000;
const DEV_SESSION_SECRET = 'local-dev-session-secret';

export function getSessionConfig() {
  const isProduction = process.env.NODE_ENV === 'production';
  const sessionSecret = process.env.SESSION_SECRET;

  if (isProduction && !sessionSecret) {
    throw new Error('SESSION_SECRET must be set when NODE_ENV=production.');
  }

  return {
    name: 'update_renci_session',
    secret: sessionSecret || DEV_SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      sameSite: 'lax',
      secure: isProduction,
      maxAge: SESSION_MAX_AGE_MS,
    },
  };
}

export const sessionMiddleware = session(getSessionConfig());

export function attachUser(req, res, next) {
  req.user = req.session?.user ?? null;
  next();
}

export function requireAuth(req, res, next) {
  if (!req.user) {
    return res.status(401).json({ message: 'Authentication required.' });
  }

  return next();
}
