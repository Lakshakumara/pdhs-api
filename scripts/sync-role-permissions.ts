/**
 * sync:perms — idempotent backfill of role-default permissions.
 *
 * When ROLE_PERMISSIONS (src/auth/role-permissions.ts) gains a new entry,
 * only NEW users receive it (at user-create / role-add time). This script
 * gives every EXISTING user the missing defaults for the roles they hold.
 *
 * Rules (default / add mode):
 *  - only INSERTS rows where no (userId, permission) row exists at all
 *  - never touches existing rows → revoked or expired grants are respected
 *    (an expired grant means someone deliberately let it lapse)
 *
 * Prune mode (opt-in, for permissions REMOVED from ROLE_PERMISSIONS):
 *   npm run sync:perms -- --prune=INSTITUTE_CREATE,INSTITUTE_DELETE
 *  - DELETES the listed permissions ONLY from users whose current role
 *    defaults no longer include them (holders of roles that still define
 *    the permission are never touched)
 *
 * Run: npm run sync:perms
 */
import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import { Pool } from 'pg';
import { PrismaPg } from '@prisma/adapter-pg';
import { randomUUID } from 'crypto';
import { ROLE_PERMISSIONS } from '../src/auth/constants/role-permissions';

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool, { schema: 'pdhs' });
const prisma = new PrismaClient({ adapter });

function parsePruneArg(): Set<string> {
  const arg = process.argv.find((a) => a.startsWith('--prune'));
  if (!arg) return new Set();
  const value = arg.includes('=') ? arg.slice(arg.indexOf('=') + 1) : '';
  return new Set(
    value
      .split(',')
      .map((p) => p.trim())
      .filter(Boolean),
  );
}

async function main() {
  const prunePerms = parsePruneArg();

  const users = await prisma.user.findMany({
    select: { id: true, username: true, roles: { select: { role: true } } },
  });

  const existing = await prisma.userPermission.findMany({
    select: { id: true, userId: true, permission: true },
  });
  const held = new Set(existing.map((e) => `${e.userId}|${e.permission}`));

  const desiredByUser = new Map<string, Set<string>>();
  for (const user of users) {
    const roles = user.roles.map((r) => r.role);
    const desired = new Set<string>();
    for (const role of roles) {
      for (const p of ROLE_PERMISSIONS[role] ?? []) desired.add(p);
    }
    desiredByUser.set(user.id, desired);
  }

  const rows: {
    id: string;
    userId: string;
    permission: string;
    note: string;
  }[] = [];
  for (const user of users) {
    const roles = user.roles.map((r) => r.role);
    if (roles.length === 0) continue;

    const desired = desiredByUser.get(user.id)!;
    for (const p of desired) {
      if (!held.has(`${user.id}|${p}`)) {
        rows.push({
          id: randomUUID(),
          userId: user.id,
          permission: p,
          note: `Default grant for role${roles.length > 1 ? 's' : ''} ${roles.join(', ')} (synced)`,
        });
      }
    }
  }

  if (rows.length === 0) {
    console.log(
      '✅ All users already hold their role defaults — nothing to do.',
    );
  } else {
    const res = await prisma.userPermission.createMany({
      data: rows,
      skipDuplicates: true,
    });
    const perUser = new Set(rows.map((r) => r.userId)).size;
    const perPerm = [...new Set(rows.map((r) => r.permission))];
    console.log(
      `✅ Synced ${res.count} missing role-default permission(s) for ${perUser} user(s).`,
    );
    console.log(`   permissions: ${perPerm.join(', ')}`);
  }

  if (prunePerms.size > 0) {
    const stale = existing.filter(
      (e) =>
        prunePerms.has(e.permission) &&
        !(desiredByUser.get(e.userId)?.has(e.permission) ?? false),
    );

    if (stale.length === 0) {
      console.log(
        `✅ Prune: no stale grants of [${[...prunePerms].join(', ')}] to remove.`,
      );
    } else {
      const res = await prisma.userPermission.deleteMany({
        where: { id: { in: stale.map((s) => s.id) } },
      });
      const perUser = new Set(stale.map((s) => s.userId)).size;
      const perPerm = [...new Set(stale.map((s) => s.permission))];
      console.log(
        `✅ Pruned ${res.count} stale grant(s) from ${perUser} user(s): ${perPerm.join(', ')}`,
      );
    }
  }

  await prisma.$disconnect();
  await pool.end();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
