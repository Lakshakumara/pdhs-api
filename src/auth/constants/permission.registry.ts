export const PERMISSIONS = {
  // Institutions
  INSTITUTE_VIEW: {
    group: 'Institutions',
    label: 'View Institutions',
    description: 'Can view institution list and details',
    icon: 'pi-building',
    action: 'view',
  },
  INSTITUTE_CREATE: {
    group: 'Institutions',
    label: 'Create Institution',
    description: 'Can create new institution',
    icon: 'pi-building',
    action: 'create',
  },
  INSTITUTE_UPDATE: {
    group: 'Institutions',
    label: 'Update Institution',
    description: 'Can update institution info',
    icon: 'pi-building',
    action: 'update',
  },
  INSTITUTE_DELETE: {
    group: 'Institutions',
    label: 'Delete Institution',
    description: 'Can delete / deactivate institution',
    icon: 'pi-building',
    action: 'delete',
  },

  // Institution stations (sub-locations: Ward 1, OPD, Theater, …)
  STATION_VIEW: {
    group: 'Institutions',
    label: 'View Stations',
    description: 'Can view the stations of an institution',
    icon: 'pi-map-marker',
    action: 'view',
  },
  STATION_CREATE: {
    group: 'Institutions',
    label: 'Create Station',
    description: 'Can add a station to an institution',
    icon: 'pi-map-marker',
    action: 'create',
  },
  STATION_UPDATE: {
    group: 'Institutions',
    label: 'Update Station',
    description: 'Can rename / activate / deactivate a station',
    icon: 'pi-map-marker',
    action: 'update',
  },
  STATION_DELETE: {
    group: 'Institutions',
    label: 'Delete Station',
    description: 'Can delete / deactivate a station',
    icon: 'pi-map-marker',
    action: 'delete',
  },

  // Districts (system configuration — admin panel)
  DISTRICT_VIEW: {
    group: 'Districts',
    label: 'View Districts',
    description: 'Can view the district list in the admin panel',
    icon: 'pi-map',
    action: 'view',
  },
  DISTRICT_CREATE: {
    group: 'Districts',
    label: 'Create District',
    description: 'Can add a new district',
    icon: 'pi-map',
    action: 'create',
  },
  DISTRICT_UPDATE: {
    group: 'Districts',
    label: 'Update District',
    description: 'Can rename a district',
    icon: 'pi-map',
    action: 'update',
  },
  DISTRICT_DELETE: {
    group: 'Districts',
    label: 'Delete District',
    description: 'Can delete a district that has no linked institutions',
    icon: 'pi-map',
    action: 'delete',
  },

  // Inventory
  INVENTORY_VIEW: {
    group: 'Inventory',
    label: 'View Inventory',
    description: 'View inventory items',
    icon: 'pi-warehouse',
    action: 'view',
  },
  INVENTORY_CREATE: {
    group: 'Inventory',
    label: 'Create Inventory',
    description: 'Add new inventory items',
    icon: 'pi-warehouse',
    action: 'create',
  },
  INVENTORY_UPDATE: {
    group: 'Inventory',
    label: 'Update Inventory',
    description: 'Update inventory stock/details',
    icon: 'pi-warehouse',
    action: 'update',
  },
  INVENTORY_DELETE: {
    group: 'Inventory',
    label: 'Delete Inventory',
    description: 'Delete inventory items',
    icon: 'pi-warehouse',
    action: 'delete',
  },

  // Equipment
  EQUIPMENT_VIEW: {
    group: 'Equipment',
    label: 'View Equipment',
    description: 'View biomedical equipment',
    icon: 'pi-box',
    action: 'view',
  },
  EQUIPMENT_CREATE: {
    group: 'Equipment',
    label: 'Create Equipment',
    description: 'Register new equipment',
    icon: 'pi-box',
    action: 'create',
  },
  EQUIPMENT_UPDATE: {
    group: 'Equipment',
    label: 'Update Equipment',
    description: 'Update equipment details',
    icon: 'pi-box',
    action: 'update',
  },
  EQUIPMENT_ASSIGN: {
    group: 'Equipment',
    label: 'Assign Equipment',
    description: 'Assign equipment to institution/department',
    icon: 'pi-box',
    action: 'assign',
  },
  EQUIPMENT_DISPOSE: {
    group: 'Equipment',
    label: 'Dispose Equipment',
    description: 'Mark equipment as disposed/condemned',
    icon: 'pi-box',
    action: 'dispose',
  },
  EQUIPMENT_DELETE: {
    group: 'Equipment',
    label: 'Delete Equipment',
    description: 'Delete equipment record',
    icon: 'pi-box',
    action: 'delete',
  },
  EQUIPMENT_SET_STATION: {
    group: 'Equipment',
    label: 'Set Equipment Station',
    description:
      'Set / change / clear the station (Ward, OPD, …) where equipment is installed',
    icon: 'pi-map-marker',
    action: 'update',
  },

  // Repairs
  REPAIR_REQUEST_VIEW: {
    group: 'Repairs',
    label: 'View Repair Requests',
    description: 'View repair requests',
    icon: 'pi-wrench',
    action: 'view',
  },
  REPAIR_REQUEST_CREATE: {
    group: 'Repairs',
    label: 'Create Repair Request',
    description: 'Create new repair request',
    icon: 'pi-wrench',
    action: 'create',
  },
  REPAIR_REQUEST_UPDATE: {
    group: 'Repairs',
    label: 'Update Repair Request',
    description: 'Update repair request status/details',
    icon: 'pi-wrench',
    action: 'update',
  },
  REPAIR_REQUEST_APPROVE_MS: {
    group: 'Repairs',
    label: 'MS Repair Request Approval',
    description: 'Medical Superintendent approves the repair request',
    icon: 'pi-check-circle',
    action: 'approve',
  },
  REPAIR_REQUEST_APPROVE_RDHS: {
    group: 'Repairs',
    label: 'RDHS Repair Request Approval',
    description:
      'Regional Director of Health Services approves the repair request',
    icon: 'pi-check-circle',
    action: 'approve',
  },
  REPAIR_REQUEST_APPROVE_PDHS: {
    group: 'Repairs',
    label: 'PDHS Repair Request Approval',
    description:
      'Provincial Director of Health Services approves the repair request',
    icon: 'pi-check-circle',
    action: 'approve',
  },

  // Work Orders - this is where you were missing 2
  WORK_ORDER_VIEW: {
    group: 'Work Orders',
    label: 'View Work Orders',
    description: 'View work orders',
    icon: 'pi-clipboard',
    action: 'view',
  },
  WORK_ORDER_ASSIGN: {
    group: 'Work Orders',
    label: 'Assign Work Order',
    description: 'Assign work order to technician',
    icon: 'pi-clipboard',
    action: 'assign',
  },
  WORK_ORDER_COMPLETE: {
    group: 'Work Orders',
    label: 'Complete Work Order',
    description: 'Mark work order as completed',
    icon: 'pi-clipboard',
    action: 'complete',
  },
  WORK_ORDER_ESCALATE_VENDOR: {
    group: 'Work Orders',
    label: 'Escalate to Vendor',
    description: 'Technician escalates to vendor',
    icon: 'pi-clipboard',
    action: 'escalate',
  },
  WORK_ORDER_VERIFY: {
    group: 'Work Orders',
    label: 'Verify Work Order',
    description: 'Verify completed work',
    icon: 'pi-clipboard',
    action: 'verify',
  },
  REPAIR_FEEDBACK: {
    group: 'Work Orders',
    label: 'Repair Review Feedback',
    description: 'End user submits repair review (OK / not OK)',
    icon: 'pi-clipboard',
    action: 'feedback',
  },

  // Payment Process
  PAYMENT_RECORD: {
    group: 'Payment Process',
    label: 'Record Repair Payment',
    description: 'Record payment comment after successful repair review',
    icon: 'pi-credit-card',
    action: 'payment',
  },
  PAYMENT_APPROVE_MS: {
    group: 'Payment Process',
    label: 'MS Payment Approval',
    description: 'Medical Superintendent approves the repair payment',
    icon: 'pi-check-circle',
    action: 'approve',
  },
  PAYMENT_APPROVE_RDHS: {
    group: 'Payment Process',
    label: 'RDHS Payment Approval',
    description:
      'Regional Director of Health Services approves the repair payment',
    icon: 'pi-check-circle',
    action: 'approve',
  },
  PAYMENT_APPROVE_PDHS: {
    group: 'Payment Process',
    label: 'PDHS Payment Approval',
    description:
      'Provincial Director of Health Services approves and releases the repair payment',
    icon: 'pi-check-circle',
    action: 'approve',
  },

  // Supplier
  SUPPLIER_VIEW: {
    group: 'Supplier',
    label: 'View Supplier',
    description: 'Can view Supplier list and details',
    icon: 'pi-cart',
    action: 'view',
  },
  SUPPLIER_CREATE: {
    group: 'Supplier',
    label: 'Create Supplier',
    description: 'Can create new Supplier',
    icon: 'pi-cart',
    action: 'create',
  },
  SUPPLIER_UPDATE: {
    group: 'Supplier',
    label: 'Update Supplier',
    description: 'Can update Supplier info',
    icon: 'pi-cart',
    action: 'update',
  },
  SUPPLIER_DELETE: {
    group: 'Supplier',
    label: 'Delete Supplier',
    description: 'Can delete / deactivate Supplier',
    icon: 'pi-cart',
    action: 'delete',
  },

  // Procurement
  PROCUREMENT_VIEW: {
    group: 'Procurement',
    label: 'View Procurement',
    description: 'View procurement requests',
    icon: 'pi-shopping-cart',
    action: 'view',
  },
  PROCUREMENT_CREATE: {
    group: 'Procurement',
    label: 'Create Procurement',
    description: 'Create procurement request',
    icon: 'pi-shopping-cart',
    action: 'create',
  },
  PROCUREMENT_APPROVE: {
    group: 'Procurement',
    label: 'Approve Procurement',
    description: 'Approve/reject procurement',
    icon: 'pi-shopping-cart',
    action: 'approve',
  },

  // Users
  USER_VIEW: {
    group: 'Users',
    label: 'View Users',
    description: 'View users',
    icon: 'pi-users',
    action: 'view',
  },
  USER_CREATE: {
    group: 'Users',
    label: 'Create User',
    description: 'Create new user',
    icon: 'pi-users',
    action: 'create',
  },
  USER_UPDATE: {
    group: 'Users',
    label: 'Update User',
    description: 'Update user details/roles',
    icon: 'pi-users',
    action: 'update',
  },
  USER_DELETE: {
    group: 'Users',
    label: 'Delete User',
    description: 'Delete/deactivate user',
    icon: 'pi-users',
    action: 'delete',
  },

  // Permission Management
  PERMISSION_VIEW: {
    group: 'Permission',
    label: 'View Permissions',
    description: 'View assigned permissions',
    icon: 'pi-key',
    action: 'view',
  },
  PERMISSION_CREATE: {
    group: 'Permission',
    label: 'Grant Permission',
    description: 'Grant permanent permission',
    icon: 'pi-key',
    action: 'create',
  },
  PERMISSION_CREATE_TEMPORARY: {
    group: 'Permission',
    label: 'Grant Temporary Permission',
    description: 'Grant time-boxed permission',
    icon: 'pi-key',
    action: 'create_temporary',
  },
  PERMISSION_REMOVE: {
    group: 'Permission',
    label: 'Remove Permission',
    description: 'Revoke permission',
    icon: 'pi-key',
    action: 'remove',
  },

  // Audit
  AUDIT_VIEW: {
    group: 'Audit',
    label: 'View Audit Logs',
    description: 'View system audit trail',
    icon: 'pi-history',
    action: 'view',
  },

  // Authentication / developer-support tooling
  AUTH_IMPERSONATE: {
    group: 'Authentication',
    label: 'Impersonate Users ("View As")',
    description:
      'Start a temporary audited session as another user for troubleshooting',
    icon: 'pi-eye',
    action: 'impersonate',
  },
} as const;

// --- Derived types - don't edit below ---
export type Permission = keyof typeof PERMISSIONS;
export const ALL_PERMISSIONS = Object.keys(PERMISSIONS) as Permission[];

// Const object mirroring the keys — gives `Permission.X` value access while
// `Permission` (type) stays the union above. permission.enum.ts re-exports
// this so existing `import { Permission } from '.../permission.enum'` sites
// keep working. NEVER hand-edit entries: add them to PERMISSIONS above.
export const Permission = Object.fromEntries(
  Object.keys(PERMISSIONS).map((k) => [k, k]),
) as { [K in keyof typeof PERMISSIONS]: K };

export const PERMISSION_GROUPS = Object.values(PERMISSIONS).reduce(
  (acc, curr, idx) => {
    const key = Object.keys(PERMISSIONS)[idx] as Permission;
    const groupName = curr.group;
    let g = acc.find((x) => x.group === groupName);
    if (!g) {
      g = {
        group: groupName,
        icon: curr.icon,
        permissions: [] as Permission[],
      };
      acc.push(g);
    }
    g.permissions.push(key);
    return acc;
  },
  [] as { group: string; icon: string; permissions: Permission[] }[],
);
