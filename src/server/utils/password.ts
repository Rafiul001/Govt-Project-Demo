import { argon2id, argon2Verify } from "hash-wasm";

// Runtime-agnostic password hashing (works on both Bun and Node) using
// argon2id. The encoded output format is the standard `$argon2id$...` string,
// which is compatible with hashes previously produced by `Bun.password`, so
// existing admin credentials keep verifying without a reset.

const SALT_BYTES = 16;
// Parameters mirror Bun.password's argon2id defaults (64 MiB, 2 passes).
const MEMORY_KIB = 65536;
const ITERATIONS = 2;
const PARALLELISM = 1;
const HASH_LENGTH = 32;

/** Hash a plaintext password, returning a self-describing encoded string. */
export const hashPassword = async (password: string): Promise<string> => {
  const salt = new Uint8Array(SALT_BYTES);
  crypto.getRandomValues(salt);
  return argon2id({
    password,
    salt,
    memorySize: MEMORY_KIB,
    iterations: ITERATIONS,
    parallelism: PARALLELISM,
    hashLength: HASH_LENGTH,
    outputType: "encoded",
  });
};

/** Verify a plaintext password against a stored encoded argon2 hash. */
export const verifyPassword = async (
  password: string,
  hash: string,
): Promise<boolean> => {
  if (!hash) {
    return false;
  }
  return argon2Verify({ password, hash });
};
