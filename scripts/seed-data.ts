
import { Permission } from '../src/auth/permission.enum';
import { ROLE_PERMISSIONS } from '../src/auth/constants/role-permissions';
import { RoleType } from '@prisma/client';

// Default password for all seeded users: pdhs@123

// Hash generated with bcrypt saltRounds=10
const DEFAULT_PASSWORD_HASH = '$2b$10$guml/x4W4RiFVpSX0Y0q2ufbhxAOm60rqTmQbCGUgivHoAMzEYtwe'

// ─────────────────────────────────────────────
// ROLE PERMISSIONS (mirrors role-permissions.ts)
// ─────────────────────────────────────────────
/*const ROLE_PERMISSIONS = {
  SUPER_ADMIN_PDHS: [
    'INSTITUTE_VIEW','INSTITUTE_CREATE','INSTITUTE_UPDATE','INSTITUTE_DELETE',
    'INVENTORY_VIEW','INVENTORY_CREATE','INVENTORY_UPDATE','INVENTORY_DELETE',
    'EQUIPMENT_VIEW','EQUIPMENT_CREATE','EQUIPMENT_UPDATE','EQUIPMENT_ASSIGN','EQUIPMENT_DISPOSE','EQUIPMENT_DELETE',
    'REPAIR_REQUEST_VIEW','REPAIR_REQUEST_CREATE','REPAIR_REQUEST_UPDATE',
    'WORK_ORDER_VIEW','WORK_ORDER_ASSIGN','WORK_ORDER_COMPLETE',
    'PROCUREMENT_VIEW','PROCUREMENT_CREATE','PROCUREMENT_APPROVE',
    'USER_VIEW','USER_CREATE','USER_UPDATE','USER_DELETE',
    'PERMISSION_VIEW','PERMISSION_CREATE','PERMISSION_TEMPORARY_CREATE','PERMISSION_REMOVE',
    'AUDIT_VIEW'
  ],
  ADMIN_PDHS: [
    'INSTITUTE_VIEW','INSTITUTE_CREATE','INSTITUTE_UPDATE','INSTITUTE_DELETE',
    'INVENTORY_VIEW','INVENTORY_CREATE','INVENTORY_UPDATE',
    'EQUIPMENT_VIEW','EQUIPMENT_CREATE','EQUIPMENT_UPDATE','EQUIPMENT_ASSIGN','EQUIPMENT_DISPOSE',
    'REPAIR_REQUEST_VIEW','REPAIR_REQUEST_CREATE','REPAIR_REQUEST_UPDATE',
    'WORK_ORDER_VIEW','WORK_ORDER_ASSIGN','WORK_ORDER_COMPLETE',
    'PROCUREMENT_VIEW','PROCUREMENT_CREATE','PROCUREMENT_APPROVE',
    'USER_VIEW','USER_CREATE','USER_UPDATE',
    'PERMISSION_VIEW','PERMISSION_CREATE','PERMISSION_TEMPORARY_CREATE','PERMISSION_REMOVE',
    'AUDIT_VIEW'
  ],
  VIEWER_PDHS: [
    'INSTITUTE_VIEW','INVENTORY_VIEW','EQUIPMENT_VIEW',
    'REPAIR_REQUEST_VIEW','WORK_ORDER_VIEW','USER_VIEW','PERMISSION_VIEW',
    'AUDIT_VIEW'
  ],
  SUPER_ADMIN_RDHS: [
    'INSTITUTE_VIEW','INSTITUTE_CREATE','INSTITUTE_UPDATE','INSTITUTE_DELETE',
    'INVENTORY_VIEW',
    'EQUIPMENT_VIEW','EQUIPMENT_ASSIGN',
    'REPAIR_REQUEST_VIEW','REPAIR_REQUEST_CREATE','REPAIR_REQUEST_UPDATE',
    'WORK_ORDER_VIEW',
    'PROCUREMENT_VIEW',
    'USER_VIEW',
    'PERMISSION_VIEW','PERMISSION_TEMPORARY_CREATE','PERMISSION_REMOVE',
    'AUDIT_VIEW'
  ],
  ADMIN_RDHS: [
    'INSTITUTE_VIEW','INSTITUTE_CREATE','INSTITUTE_UPDATE',
    'INVENTORY_VIEW','INVENTORY_UPDATE',
    'EQUIPMENT_VIEW','EQUIPMENT_ASSIGN',
    'REPAIR_REQUEST_VIEW','WORK_ORDER_VIEW',
    'PROCUREMENT_VIEW',
    'PERMISSION_VIEW','PERMISSION_TEMPORARY_CREATE','PERMISSION_REMOVE',
    'AUDIT_VIEW'
  ],
  VIEWER_RDHS: [
    'INSTITUTE_VIEW','INVENTORY_VIEW','EQUIPMENT_VIEW',
    'REPAIR_REQUEST_VIEW','WORK_ORDER_VIEW','USER_VIEW','PERMISSION_VIEW',
    'AUDIT_VIEW'
  ],
  SUPER_ADMIN_INSTITUTE: [
    'INSTITUTE_VIEW','INSTITUTE_CREATE','INSTITUTE_UPDATE','INSTITUTE_DELETE',
    'INVENTORY_VIEW',
    'EQUIPMENT_VIEW','EQUIPMENT_ASSIGN',
    'REPAIR_REQUEST_VIEW','REPAIR_REQUEST_CREATE','REPAIR_REQUEST_UPDATE',
    'WORK_ORDER_VIEW',
    'PROCUREMENT_VIEW',
    'USER_VIEW',
    'PERMISSION_VIEW','PERMISSION_TEMPORARY_CREATE','PERMISSION_REMOVE',
    'AUDIT_VIEW'
  ],
  ADMIN_INSTITUTE: [
    'INSTITUTE_VIEW','INSTITUTE_CREATE','INSTITUTE_UPDATE',
    'INVENTORY_VIEW','INVENTORY_UPDATE',
    'EQUIPMENT_VIEW','EQUIPMENT_ASSIGN',
    'REPAIR_REQUEST_VIEW','WORK_ORDER_VIEW',
    'PROCUREMENT_VIEW',
    'PERMISSION_VIEW','PERMISSION_TEMPORARY_CREATE','PERMISSION_REMOVE',
    'AUDIT_VIEW'
  ],
  VIEWER_INSTITUTE: [
    'INSTITUTE_VIEW','INVENTORY_VIEW','EQUIPMENT_VIEW',
    'REPAIR_REQUEST_VIEW','WORK_ORDER_VIEW','USER_VIEW','PERMISSION_VIEW',
    'AUDIT_VIEW'
  ],

  STORE_KEEPER: [
    'INSTITUTE_VIEW',
    'INVENTORY_VIEW','INVENTORY_CREATE','INVENTORY_UPDATE','INVENTORY_DELETE',
    'EQUIPMENT_VIEW','EQUIPMENT_CREATE','EQUIPMENT_UPDATE','EQUIPMENT_ASSIGN',
    'REPAIR_REQUEST_VIEW','REPAIR_REQUEST_CREATE',
    'WORK_ORDER_VIEW',
  ],
  BIOMEDICAL_TECHNICIAN: [
    'INSTITUTE_VIEW',
    'INVENTORY_VIEW',
    'EQUIPMENT_VIEW',
    'WORK_ORDER_VIEW','WORK_ORDER_ASSIGN','WORK_ORDER_COMPLETE',
    'REPAIR_REQUEST_VIEW','REPAIR_REQUEST_UPDATE',
  ],
  PROCUREMENT_OFFICER: [
    'INSTITUTE_VIEW',
    'PROCUREMENT_VIEW','PROCUREMENT_CREATE',
    'INVENTORY_VIEW',
    'EQUIPMENT_VIEW'
  ],
  INSTITUTION_USER: [
    'INSTITUTE_VIEW','INVENTORY_VIEW','EQUIPMENT_VIEW',
    'REPAIR_REQUEST_VIEW','REPAIR_REQUEST_CREATE','REPAIR_REQUEST_UPDATE',
    'WORK_ORDER_VIEW',
  ]
}*/

// Helper: generate UserPermission rows for a user from their role
/*function seedPermissions(userId, role, grantedById) {
  const perms = ROLE_PERMISSIONS[role] || []
  
  return perms.map(permission => ({
    id: `up_${userId}_${permission}`,
    userId,
    permission,
    grantedById: grantedById || null,
    expiresAt: null,
    note: `Granted by ${role}`
  }))
}*/
function seedPermissions(
  userId: string,
  role: RoleType,
  grantedById,
) {
  const perms: Permission[] = ROLE_PERMISSIONS[role] ?? [];

  return perms.map(permission => ({
    id: `up_${userId}_${permission}`,
    userId,
    permission,                           // Permission enum value === DB string
    grantedById: grantedById ?? null,
    expiresAt: null,
    note: `Default grant for role ${role}`,
  }));
}

export const seedData = {

  // ─────────────────────────────────────────────
  // DISTRICTS
  // ─────────────────────────────────────────────
  districts: [
    { id: 'dist_rat', name: 'Rathnapura' },
    { id: 'dist_keg', name: 'Kegalle' }
  ],

  // ─────────────────────────────────────────────
  // INSTITUTIONS
  // ─────────────────────────────────────────────
  institutions: [
    { id: 'inst_pdhs', name: 'Sabaragamuwa PDHS Office', type: 'PDHS Office', active: true },
    { id: 'inst_rdhs_rat', name: 'Rathnapura RDHS Office', type: 'RDHS Office', districtId: 'dist_rat', active: true },
    { id: 'inst_rdhs_keg', name: 'Kegalle RDHS Office', type: 'RDHS Office', districtId: 'dist_keg', active: true },
    { id: 'inst_bh_rat', name: 'Rathnapura Base Hospital', type: 'Base Hospital', districtId: 'dist_rat', active: true },
    { id: 'inst_bh_keg', name: 'Kegalle Base Hospital', type: 'Base Hospital', districtId: 'dist_keg', active: true },
    { id: 'inst_dh_bal', name: 'Balangoda Base Hospital', type: 'Base Hospital', districtId: 'dist_rat', active: true },
    { id: 'inst_dh_kar', name: 'Karawanella Base Hospital', type: 'Base Hospital', districtId: 'dist_keg', active: true },
    { id: 'inst_pmcu_kal', name: 'Kalawana Base Hospital', type: 'Base Hospital', districtId: 'dist_rat', active: true },
    { id: 'inst_bh_kahawatta', name: 'Kahawatta Base Hospital', type: 'Base Hospital', districtId: 'dist_rat', active: true },
    { id: 'inst_bh_eheliyagoda', name: 'Eheliyagoda Base Hospital', type: 'Base Hospital', districtId: 'dist_rat', active: true },
    { id: 'inst_bh_kolonna', name: 'Kolonna Base Hospital', type: 'Base Hospital', districtId: 'dist_rat', active: true },
    { id: 'inst_bh_mawanalla', name: 'Mawanalla Base Hospital', type: 'Base Hospital', districtId: 'dist_keg', active: true },
    { id: 'inst_bh_warakapola', name: 'Warakapola Base Hospital', type: 'Base Hospital', districtId: 'dist_keg', active: true },
    { id: 'inst_moh_rat', name: 'MOH Office Rathnapura', type: 'MOH Office', districtId: 'dist_rat', active: true },
    { id: 'inst_clinic_std', name: 'STD Clinic Rathnapura', type: 'STD Clinic', districtId: 'dist_rat', active: true },
    { id: 'inst_rmsd_rat', name: 'RMSD Rathnapura', type: 'Regional Medical Supply Division (RMSD)', districtId: 'dist_rat', active: true }
  ],

  // ─────────────────────────────────────────────
  // USERS
  // ─────────────────────────────────────────────
  users: [
    {
      id: 'usr_admin',
      username: 'admin',
      fullName: 'YML Kumara (super_admin)',
      email: 'admin@pdhs.health.lk',
      passwordHash: DEFAULT_PASSWORD_HASH,
      mustChangePassword: true,
      active: true,
      institutionId: 'inst_pdhs'
    },
    {
      id: 'usr_super_admin',
      username: 'super_admin',
      fullName: 'Super Administrator',
      email: 'superadmin@pdhs.health.lk',
      passwordHash: DEFAULT_PASSWORD_HASH,
      mustChangePassword: true,
      active: false,
      institutionId: 'inst_pdhs'
    },
    {
      id: 'usr_tech1',
      username: 'tech_nuwan',
      fullName: 'Nuwan Perera (Technician)',
      email: 'nuwan.perera@pdhs.health.lk',
      passwordHash: DEFAULT_PASSWORD_HASH,
      mustChangePassword: true,
      active: false,
      institutionId: 'inst_pdhs'
    },
    {
      id: 'usr_proc1',
      username: 'proc_sajith',
      fullName: 'Sajith Bandara (Procurement)',
      email: 'sajith.bandara@pdhs.health.lk',
      passwordHash: DEFAULT_PASSWORD_HASH,
      mustChangePassword: true,
      active: false,
      institutionId: 'inst_pdhs'
    },
    {
      id: 'usr_store1',
      username: 'store_keeper',
      fullName: 'Kamal Rathnayake (Store Keeper)',
      email: 'kamal.r@pdhs.health.lk',
      passwordHash: DEFAULT_PASSWORD_HASH,
      mustChangePassword: true,
      active: false,
      institutionId: 'inst_pdhs'
    },
    {
      id: 'usr_viewer',
      username: 'pdhs_director',
      fullName: 'Dr. K. Pathirana (PDHS Director)',
      email: 'director@pdhs.health.lk',
      passwordHash: DEFAULT_PASSWORD_HASH,
      mustChangePassword: true,
      active: false,
      institutionId: 'inst_pdhs'
    },
    {
      id: 'usr_rdhs_rat',
      username: 'rdhs_rat',
      fullName: 'Mrs. D. Wickramasinghe (RDHS Rat)',
      email: 'rdhs.rat@health.lk',
      passwordHash: DEFAULT_PASSWORD_HASH,
      mustChangePassword: true,
      active: false,
      institutionId: 'inst_rdhs_rat'
    },
    {
      id: 'usr_rdhs_keg',
      username: 'rdhs_keg',
      fullName: 'Mr. S. Jayasena (RDHS Keg)',
      email: 'rdhs.keg@health.lk',
      passwordHash: DEFAULT_PASSWORD_HASH,
      mustChangePassword: true,
      active: false,
      institutionId: 'inst_rdhs_keg'
    },
    {
      id: 'usr_bh_rat',
      username: 'bh_rat_user',
      fullName: 'Dr. Saman Silva (Rathnapura BH)',
      email: 'saman.silva@bh-rat.health.lk',
      passwordHash: DEFAULT_PASSWORD_HASH,
      mustChangePassword: true,
      active: false,
      institutionId: 'inst_bh_rat'
    },
    {
      id: 'usr_dh_bal',
      username: 'dh_bal_user',
      fullName: 'Sister Priyanthi (Balangoda BH)',
      email: 'priyanthi@dh-bal.health.lk',
      passwordHash: DEFAULT_PASSWORD_HASH,
      mustChangePassword: true,
      active: false,
      institutionId: 'inst_dh_bal'
    },

    // ── Base Hospital review accounts (8 BHs × admin + user) ──
    // Demo credentials: username + pdhs@123, no forced password change.
    {
      id: 'usr_bh_balangoda_admin',
      username: 'balangoda_admin',
      fullName: 'Balangoda BH Admin',
      email: 'balangoda.admin@bh.health.lk',
      passwordHash: DEFAULT_PASSWORD_HASH,
      mustChangePassword: false,
      active: false,
      institutionId: 'inst_dh_bal'
    },
    {
      id: 'usr_bh_balangoda_user',
      username: 'balangoda_user',
      fullName: 'Balangoda BH User',
      email: 'balangoda.user@bh.health.lk',
      passwordHash: DEFAULT_PASSWORD_HASH,
      mustChangePassword: false,
      active: false,
      institutionId: 'inst_dh_bal'
    },
    {
      id: 'usr_bh_kahawatta_admin',
      username: 'kahawatta_admin',
      fullName: 'Kahawatta BH Admin',
      email: 'kahawatta.admin@bh.health.lk',
      passwordHash: DEFAULT_PASSWORD_HASH,
      mustChangePassword: false,
      active: false,
      institutionId: 'inst_bh_kahawatta'
    },
    {
      id: 'usr_bh_kahawatta_user',
      username: 'kahawatta_user',
      fullName: 'Kahawatta BH User',
      email: 'kahawatta.user@bh.health.lk',
      passwordHash: DEFAULT_PASSWORD_HASH,
      mustChangePassword: false,
      active: false,
      institutionId: 'inst_bh_kahawatta'
    },
    {
      id: 'usr_bh_kalawana_admin',
      username: 'kalawana_admin',
      fullName: 'Kalawana BH Admin',
      email: 'kalawana.admin@bh.health.lk',
      passwordHash: DEFAULT_PASSWORD_HASH,
      mustChangePassword: false,
      active: false,
      institutionId: 'inst_pmcu_kal'
    },
    {
      id: 'usr_bh_kalawana_user',
      username: 'kalawana_user',
      fullName: 'Kalawana BH User',
      email: 'kalawana.user@bh.health.lk',
      passwordHash: DEFAULT_PASSWORD_HASH,
      mustChangePassword: false,
      active: false,
      institutionId: 'inst_pmcu_kal'
    },
    {
      id: 'usr_bh_eheliyagoda_admin',
      username: 'eheliyagoda_admin',
      fullName: 'Eheliyagoda BH Admin',
      email: 'eheliyagoda.admin@bh.health.lk',
      passwordHash: DEFAULT_PASSWORD_HASH,
      mustChangePassword: false,
      active: false,
      institutionId: 'inst_bh_eheliyagoda'
    },
    {
      id: 'usr_bh_eheliyagoda_user',
      username: 'eheliyagoda_user',
      fullName: 'Eheliyagoda BH User',
      email: 'eheliyagoda.user@bh.health.lk',
      passwordHash: DEFAULT_PASSWORD_HASH,
      mustChangePassword: false,
      active: false,
      institutionId: 'inst_bh_eheliyagoda'
    },
    {
      id: 'usr_bh_kolonna_admin',
      username: 'kolonna_admin',
      fullName: 'Kolonna BH Admin',
      email: 'kolonna.admin@bh.health.lk',
      passwordHash: DEFAULT_PASSWORD_HASH,
      mustChangePassword: false,
      active: false,
      institutionId: 'inst_bh_kolonna'
    },
    {
      id: 'usr_bh_kolonna_user',
      username: 'kolonna_user',
      fullName: 'Kolonna BH User',
      email: 'kolonna.user@bh.health.lk',
      passwordHash: DEFAULT_PASSWORD_HASH,
      mustChangePassword: false,
      active: false,
      institutionId: 'inst_bh_kolonna'
    },
    {
      id: 'usr_bh_mawanalla_admin',
      username: 'mawanalla_admin',
      fullName: 'Mawanalla BH Admin',
      email: 'mawanalla.admin@bh.health.lk',
      passwordHash: DEFAULT_PASSWORD_HASH,
      mustChangePassword: false,
      active: false,
      institutionId: 'inst_bh_mawanalla'
    },
    {
      id: 'usr_bh_mawanalla_user',
      username: 'mawanalla_user',
      fullName: 'Mawanalla BH User',
      email: 'mawanalla.user@bh.health.lk',
      passwordHash: DEFAULT_PASSWORD_HASH,
      mustChangePassword: false,
      active: false,
      institutionId: 'inst_bh_mawanalla'
    },
    {
      id: 'usr_bh_warakapola_admin',
      username: 'warakapola_admin',
      fullName: 'Warakapola BH Admin',
      email: 'warakapola.admin@bh.health.lk',
      passwordHash: DEFAULT_PASSWORD_HASH,
      mustChangePassword: false,
      active: false,
      institutionId: 'inst_bh_warakapola'
    },
    {
      id: 'usr_bh_warakapola_user',
      username: 'warakapola_user',
      fullName: 'Warakapola BH User',
      email: 'warakapola.user@bh.health.lk',
      passwordHash: DEFAULT_PASSWORD_HASH,
      mustChangePassword: false,
      active: false,
      institutionId: 'inst_bh_warakapola'
    },
    {
      id: 'usr_bh_karawanella_admin',
      username: 'karawanella_admin',
      fullName: 'Karawanella BH Admin',
      email: 'karawanella.admin@bh.health.lk',
      passwordHash: DEFAULT_PASSWORD_HASH,
      mustChangePassword: false,
      active: false,
      institutionId: 'inst_dh_kar'
    },
    {
      id: 'usr_bh_karawanella_user',
      username: 'karawanella_user',
      fullName: 'Karawanella BH User',
      email: 'karawanella.user@bh.health.lk',
      passwordHash: DEFAULT_PASSWORD_HASH,
      mustChangePassword: false,
      active: false,
      institutionId: 'inst_dh_kar'
    }
  ],

  // ─────────────────────────────────────────────
  // USER ROLES
  // scopeType: PDHS | RDHS | INSTITUTE
  // scopeId:
  //   PDHS      → null
  //   RDHS      → districtId
  //   INSTITUTE → institutionId
  // ─────────────────────────────────────────────
  userRoles: [
    // ── PDHS Level ──
    { id: 'ur_001', userId: 'usr_super_admin', role: 'SUPER_ADMIN_PDHS', scopeType: 'PDHS', scopeId: null, assignedById: 'usr_admin' },
    { id: 'ur_002', userId: 'usr_admin', role: 'SUPER_ADMIN_PDHS', scopeType: 'PDHS', scopeId: null, assignedById: null },
    { id: 'ur_003', userId: 'usr_viewer', role: 'VIEWER_PDHS', scopeType: 'PDHS', scopeId: null, assignedById: 'usr_super_admin' },
    { id: 'ur_004', userId: 'usr_tech1', role: 'BIOMEDICAL_TECHNICIAN', scopeType: 'PDHS', scopeId: null, assignedById: 'usr_admin' },
    { id: 'ur_005', userId: 'usr_proc1', role: 'PROCUREMENT_OFFICER', scopeType: 'PDHS', scopeId: null, assignedById: 'usr_admin' },
    { id: 'ur_006', userId: 'usr_store1', role: 'STORE_KEEPER', scopeType: 'PDHS', scopeId: null, assignedById: 'usr_admin' },
    // ── RDHS Level ──
    { id: 'ur_007', userId: 'usr_rdhs_rat', role: 'SUPER_ADMIN_RDHS', scopeType: 'RDHS', scopeId: 'dist_rat', assignedById: 'usr_super_admin' },
    { id: 'ur_008', userId: 'usr_rdhs_keg', role: 'ADMIN_RDHS', scopeType: 'RDHS', scopeId: 'dist_keg', assignedById: 'usr_super_admin' },
    // ── Institute Level ──
    { id: 'ur_009', userId: 'usr_bh_rat', role: 'INSTITUTION_USER', scopeType: 'INSTITUTE', scopeId: 'inst_bh_rat', assignedById: 'usr_rdhs_rat' },
    { id: 'ur_010', userId: 'usr_dh_bal', role: 'INSTITUTION_USER', scopeType: 'INSTITUTE', scopeId: 'inst_dh_bal', assignedById: 'usr_rdhs_rat' },
    // ── Base Hospital review accounts (8 BHs × admin + user) ──
    { id: 'ur_bh_balangoda_admin', userId: 'usr_bh_balangoda_admin', role: 'ADMIN_INSTITUTE', scopeType: 'INSTITUTE', scopeId: 'inst_dh_bal', assignedById: 'usr_super_admin' },
    { id: 'ur_bh_balangoda_user', userId: 'usr_bh_balangoda_user', role: 'INSTITUTION_USER', scopeType: 'INSTITUTE', scopeId: 'inst_dh_bal', assignedById: 'usr_super_admin' },
    { id: 'ur_bh_kahawatta_admin', userId: 'usr_bh_kahawatta_admin', role: 'ADMIN_INSTITUTE', scopeType: 'INSTITUTE', scopeId: 'inst_bh_kahawatta', assignedById: 'usr_super_admin' },
    { id: 'ur_bh_kahawatta_user', userId: 'usr_bh_kahawatta_user', role: 'INSTITUTION_USER', scopeType: 'INSTITUTE', scopeId: 'inst_bh_kahawatta', assignedById: 'usr_super_admin' },
    { id: 'ur_bh_kalawana_admin', userId: 'usr_bh_kalawana_admin', role: 'ADMIN_INSTITUTE', scopeType: 'INSTITUTE', scopeId: 'inst_pmcu_kal', assignedById: 'usr_super_admin' },
    { id: 'ur_bh_kalawana_user', userId: 'usr_bh_kalawana_user', role: 'INSTITUTION_USER', scopeType: 'INSTITUTE', scopeId: 'inst_pmcu_kal', assignedById: 'usr_super_admin' },
    { id: 'ur_bh_eheliyagoda_admin', userId: 'usr_bh_eheliyagoda_admin', role: 'ADMIN_INSTITUTE', scopeType: 'INSTITUTE', scopeId: 'inst_bh_eheliyagoda', assignedById: 'usr_super_admin' },
    { id: 'ur_bh_eheliyagoda_user', userId: 'usr_bh_eheliyagoda_user', role: 'INSTITUTION_USER', scopeType: 'INSTITUTE', scopeId: 'inst_bh_eheliyagoda', assignedById: 'usr_super_admin' },
    { id: 'ur_bh_kolonna_admin', userId: 'usr_bh_kolonna_admin', role: 'ADMIN_INSTITUTE', scopeType: 'INSTITUTE', scopeId: 'inst_bh_kolonna', assignedById: 'usr_super_admin' },
    { id: 'ur_bh_kolonna_user', userId: 'usr_bh_kolonna_user', role: 'INSTITUTION_USER', scopeType: 'INSTITUTE', scopeId: 'inst_bh_kolonna', assignedById: 'usr_super_admin' },
    { id: 'ur_bh_mawanalla_admin', userId: 'usr_bh_mawanalla_admin', role: 'ADMIN_INSTITUTE', scopeType: 'INSTITUTE', scopeId: 'inst_bh_mawanalla', assignedById: 'usr_super_admin' },
    { id: 'ur_bh_mawanalla_user', userId: 'usr_bh_mawanalla_user', role: 'INSTITUTION_USER', scopeType: 'INSTITUTE', scopeId: 'inst_bh_mawanalla', assignedById: 'usr_super_admin' },
    { id: 'ur_bh_warakapola_admin', userId: 'usr_bh_warakapola_admin', role: 'ADMIN_INSTITUTE', scopeType: 'INSTITUTE', scopeId: 'inst_bh_warakapola', assignedById: 'usr_super_admin' },
    { id: 'ur_bh_warakapola_user', userId: 'usr_bh_warakapola_user', role: 'INSTITUTION_USER', scopeType: 'INSTITUTE', scopeId: 'inst_bh_warakapola', assignedById: 'usr_super_admin' },
    { id: 'ur_bh_karawanella_admin', userId: 'usr_bh_karawanella_admin', role: 'ADMIN_INSTITUTE', scopeType: 'INSTITUTE', scopeId: 'inst_dh_kar', assignedById: 'usr_super_admin' },
    { id: 'ur_bh_karawanella_user', userId: 'usr_bh_karawanella_user', role: 'INSTITUTION_USER', scopeType: 'INSTITUTE', scopeId: 'inst_dh_kar', assignedById: 'usr_super_admin' }
  ],

  // ─────────────────────────────────────────────
  // USER PERMISSIONS
  // Seeded from each user's assigned role via ROLE_PERMISSIONS.
  // After seeding, admins can add/remove individual permissions
  // via the User Management UI. Temporary grants use expiresAt.
  // ─────────────────────────────────────────────

  userPermissions: [
    // usr_super_admin → SUPER_ADMIN_PDHS (all permissions, no granter)
    ...seedPermissions('usr_super_admin', RoleType.SUPER_ADMIN_PDHS, null),

    // usr_admin → SUPER_ADMIN_PDHS (ur_002 already assigns this role; the
    // permission set must match it, otherwise UI gates like AUTH_IMPERSONATE
    // ("View As") stay hidden for the only active account)
    ...seedPermissions('usr_admin', RoleType.SUPER_ADMIN_PDHS, 'usr_super_admin'),

    // usr_viewer → VIEWER_PDHS
    ...seedPermissions('usr_viewer', RoleType.VIEWER_PDHS, 'usr_super_admin'),

    // usr_tech1 → BIOMEDICAL_TECHNICIAN
    ...seedPermissions('usr_tech1', RoleType.BIOMEDICAL_TECHNICIAN, 'usr_super_admin'),

    // usr_proc1 → PROCUREMENT_OFFICER
    ...seedPermissions('usr_proc1', RoleType.PROCUREMENT_OFFICER, 'usr_super_admin'),

    // usr_store1 → STORE_KEEPER
    ...seedPermissions('usr_store1', RoleType.STORE_KEEPER, 'usr_super_admin'),

    // usr_rdhs_rat → SUPER_ADMIN_RDHS
    ...seedPermissions('usr_rdhs_rat', RoleType.SUPER_ADMIN_RDHS, 'usr_super_admin'),

    // usr_rdhs_keg → ADMIN_RDHS
    ...seedPermissions('usr_rdhs_keg', RoleType.ADMIN_RDHS, 'usr_super_admin'),

    // usr_bh_rat → INSTITUTION_USER
    ...seedPermissions('usr_bh_rat', RoleType.INSTITUTION_USER, 'usr_super_admin'),

    // usr_dh_bal → INSTITUTION_USER
    ...seedPermissions('usr_dh_bal', RoleType.INSTITUTION_USER, 'usr_super_admin'),

    // ── Base Hospital review accounts → role defaults ──
    ...seedPermissions('usr_bh_balangoda_admin', RoleType.ADMIN_INSTITUTE, 'usr_super_admin'),
    ...seedPermissions('usr_bh_balangoda_user', RoleType.INSTITUTION_USER, 'usr_super_admin'),
    ...seedPermissions('usr_bh_kahawatta_admin', RoleType.ADMIN_INSTITUTE, 'usr_super_admin'),
    ...seedPermissions('usr_bh_kahawatta_user', RoleType.INSTITUTION_USER, 'usr_super_admin'),
    ...seedPermissions('usr_bh_kalawana_admin', RoleType.ADMIN_INSTITUTE, 'usr_super_admin'),
    ...seedPermissions('usr_bh_kalawana_user', RoleType.INSTITUTION_USER, 'usr_super_admin'),
    ...seedPermissions('usr_bh_eheliyagoda_admin', RoleType.ADMIN_INSTITUTE, 'usr_super_admin'),
    ...seedPermissions('usr_bh_eheliyagoda_user', RoleType.INSTITUTION_USER, 'usr_super_admin'),
    ...seedPermissions('usr_bh_kolonna_admin', RoleType.ADMIN_INSTITUTE, 'usr_super_admin'),
    ...seedPermissions('usr_bh_kolonna_user', RoleType.INSTITUTION_USER, 'usr_super_admin'),
    ...seedPermissions('usr_bh_mawanalla_admin', RoleType.ADMIN_INSTITUTE, 'usr_super_admin'),
    ...seedPermissions('usr_bh_mawanalla_user', RoleType.INSTITUTION_USER, 'usr_super_admin'),
    ...seedPermissions('usr_bh_warakapola_admin', RoleType.ADMIN_INSTITUTE, 'usr_super_admin'),
    ...seedPermissions('usr_bh_warakapola_user', RoleType.INSTITUTION_USER, 'usr_super_admin'),
    ...seedPermissions('usr_bh_karawanella_admin', RoleType.ADMIN_INSTITUTE, 'usr_super_admin'),
    ...seedPermissions('usr_bh_karawanella_user', RoleType.INSTITUTION_USER, 'usr_super_admin'),
  ],

}
