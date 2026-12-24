/**
 * Validates scripts/seed-data.ts referential integrity.
 *
 * Run it after ANY manual edit of seed-data.ts (ids are easy to miss):
 *   npx tsx scripts/validate-seed.ts
 *
 * Exit code 0 = safe to `npm run seed`; 1 = errors printed below.
 */
import { seedData } from './seed-data';
import { ROLE_PERMISSIONS } from '../src/auth/constants/role-permissions';
import { Permission } from '../src/auth/permission.enum';
import type { RoleType } from '@prisma/client';

const errors: string[] = [];
const warnings: string[] = [];

const districtIds = new Set(seedData.districts.map((d) => d.id));
const institutionIds = new Set(seedData.institutions.map((i) => i.id));
const userIds = new Set(seedData.users.map((u) => u.id));

// ── 1. Duplicate ids ────────────────────────────────────────────────────
function dupCheck(label: string, items: { id: string }[]) {
  const seen = new Set<string>();
  for (const it of items) {
    if (seen.has(it.id)) errors.push(`duplicate ${label} id: '${it.id}'`);
    seen.add(it.id);
  }
}
dupCheck('district', seedData.districts);
dupCheck('institution', seedData.institutions);
dupCheck('user', seedData.users);
dupCheck('userRole', seedData.userRoles);

{
  const seen = new Set<string>();
  for (const p of seedData.userPermissions) {
    const key = `${p.userId} :: ${p.permission}`;
    if (seen.has(key)) errors.push(`duplicate userPermission: ${key}`);
    seen.add(key);
  }
}

// ── 2. Institutions → districts ─────────────────────────────────────────
for (const inst of seedData.institutions) {
  if (inst.districtId && !districtIds.has(inst.districtId)) {
    errors.push(
      `institution '${inst.id}': districtId '${inst.districtId}' does not exist in districts`,
    );
  }
}

// ── 3. Users → institutions, unique username/email ──────────────────────
{
  const usernames = new Set<string>();
  const emails = new Set<string>();
  for (const u of seedData.users) {
    if (u.institutionId && !institutionIds.has(u.institutionId)) {
      errors.push(
        `user '${u.id}': institutionId '${u.institutionId}' does not exist in institutions`,
      );
    }
    if (usernames.has(u.username)) errors.push(`duplicate username: '${u.username}'`);
    usernames.add(u.username);
    if (u.email) {
      if (emails.has(u.email)) errors.push(`duplicate email: '${u.email}'`);
      emails.add(u.email);
    }
  }
}

// ── 4. userRoles: user/granter/scope references + role validity ─────────
for (const r of seedData.userRoles) {
  if (!userIds.has(r.userId)) {
    errors.push(`userRole '${r.id}': userId '${r.userId}' does not exist in users`);
  }
  if (r.assignedById && !userIds.has(r.assignedById)) {
    errors.push(
      `userRole '${r.id}': assignedById '${r.assignedById}' does not exist in users`,
    );
  }
  if (!(r.role in ROLE_PERMISSIONS)) {
    errors.push(`userRole '${r.id}': role '${r.role}' is not a key of ROLE_PERMISSIONS`);
  }
  if (r.scopeType === 'RDHS') {
    if (!r.scopeId || !districtIds.has(r.scopeId)) {
      errors.push(
        `userRole '${r.id}': scopeType RDHS needs scopeId in districts (got '${r.scopeId}')`,
      );
    }
  } else if (r.scopeType === 'INSTITUTE') {
    if (!r.scopeId || !institutionIds.has(r.scopeId)) {
      errors.push(
        `userRole '${r.id}': scopeType INSTITUTE needs scopeId in institutions (got '${r.scopeId}')`,
      );
    }
  } else if (r.scopeType === 'PDHS') {
    if (r.scopeId) {
      errors.push(`userRole '${r.id}': scopeType PDHS must have scopeId null`);
    }
  } else {
    errors.push(`userRole '${r.id}': unknown scopeType '${r.scopeType}'`);
  }
}

// ── 5. userPermissions: user/granter/permission validity ────────────────
const validPermissions = new Set<string>(Object.values(Permission));
for (const p of seedData.userPermissions) {
  if (!userIds.has(p.userId)) {
    errors.push(
      `userPermission '${p.id}': userId '${p.userId}' does not exist in users`,
    );
  }
  if (p.grantedById && !userIds.has(p.grantedById)) {
    errors.push(
      `userPermission '${p.id}': grantedById '${p.grantedById}' does not exist in users`,
    );
  }
  if (!validPermissions.has(p.permission)) {
    errors.push(
      `userPermission '${p.id}': '${p.permission}' is not in the Permission enum`,
    );
  }
}

// ── 6. Every role's default permissions are granted to the user ─────────
// Catches the classic manual-edit mistake: role changed in userRoles but
// the matching seedPermissions(...) call still uses the old role.
{
  const permsByUser = new Map<string, Set<string>>();
  for (const p of seedData.userPermissions) {
    const set = permsByUser.get(p.userId) ?? new Set<string>();
    set.add(p.permission);
    permsByUser.set(p.userId, set);
  }

  const rolesByUser = new Map<string, string[]>();
  for (const r of seedData.userRoles) {
    const list = rolesByUser.get(r.userId) ?? [];
    list.push(r.role);
    rolesByUser.set(r.userId, list);
  }

  for (const [userId, roles] of rolesByUser) {
    const granted = permsByUser.get(userId) ?? new Set<string>();
    const expected = new Set<string>();
    for (const role of roles) {
      for (const perm of ROLE_PERMISSIONS[role as RoleType] ?? []) {
        expected.add(perm);
      }
    }
    const missing = [...expected].filter((perm) => !granted.has(perm));
    if (missing.length > 0) {
      errors.push(
        `user '${userId}' (role${roles.length > 1 ? 's' : ''} ${roles.join(', ')}): ` +
          `missing ${missing.length} default permission(s): ${missing.slice(0, 6).join(', ')}` +
          `${missing.length > 6 ? ', …' : ''} — check its seedPermissions(...) call`,
      );
    }
  }

  // Users seeded with permissions but no role row (permissions drift on role change)
  for (const userId of permsByUser.keys()) {
    if (!rolesByUser.has(userId)) {
      warnings.push(`user '${userId}' has seeded permissions but no userRoles row`);
    }
  }
}

// ── Report ──────────────────────────────────────────────────────────────
console.log(
  `seed-data check: ${seedData.districts.length} districts, ` +
    `${seedData.institutions.length} institutions, ${seedData.users.length} users, ` +
    `${seedData.userRoles.length} roles, ${seedData.userPermissions.length} permissions`,
);

for (const w of warnings) console.warn(`  ⚠ ${w}`);

if (errors.length > 0) {
  console.error(`\n❌ ${errors.length} error(s):`);
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
}

console.log('✅ seed-data.ts is consistent — safe to npm run seed');
