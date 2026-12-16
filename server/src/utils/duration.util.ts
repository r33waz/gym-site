// src/shared/utils/duration.util.ts
export interface ParsedDuration {
  expiresAt: Date;
  label: string;
  milliseconds: number;
}

const UNIT_MS: Record<string, { ms: number; name: string }> = {
  s: { ms: 1000, name: 'second' },
  m: { ms: 60 * 1000, name: 'minute' },
  h: { ms: 60 * 60 * 1000, name: 'hour' },
  d: { ms: 24 * 60 * 60 * 1000, name: 'day' },
};

export function parseExpiryDuration(
  input: string | number | undefined,
  fallback = '24h',
): ParsedDuration {
  const raw = String(input ?? fallback).trim();

  // If only a number is provided (e.g., "24" or 24), default unit to hours ("h")
  const normalized = /^\d+$/.test(raw) ? `${raw}h` : raw;
  const match = normalized.match(/^(\d+)([smhd])$/i);

  if (!match) {
    throw new Error(`Invalid duration format: "${raw}". Use e.g. 24, "24h", "30m", "7d".`);
  }

  const amount = Number(match[1]);
  const unitKey = match[2].toLowerCase();
  const unit = UNIT_MS[unitKey];
  const milliseconds = amount * unit.ms;

  return {
    expiresAt: new Date(Date.now() + milliseconds),
    label: `${amount} ${unit.name}${amount === 1 ? '' : 's'}`,
    milliseconds,
  };
}
