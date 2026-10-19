// Explicitly unconfigured until a real authentication provider is selected.
export const signIn = async () => ({ ok: false, message: 'Demo sign-in is not connected to an authentication service. No credentials were verified or saved.' });
export const register = async () => ({ ok: false, message: 'Registration is demo-only. No account was created and your password was not saved.' });
export const requestPasswordReset = async () => ({ ok: false, message: 'Password reset is not connected. No email was sent.' });
export const signInWithGoogle = async () => ({ ok: false, message: 'Google sign-in is not configured. No authentication was attempted.' });
