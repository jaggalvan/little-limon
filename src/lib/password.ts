import { pbkdf2Async } from '@noble/hashes/pbkdf2.js';
import { sha256 } from '@noble/hashes/sha2.js';
import { bytesToHex, hexToBytes } from '@noble/hashes/utils.js';
import { getRandomBytes } from 'expo-crypto';

// La contraseña nunca se guarda en texto plano: se guarda
// "iteraciones$salt$hash" y al iniciar sesión se recalcula el hash.
const ITERATIONS = 10_000;

async function derive(password: string, salt: Uint8Array, iterations: number) {
  return bytesToHex(await pbkdf2Async(sha256, password, salt, { c: iterations, dkLen: 32 }));
}

export async function hashPassword(password: string): Promise<string> {
  const salt = getRandomBytes(16);
  return `${ITERATIONS}$${bytesToHex(salt)}$${await derive(password, salt, ITERATIONS)}`;
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const [iterations, salt, hash] = stored.split('$');
  return (await derive(password, hexToBytes(salt), Number(iterations))) === hash;
}
