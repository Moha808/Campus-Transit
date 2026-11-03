/**
 * Converts technical Firebase/database error codes and messages
 * into clean, user-friendly, non-technical alerts.
 */
export function getFriendlyErrorMessage(err) {
  if (!err) return 'An unexpected error occurred. Please try again.';

  const code = err.code || '';
  const msg = typeof err === 'string' ? err : err.message || '';

  // Auth specific codes
  if (code === 'auth/invalid-credential' || code === 'auth/wrong-password') {
    return 'Invalid email or password. Please check your credentials and try again.';
  }
  if (code === 'auth/user-not-found') {
    return 'No account found with this email address.';
  }
  if (code === 'auth/email-already-in-use') {
    return 'An account with this email address already exists. Please sign in instead.';
  }
  if (code === 'auth/weak-password') {
    return 'Password is too weak. Please use at least 6 characters.';
  }
  if (code === 'auth/invalid-email') {
    return 'Please enter a valid email address.';
  }
  if (code === 'auth/too-many-requests') {
    return 'Too many failed login attempts. Please wait a minute and try again.';
  }
  if (code === 'auth/network-request-failed' || msg.includes('network')) {
    return 'Network connection issue. Please check your internet connection.';
  }

  // Firestore / Database permission or internal codes
  if (code === 'permission-denied' || msg.toLowerCase().includes('insufficient permissions')) {
    return 'Access restricted. You do not have permission to perform this action.';
  }
  if (code === 'unavailable' || msg.toLowerCase().includes('unavailable')) {
    return 'The service is temporarily unavailable. Please try again in a few moments.';
  }
  if (code === 'not-found') {
    return 'The requested record could not be found.';
  }

  // Generic Firebase prefix cleanup if unknown code
  if (msg.includes('Firebase:')) {
    // E.g. "Firebase: Error (auth/invalid-credential)."
    const match = msg.match(/\(([^)]+)\)/);
    if (match) {
      const subcode = match[1];
      if (subcode.includes('invalid-credential') || subcode.includes('wrong-password')) {
        return 'Invalid email or password. Please check your credentials and try again.';
      }
      if (subcode.includes('email-already-in-use')) {
        return 'An account with this email address already exists.';
      }
    }
    return 'Unable to complete your request. Please verify your input and try again.';
  }

  return 'A system error occurred. Please try again or contact support.';
}
