/**
 * Maps Supabase Auth API errors to user-friendly copy.
 * @see https://supabase.com/docs/guides/auth/rate-limits
 */
export function mapAuthError(message: string): string {
  const lower = message.toLowerCase();

  if (lower.includes("rate limit") || lower.includes("too many requests")) {
    return (
      "Too many emails sent recently. Supabase limits auth emails per hour. " +
      "Wait about 60 minutes, then try again — or log in with password if you already confirmed. " +
      "For local dev, disable “Confirm email” in Supabase → Authentication → Providers → Email."
    );
  }

  if (lower.includes("email not confirmed")) {
    return "Please confirm your email before logging in. Check your inbox (and spam).";
  }

  if (lower.includes("invalid login credentials")) {
    return "Wrong email or password.";
  }

  if (lower.includes("user already registered")) {
    return "This email is already registered. Try logging in instead.";
  }

  if (lower.includes("signup disabled")) {
    return "New signups are temporarily disabled.";
  }

  if (lower.includes("email address") && lower.includes("invalid")) {
    return "That email address is not valid.";
  }

  return message;
}

export function isEmailRateLimitError(message: string): boolean {
  const lower = message.toLowerCase();
  return lower.includes("rate limit") || lower.includes("too many requests");
}
