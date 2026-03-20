const ERROR_MESSAGES: Record<string, string> = {
  CredentialsSignin: "Invalid email or password.",
  AccessDenied: "You don't have permission to sign in.",
  OAuthSignin: "Could not start OAuth flow. Try again.",
  OAuthCallback: "OAuth callback failed. Try another method.",
  OAuthAccountNotLinked:
    "Account with this email exists but isn't linked to Google. Sign in with your password first, then connect Google.",
  EmailSignin: "Email sign-in is unavailable.",
  Verification: "The verification link is invalid or expired.",
  Configuration:
    "Too many attempts detected. Please wait a bit and try again.",
  Default: "Sign-in failed. Please try again.",
};

export function mapAuthError(err?: string | null) {
  if (!err) return null;
  return ERROR_MESSAGES[err] ?? ERROR_MESSAGES.Default;
}
