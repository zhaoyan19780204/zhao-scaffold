// In-memory OTP store (production: use Redis)
const otpStore = new Map<string, { code: string; expiresAt: number }>();

export function storeOtp(key: string, code: string, ttlMs = 300_000): void {
  otpStore.set(key, { code, expiresAt: Date.now() + ttlMs });
}

export function verifyOtp(key: string, code: string): boolean {
  const entry = otpStore.get(key);
  if (!entry) return false;
  if (Date.now() > entry.expiresAt) {
    otpStore.delete(key);
    return false;
  }
  if (entry.code !== code) return false;
  otpStore.delete(key);
  return true;
}
