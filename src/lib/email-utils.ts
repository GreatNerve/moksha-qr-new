export function maskEmail(email: string): string {
  const at = email.indexOf("@");
  if (at <= 1) return `***${email.slice(at)}`;
  const name = email.slice(0, at);
  const domain = email.slice(at);
  const visible = Math.max(1, Math.min(3, Math.floor(name.length / 2)));
  return `${name.slice(0, visible)}***${domain}`;
}