export * from './auth.enum';
export * from './user.enum';
export * from './organization.enum';
export * from './subscription.enum';
export * from './payment.enum';
export * from './attendance.enum';
export * from './notification.enum';

export function enumValues<T extends Record<string, string>>(enumObj: T): string[] {
  return Object.values(enumObj);
}

export function isEnumValue<T extends Record<string, string>>(
  enumObj: T,
  value: unknown,
): value is T[keyof T] {
  return typeof value === 'string' && Object.values(enumObj).includes(value);
}
