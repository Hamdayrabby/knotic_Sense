/**
 * Centralized auth-cookie helpers.
 *
 * Single source of truth for how the JWT cookie is set/cleared.
 * If you change one option here (name, sameSite, maxAge), every
 * place that issues or clears the session follows automatically.
 */
const COOKIE_NAME = 'knotic_token';
const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

const cookieOptions = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
  maxAge: SEVEN_DAYS_MS,
  path: '/',
});

/** Issue the session cookie. */
const setAuthCookie = (res, token) => {
  res.cookie(COOKIE_NAME, token, cookieOptions());
};

/** Clear the session cookie (logout / logout-all). */
const clearAuthCookie = (res) => {
  res.cookie(COOKIE_NAME, '', {
    ...cookieOptions(),
    maxAge: undefined,
    expires: new Date(0),
  });
};

module.exports = { COOKIE_NAME, setAuthCookie, clearAuthCookie };
