export function parseApiError(error, fallback = 'An unexpected error occurred.') {
  if (!error) {
    return { kind: 'unknown', status: null, message: fallback };
  }

  if (!error.response) {
    return {
      kind: 'network',
      status: null,
      message: 'Backend server is unreachable. Ensure the API server is running on port 5005.',
    };
  }

  const { status, data } = error.response;
  const serverMessage = typeof data?.message === 'string' ? data.message : '';

  if (status === 503) {
    return {
      kind: 'database_unavailable',
      status,
      message:
        serverMessage ||
        'Database service is currently unavailable. Check MongoDB Atlas connectivity and IP whitelist.',
    };
  }

  if (status === 400) {
    return { kind: 'bad_request', status, message: serverMessage || 'Invalid request parameters.' };
  }
  if (status === 401) {
    return { kind: 'unauthorized', status, message: serverMessage || 'Authentication required.' };
  }
  if (status === 403) {
    return { kind: 'forbidden', status, message: serverMessage || 'Access denied.' };
  }
  if (status === 404) {
    return { kind: 'not_found', status, message: serverMessage || 'Requested resource not found.' };
  }
  if (status >= 500) {
    return {
      kind: 'server_error',
      status,
      message: serverMessage || 'Internal server error. Please try again later.',
    };
  }

  return { kind: 'http', status, message: serverMessage || fallback };
}
