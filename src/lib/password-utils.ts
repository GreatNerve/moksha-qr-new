import {
  hash as argonHash,
  verify as argonVerify,
  Options as ArgonOptions,
} from "argon2";

/**
 * Internal defaults (not exported). Environment variables can seed these but
 * only the two functions below are exported per your request.
 */
const BASE_DEFAULTS: ArgonOptions = {
  memoryCost: 2 ** 16,
  timeCost: 3,
  parallelism: 1,
};

function parseEnvDefaults(): Partial<ArgonOptions> {
  const out: Partial<ArgonOptions> = {};
  if (process.env.ARGON_MEMORY_COST) {
    const v = Number(process.env.ARGON_MEMORY_COST);
    if (!Number.isNaN(v) && v > 0) out.memoryCost = v;
  }
  if (process.env.ARGON_TIME_COST) {
    const v = Number(process.env.ARGON_TIME_COST);
    if (!Number.isNaN(v) && v > 0) out.timeCost = v;
  }
  if (process.env.ARGON_PARALLELISM) {
    const v = Number(process.env.ARGON_PARALLELISM);
    if (!Number.isNaN(v) && v > 0) out.parallelism = v;
  }
  return out;
}

const moduleDefaults: ArgonOptions = {
  ...BASE_DEFAULTS,
  ...parseEnvDefaults(),
};

/**
 * Hash a plaintext password using Argon2 with sensible defaults.
 * Only this function (and verifyPassword) is exported from the module.
 * @param password plaintext password
 * @param opts optional Argon2 options to override defaults for this call
 * @returns the Argon2 hash string
 */
export async function hashPassword(
  password: string,
  opts?: Partial<ArgonOptions>
): Promise<string> {
  if (typeof password !== "string" || password.length === 0) {
    throw new TypeError("password must be a non-empty string");
  }
  const options: ArgonOptions = {
    ...moduleDefaults,
    ...(opts ?? {}),
  } as ArgonOptions;
  return argonHash(password, options);
}

/**
 * Verify a plaintext password against a stored Argon2 hash.
 * Returns true when the password matches the hash, false otherwise.
 * Any internal verification error is treated as a non-match.
 * @param hashed stored Argon2 hash
 * @param candidate plaintext password to verify
 */
export async function verifyPassword(
  hashed: string,
  candidate: string
): Promise<boolean> {
  if (typeof hashed !== "string" || hashed.length === 0) return false;
  if (typeof candidate !== "string" || candidate.length === 0) return false;
  try {
    return await argonVerify(hashed, candidate);
  } catch (err) {
    // Treat errors as verification failure to avoid leaking details
    console.error("password verification error:", err);
    return false;
  }
}
