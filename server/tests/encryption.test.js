const { decrypt, encrypt } = require('../utils/encryption');

describe('two-factor secret field encryption', () => {
  const originalKey = process.env.FIELD_ENCRYPTION_KEY;
  const originalJwtSecret = process.env.JWT_SECRET;

  beforeAll(() => {
    process.env.FIELD_ENCRYPTION_KEY = 'test-only-stable-field-encryption-key';
  });

  afterAll(() => {
    if (originalKey === undefined) delete process.env.FIELD_ENCRYPTION_KEY;
    else process.env.FIELD_ENCRYPTION_KEY = originalKey;
    if (originalJwtSecret === undefined) delete process.env.JWT_SECRET;
    else process.env.JWT_SECRET = originalJwtSecret;
  });

  test('encrypts values at rest and decrypts them on read', () => {
    const stored = encrypt('authenticator-secret');

    expect(stored).toMatch(/^enc:v1:/);
    expect(stored).not.toContain('authenticator-secret');
    expect(decrypt(stored)).toBe('authenticator-secret');
  });

  test('keeps legacy plaintext values readable during migration', () => {
    expect(decrypt('legacy-secret')).toBe('legacy-secret');
  });
});
