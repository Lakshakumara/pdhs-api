import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { ScopeService } from '../../auth/scope.service';
import { PrismaQueryBuilder } from '../../prisma/prisma-query-builder';
import { JwtRoleClaim } from '../../auth/jwt-payload.interface';
import { IdService, ID_PREFIXES } from '../../shared/id/id.service';
import {
  CreateEquipmentDto,
  QueryEquipmentDto,
  UpdateEquipmentDto,
} from './dto/equipment.dto';
import { AuditContext } from '../../common/utils/audit-context.util';
import { AuditService } from '../audit/audit.service';

@Injectable()
export class EquipmentService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly scopeService: ScopeService,
    private readonly queryBuilder: PrismaQueryBuilder,
    private readonly idService: IdService,
    private readonly auditService: AuditService,
  ) {}

  // ── QUERY ─────────────────────────────────────────────────────────
  async findEquipment(activeRole: JwtRoleClaim, query: QueryEquipmentDto) {
    const scopeWhere = this.scopeService.equipmentWhere(activeRole);

    const { where, skip, take, page, size } = this.queryBuilder.build(
      query,
      scopeWhere,
      ['name', 'serialNumber', 'modelNumber', 'type'],
      [
        'category',
        'status',
        'assignedInstitutionId',
        'supplierId',
        'stationId',
      ],
    );

    const [items, total] = await Promise.all([
      this.prisma.equipment.findMany({
        where,
        skip,
        take,
        include: {
          assignedInstitution: true,
          station: { select: { id: true, name: true } },
          spareParts: true,
          servicePlan: true,
          supplier: {
            select: {
              id: true,
              name: true,
              phone: true,
              email: true,
              contactPhone: true,
              contactEmail: true,
              rating: true,
              contactPerson: true,
            },
          },
        },
        orderBy: { name: 'asc' },
      }),
      this.prisma.equipment.count({ where }),
    ]);
    return {
      items,
      page,
      size,
      total,
      totalPages: Math.ceil(total / size),
    };
  }

  // ── DISTINCT EQUIPMENT TYPES (for editable combobox) ──────────────
  async findEquipmentTypes(search?: string): Promise<string[]> {
    const trimmed = search?.trim();
    const rows = await this.prisma.equipment.findMany({
      where: {
        type: {
          not: null,
          ...(trimmed ? { contains: trimmed, mode: 'insensitive' } : {}),
        },
      },
      distinct: ['type'],
      select: { type: true },
      orderBy: { type: 'asc' },
    });

    const seen = new Map<string, string>();
    for (const row of rows) {
      const value = row.type?.trim();
      if (!value) continue;
      const key = value.toLowerCase();
      if (!seen.has(key)) seen.set(key, value);
    }
    return Array.from(seen.values());
  }

  // ── CREATE ────────────────────────────────────────────────────────
  async addEquipment(
    activeRole: JwtRoleClaim,
    data: CreateEquipmentDto,
    ctx?: AuditContext,
  ) {
    const {
      spareParts,
      servicePlan,
      assignedInstitutionId,
      supplierId,
      stationId,
      ...equipmentData
    } = data;

    await this.validateStation(stationId, assignedInstitutionId);
    if (equipmentData.status === 'Assigned' && !stationId) {
      throw new BadRequestException(
        'Station is required for equipment assigned to an institution',
      );
    }

    let resolvedSupplierName = equipmentData.supplierName;
    if (supplierId && !resolvedSupplierName) {
      const sup = await this.prisma.supplier.findUnique({
        where: { id: supplierId },
        select: { name: true },
      });
      if (sup) resolvedSupplierName = sup.name;
    }

    const normalizedType =
      equipmentData.type !== undefined
        ? equipmentData.type?.trim() || null
        : undefined;

    const equipment = await this.prisma.equipment.create({
      data: {
        ...equipmentData,
        ...(normalizedType !== undefined ? { type: normalizedType } : {}),
        supplierName: resolvedSupplierName,
        assignedInstitution: assignedInstitutionId
          ? { connect: { id: assignedInstitutionId } }
          : undefined,
        station: stationId ? { connect: { id: stationId } } : undefined,
        supplier: supplierId ? { connect: { id: supplierId } } : undefined,
        spareParts: spareParts?.length ? { create: spareParts } : undefined,
        servicePlan: servicePlan ? { create: servicePlan } : undefined,
      },
      include: {
        assignedInstitution: true,
        station: true,
        supplier: true,
        spareParts: true,
        servicePlan: true,
      },
    });

    if (ctx) {
      await this.auditService.log(ctx, {
        action: 'CREATE',
        entityName: 'Equipment',
        recordId: equipment.id,
        description: `Created equipment "${equipment.name}" (${equipment.serialNumber ?? 'no serial'})`,
        institutionId: equipment.assignedInstitutionId ?? undefined,
        metadata: stationId ? { stationId } : undefined,
      });
    }

    return equipment;
  }

  /** station must exist and belong to the equipment's institution */
  private async validateStation(
    stationId?: string | null,
    institutionId?: string | null,
  ) {
    if (!stationId) return;
    if (!institutionId) {
      throw new BadRequestException(
        'Select the institution before choosing a station',
      );
    }
    const station = await this.prisma.station.findUnique({
      where: { id: stationId },
    });
    if (!station) throw new NotFoundException('Station not found');
    if (station.institutionId !== institutionId) {
      throw new BadRequestException(
        'Station belongs to a different institution',
      );
    }
  }

  // ── UPDATE ────────────────────────────────────────────────────────
  async updateEquipment(
    activeRole: JwtRoleClaim,
    id: string,
    data: UpdateEquipmentDto,
    ctx?: AuditContext,
  ) {
    const {
      spareParts,
      servicePlan,
      assignedInstitutionId,
      supplierId,
      ...equipmentData
    } = data;

    // moving the equipment to another institution invalidates its station
    let clearStation = false;
    if (assignedInstitutionId !== undefined) {
      const current = await this.prisma.equipment.findUnique({
        where: { id },
        select: { assignedInstitutionId: true },
      });
      if (!current) throw new NotFoundException('Equipment not found');
      clearStation = current.assignedInstitutionId !== assignedInstitutionId;
    }

    let resolvedSupplierName = equipmentData.supplierName;
    if (supplierId && !resolvedSupplierName) {
      const sup = await this.prisma.supplier.findUnique({
        where: { id: supplierId },
        select: { name: true },
      });
      if (sup) resolvedSupplierName = sup.name;
    }

    const normalizedType =
      equipmentData.type !== undefined
        ? equipmentData.type?.trim() || null
        : undefined;

    const updated = await this.prisma.equipment.update({
      where: { id },
      data: {
        ...equipmentData,
        ...(normalizedType !== undefined ? { type: normalizedType } : {}),
        ...(clearStation ? { station: { disconnect: true } } : {}),
        ...(resolvedSupplierName !== undefined
          ? { supplierName: resolvedSupplierName }
          : {}),
        assignedInstitution:
          assignedInstitutionId !== undefined
            ? assignedInstitutionId
              ? { connect: { id: assignedInstitutionId } }
              : { disconnect: true }
            : undefined,
        supplier:
          supplierId !== undefined
            ? supplierId
              ? { connect: { id: supplierId } }
              : { disconnect: true }
            : undefined,
        spareParts: spareParts
          ? { deleteMany: {}, create: spareParts }
          : undefined,
        servicePlan: servicePlan
          ? { upsert: { create: servicePlan, update: servicePlan } }
          : undefined,
      },
      include: {
        assignedInstitution: true,
        station: true,
        supplier: true,
        spareParts: true,
        servicePlan: true,
      },
    });

    if (ctx) {
      await this.auditService.log(ctx, {
        action: 'UPDATE',
        entityName: 'Equipment',
        recordId: updated.id,
        description: `Updated equipment "${updated.name}"`,
        institutionId: updated.assignedInstitutionId ?? undefined,
      });
    }

    return updated;
  }

  // ── ASSIGN ────────────────────────────────────────────────────────
  async assignEquipment(
    activeRole: JwtRoleClaim,
    equipmentId: string,
    toInstitutionId: string,
    toEntity: 'RDHS' | 'Institution',
    quantity: number,
    stationId: string,
    ctx?: AuditContext,
  ) {
    const equipment = await this.prisma.equipment.findUnique({
      where: { id: equipmentId },
      include: { assignedInstitution: true },
    });
    if (!equipment) throw new NotFoundException('Equipment not found');

    const institution = await this.prisma.institution.findUnique({
      where: { id: toInstitutionId },
    });
    if (!institution) throw new NotFoundException('Institution not found');

    if (!stationId) {
      throw new BadRequestException(
        'Station is required when assigning equipment to an institution',
      );
    }
    const station = await this.prisma.station.findUnique({
      where: { id: stationId },
    });
    if (!station) throw new NotFoundException('Station not found');
    if (station.institutionId !== toInstitutionId) {
      throw new BadRequestException(
        'Station belongs to a different institution',
      );
    }

    const fromEntity = equipment.status === 'PDHS Store' ? 'PDHS' : 'RDHS';
    const assignmentId = await this.idService.generate(ID_PREFIXES.ASSIGNMENT);

    const assignment = await this.prisma.assignment.create({
      data: {
        id: assignmentId,
        equipmentId,
        fromEntity,
        toEntity,
        toEntityId: toInstitutionId,
        quantity,
        assignmentDate: new Date(),
        status: 'Acknowledged',
      },
    });

    await this.prisma.equipment.update({
      where: { id: equipmentId },
      data: {
        status: 'Assigned',
        assignedInstitutionId: toInstitutionId,
        stationId,
      },
    });

    if (ctx) {
      await this.auditService.log(ctx, {
        action: 'ASSIGN',
        entityName: 'Equipment',
        recordId: equipmentId,
        description: `Assigned ${quantity} × "${equipment.name}" to ${toEntity} (${institution.name}) — station ${station.name}`,
        institutionId: toInstitutionId,
        metadata: {
          fromEntity,
          toEntity,
          toEntityId: toInstitutionId,
          quantity,
          assignmentId,
          stationId,
          stationName: station.name,
        },
      });
    }

    return assignment;
  }

  // ── SET STATION (Ward 1, OPD, …) ─────────────────────────────────
  async setEquipmentStation(
    activeRole: JwtRoleClaim,
    equipmentId: string,
    stationId: string | null,
    ctx?: AuditContext,
  ) {
    const equipment = await this.prisma.equipment.findUnique({
      where: { id: equipmentId },
    });
    if (!equipment) throw new NotFoundException('Equipment not found');

    // only equipment inside the caller's scope may be re-stationed
    const scopeWhere = this.scopeService.equipmentWhere(activeRole);
    const inScope = await this.prisma.equipment.count({
      where: { id: equipmentId, ...scopeWhere },
    });
    if (!inScope) {
      throw new ForbiddenException('Equipment is out of your scope');
    }

    if (stationId) {
      if (!equipment.assignedInstitutionId) {
        throw new BadRequestException(
          'Equipment is not assigned to an institution yet',
        );
      }
      await this.validateStation(stationId, equipment.assignedInstitutionId);
    }

    const updated = await this.prisma.equipment.update({
      where: { id: equipmentId },
      data: { stationId: stationId ?? null },
      include: {
        assignedInstitution: true,
        station: true,
        supplier: true,
        spareParts: true,
        servicePlan: true,
      },
    });

    if (ctx) {
      await this.auditService.log(ctx, {
        action: 'UPDATE',
        entityName: 'Equipment',
        recordId: equipmentId,
        description: stationId
          ? `Set station on "${equipment.name}"`
          : `Cleared station on "${equipment.name}"`,
        institutionId: equipment.assignedInstitutionId ?? undefined,
        metadata: {
          previousStationId: equipment.stationId,
          stationId: stationId ?? null,
        },
      });
    }

    return updated;
  }
}
