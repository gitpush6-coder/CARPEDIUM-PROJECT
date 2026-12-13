const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const LOGIN_ID_REGEX = /^[^\s@]+@[^\s@]+$/;
const PHONE_REGEX = /^[+\d\s()-]{7,20}$/;

function createValidationError(message) {
  const err = new Error(message);
  err.statusCode = 400;
  return err;
}

export function validateRegisterInput(req, _res, next) {
  const { name, email, password, phone } = req.body || {};

  if (typeof name !== 'string' || name.trim().length < 2 || name.trim().length > 100) {
    return next(createValidationError('Name must be between 2 and 100 characters'));
  }

  if (typeof email !== 'string' || !EMAIL_REGEX.test(email.trim())) {
    return next(createValidationError('A valid email address is required'));
  }

  if (typeof password !== 'string' || password.length < 8 || password.length > 128) {
    return next(createValidationError('Password must be between 8 and 128 characters'));
  }

  if (!/[A-Z]/.test(password) || !/[a-z]/.test(password) || !/\d/.test(password)) {
    return next(
      createValidationError(
        'Password must include at least one uppercase letter, one lowercase letter, and one number'
      )
    );
  }

  if (phone !== undefined && phone !== null && phone !== '') {
    if (typeof phone !== 'string' || !PHONE_REGEX.test(phone.trim())) {
      return next(createValidationError('Phone number format is invalid'));
    }
    req.body.phone = phone.trim();
  } else {
    req.body.phone = undefined;
  }

  req.body.name = name.trim();
  req.body.email = email.trim().toLowerCase();
  next();
}

export function validateLoginInput(req, _res, next) {
  const { email, password } = req.body || {};

  if (typeof email !== 'string' || !LOGIN_ID_REGEX.test(email.trim())) {
    return next(createValidationError('A valid email address or username is required'));
  }

  if (typeof password !== 'string' || password.length === 0) {
    return next(createValidationError('Password is required'));
  }

  req.body.email = email.trim().toLowerCase();
  next();
}
