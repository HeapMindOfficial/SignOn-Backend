import type { ValidateEnvironmentValueFunction } from '../types/config.types.js';

export function validateEnvKeyValuePair(
  validatorFunction: ValidateEnvironmentValueFunction,
  value: string,
): string {
  validatorFunction(value);
  return value;
}

export function validateJWTSecret(value: string): void {
  if (
    process.env.NODE_ENV === 'production' &&
    (value.trim().length < 32 || value.trim() === 'change-me-to-a-long-random-string')
  ) {
    throw new Error(
      'JWT_SECRET must be a securely generated secret of at least 32 characters, not the example placeholder, in production',
    );
  }
}
