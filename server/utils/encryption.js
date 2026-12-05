// Encryption utilities using libsodium-wrappers
// Provides key generation, message encryption/decryption for end‑to‑end encryption

const sodium = require('libsodium-wrappers');
const crypto = require('node:crypto');

const FIELD_ENCRYPTION_PREFIX = 'enc:v1:';

function fieldEncryptionKey() {
  const secret = process.env.FIELD_ENCRYPTION_KEY || process.env.JWT_SECRET;
  if (!secret) throw new Error('FIELD_ENCRYPTION_KEY or JWT_SECRET is required to protect two-factor secrets');
  return crypto.createHash('sha256').update(secret).digest();
}

function encrypt(value) {
  if (value == null || value === '') return value;
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', fieldEncryptionKey(), iv);
  const ciphertext = Buffer.concat([cipher.update(String(value), 'utf8'), cipher.final()]);
  return `${FIELD_ENCRYPTION_PREFIX}${iv.toString('base64')}:${cipher.getAuthTag().toString('base64')}:${ciphertext.toString('base64')}`;
}

function decrypt(value) {
  if (typeof value !== 'string' || !value.startsWith(FIELD_ENCRYPTION_PREFIX)) return value;
  const [ivBase64, tagBase64, ciphertextBase64] = value.slice(FIELD_ENCRYPTION_PREFIX.length).split(':');
  const decipher = crypto.createDecipheriv('aes-256-gcm', fieldEncryptionKey(), Buffer.from(ivBase64, 'base64'));
  decipher.setAuthTag(Buffer.from(tagBase64, 'base64'));
  return Buffer.concat([decipher.update(Buffer.from(ciphertextBase64, 'base64')), decipher.final()]).toString('utf8');
}

// Ensure libsodium is initialized before any operation
const ready = sodium.ready;

/**
 * Generate a public/private key pair.
 * Returns an object { publicKey: string, privateKey: string } where keys are base64‑encoded.
 */
async function generateKeyPair() {
  await ready;
  const keyPair = sodium.crypto_box_keypair();
  return {
    publicKey: Buffer.from(keyPair.publicKey).toString('base64'),
    privateKey: Buffer.from(keyPair.privateKey).toString('base64'),
  };
}

/**
 * Encrypt a message for a recipient using their public key.
 * @param {string} recipientPublicKeyBase64 - base64 encoded public key of the recipient
 * @param {string|Buffer} message - plaintext message
 * @returns {Promise<string>} - base64 encoded ciphertext
 */
async function encryptMessage(recipientPublicKeyBase64, message) {
  await ready;
  const recipientPublicKey = Buffer.from(recipientPublicKeyBase64, 'base64');
  const msgBuf = Buffer.isBuffer(message) ? message : Buffer.from(message);
  const ciphertext = sodium.crypto_box_seal(msgBuf, recipientPublicKey);
  return Buffer.from(ciphertext).toString('base64');
}

/**
 * Decrypt a ciphertext using the receiver's private key.
 * @param {string} privateKeyBase64 - base64 encoded private key
 * @param {string} ciphertextBase64 - base64 encoded ciphertext
 * @returns {Promise<string>} - decrypted plaintext string
 */
async function decryptMessage(privateKeyBase64, ciphertextBase64) {
  await ready;
  const privateKey = Buffer.from(privateKeyBase64, 'base64');
  const ciphertext = Buffer.from(ciphertextBase64, 'base64');
  const decrypted = sodium.crypto_box_seal_open(ciphertext, privateKey);
  return Buffer.from(decrypted).toString('utf-8');
}

module.exports = {
  encrypt,
  decrypt,
  generateKeyPair,
  encryptMessage,
  decryptMessage,
};
