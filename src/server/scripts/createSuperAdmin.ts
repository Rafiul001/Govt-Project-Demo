/**
 * CLI to bootstrap a SUPER_ADMIN account.
 *
 *   bun run src/server/scripts/createSuperAdmin.ts
 *   bun run src/server/scripts/createSuperAdmin.ts --name "Alice" --password "s3cret..."
 *
 * Flags (all optional — missing values are prompted for interactively):
 *   --name <name>          Admin name (2-100 chars).
 *   --password <password>  Password (8-128 chars).
 *   --force                Skip the "already exists" guard and create anyway.
 */

import { AdminModel } from "@shared/db/models/Admin";
import { ADMIN_TYPE } from "@shared/enums/admin";
import { createAdminSchema } from "@shared/validators/admin.validator";
import { createInterface } from "node:readline/promises";
import { connectDB, disconnectDB } from "../utils/dbConnection";
import { hashPassword } from "../utils/password";

type Flags = {
  name?: string;
  password?: string;
  force: boolean;
};

const parseFlags = (argv: string[]): Flags => {
  const flags: Flags = { force: false };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    switch (arg) {
      case "--name":
        flags.name = argv[++i];
        break;
      case "--password":
        flags.password = argv[++i];
        break;
      case "--force":
        flags.force = true;
        break;
      default:
        throw new Error(`Unknown argument: ${arg}`);
    }
  }
  return flags;
};

/** Read a line from stdin with a prompt; optionally mask the echoed input. */
const ask = async (question: string, mask = false): Promise<string> => {
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  if (!mask) {
    const value = await rl.question(question);
    rl.close();
    return value;
  }

  // Suppress echo so the typed password is not printed to the terminal. The
  // prompt itself is written before muting; keystrokes are swallowed after.
  const realWrite = process.stdout.write.bind(process.stdout);
  let muted = false;
  process.stdout.write = ((chunk: unknown, ...rest: unknown[]) => {
    if (muted && typeof chunk === "string" && !chunk.includes("\n")) {
      return true;
    }
    // @ts-expect-error — forwarding the original variadic signature.
    return realWrite(chunk, ...rest);
  }) as typeof process.stdout.write;

  const answer = rl.question(question);
  muted = true;
  try {
    const value = await answer;
    realWrite("\n");
    return value;
  } finally {
    process.stdout.write = realWrite;
    rl.close();
  }
};

const main = async (): Promise<void> => {
  const flags = parseFlags(process.argv.slice(2));

  const name = flags.name ?? (await ask("Super admin name: "));
  const password = flags.password ?? (await ask("Password (hidden): ", true));

  // Validate against the same schema the API uses. The schema intentionally
  // omits adminType (and strict mode rejects it); SUPER_ADMIN is forced below
  // on create.
  const parsed = createAdminSchema.safeParse({ name, password });
  if (!parsed.success) {
    console.error("Invalid input:");
    for (const issue of parsed.error.issues) {
      console.error(
        `  - ${issue.path.join(".") || "(root)"}: ${issue.message}`,
      );
    }
    process.exitCode = 1;
    return;
  }

  await connectDB();
  try {
    const exists = await AdminModel.exists({ name: parsed.data.name });
    if (exists && !flags.force) {
      console.error(
        `An admin named "${parsed.data.name}" already exists. Use --force to create another.`,
      );
      process.exitCode = 1;
      return;
    }

    const created = await AdminModel.create({
      name: parsed.data.name,
      adminType: ADMIN_TYPE.SUPER_ADMIN,
      password: await hashPassword(parsed.data.password),
    });

    console.log(
      `Created SUPER_ADMIN "${created.name}" (id: ${created._id.toString()})`,
    );
  } finally {
    await disconnectDB();
  }
};

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
