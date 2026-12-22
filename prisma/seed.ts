import "dotenv/config"
import { PrismaClient, RoleType, ScopeType } from '@prisma/client'
import { Pool } from 'pg'
import { PrismaPg } from '@prisma/adapter-pg'
import { seedData } from "scripts/seed-data"

const pool = new Pool({ connectionString: process.env.DATABASE_URL })
const adapter = new PrismaPg(pool, { schema: 'pdhs' })
const prisma = new PrismaClient({ adapter })

async function main() {
  console.log('Starting seed...')


  // Seed Districts
  console.log('Seeding districts...')
  for (const district of seedData.districts) {
    await prisma.district.upsert({
      where: { id: district.id },
      update: district,
      create: district,
    })
  }

  // Seed Institutions
  console.log('Seeding institutions...')
  for (const institution of seedData.institutions) {
    await prisma.institution.upsert({
      where: { id: institution.id },
      update: institution,
      create: institution,
    })
  }

  // Seed Users
  console.log('Seeding users...')
  for (const user of seedData.users) {
    await prisma.user.upsert({
      where: { id: user.id },
      update: user,
      create: user,
    })
  }

  // Seed Roles
  console.log('Seeding Roles...')
  for (const roles of seedData.userRoles) {
    /*await prisma.userRole.upsert({
      where: { id: roles.id },
      update: roles,
      create: roles,
    })*/
    await prisma.userRole.upsert({
      where: { id: roles.id },
      // Force Prisma to evaluate the role property correctly using an inline cast
      update: {
        ...roles, role: roles.role as RoleType,
        scopeType: roles.scopeType as ScopeType
      },
      create: {
        ...roles, role: roles.role as RoleType,
        scopeType: roles.scopeType as ScopeType
      },
    })
  }

  // Seed User Permission
  // Match on the natural key (userId, permission) instead of id — the DB may
  // hold rows with legacy ids (renamed permissions, sync:perms UUID rows).
  console.log('Seeding User Permissions...')
  for (const permission of seedData.userPermissions) {
    const existing = await prisma.userPermission.findFirst({
      where: { userId: permission.userId, permission: permission.permission },
    })
    if (existing) {
      await prisma.userPermission.update({
        where: { id: existing.id },
        data: permission,
      })
    } else {
      await prisma.userPermission.create({ data: permission })
    }
  }

  console.log('Seeding completed successfully!')
}

main()
  .then(async () => {
    await prisma.$disconnect()
    await pool.end()
    process.exit(0)
  })
  .catch(async (error) => {
    console.error('❌ Seed failed:', error)
    await prisma.$disconnect()
    await pool.end()
    process.exit(1)
  })
