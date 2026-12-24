import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { ScopeService } from '../../auth/scope.service';
import { IdService, ID_PREFIXES } from '../../shared/id/id.service';
import { AuditService } from '../audit/audit.service';
import { AuditContext } from '../../common/utils/audit-context.util';
import { JwtRoleClaim } from '../../auth/jwt-payload.interface';
import {
  CreateInstituteDto,
  QueryInstituteDto,
  UpdateInstituteDto,
} from './dto/institute.dto';
import { CreateDistrictDto, UpdateDistrictDto } from './dto/district.dto';

@Injectable()
export class InstituteService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly scopeService: ScopeService,
    private readonly idService: IdService,
    private readonly auditService: AuditService,
  ) {}

  async findDistricts(activeRole?: JwtRoleClaim) {
    const include = { _count: { select: { institutions: true } } } as const;
    // scope: PDHS → all districts, RDHS → own district, INSTITUTE → own district
    if (activeRole?.scopeType === 'RDHS') {
      const id = this.scopeService.requireScopeId(activeRole);
      return this.prisma.district.findMany({
        where: { id },
        orderBy: { name: 'asc' },
        include,
      });
    }
    if (activeRole?.scopeType === 'INSTITUTE') {
      const inst = await this.prisma.institution.findUnique({
        where: { id: this.scopeService.requireScopeId(activeRole) },
        select: { districtId: true },
      });
      if (!inst?.districtId) return [];
      return this.prisma.district.findMany({
        where: { id: inst.districtId },
        orderBy: { name: 'asc' },
        include,
      });
    }
    return this.prisma.district.findMany({
      orderBy: { name: 'asc' },
      include,
    });
  }

  /** Distinct facility types actually used in the DB (scope-filtered). */
  async findInstituteTypes(activeRole?: JwtRoleClaim) {
    const scopeWhere = activeRole
      ? this.scopeService.instituteWhere(activeRole)
      : {};
    const rows = await this.prisma.institution.findMany({
      where: scopeWhere,
      distinct: ['type'],
      select: { type: true },
      orderBy: { type: 'asc' },
    });
    return rows.map((r) => r.type);
  }

  async findInstitutions(activeRole: JwtRoleClaim, query: QueryInstituteDto) {
    const scopeWhere = this.scopeService.instituteWhere(activeRole) as {
      id?: string;
      districtId?: string;
    };

    const where: any = { ...scopeWhere };

    const search = (query.search || query.name)?.trim();
    if (search) {
      where.name = { contains: search, mode: 'insensitive' };
    }

    if (query.type && query.type.trim()) {
      where.type = query.type.trim();
    }

    // district filter is PDHS-only — RDHS/INSTITUTE are already fixed to
    // their own scope and must not be able to widen it via this param
    if (
      query.districtId &&
      query.districtId.trim() &&
      !scopeWhere.districtId &&
      !scopeWhere.id
    ) {
      where.districtId = query.districtId.trim();
    }

    if (query.active !== undefined) {
      where.active = query.active;
    }

    const page = Number(query.page ?? 1);
    const size = Number(query.size ?? 10);
    const skip = (page - 1) * size;
    const take = size;
    const orderBy: any = query.sortBy
      ? { [query.sortBy]: query.sortOrder ?? 'asc' }
      : { name: 'asc' };

    const [items, total] = await Promise.all([
      this.prisma.institution.findMany({
        where,
        skip,
        take,
        include: { district: true },
        orderBy,
      }),
      this.prisma.institution.count({ where }),
    ]);

    return {
      items,
      total,
      page,
      size,
      totalPages: Math.ceil(total / size),
    };
  }

  async getInstitutionById(id: string, activeRole?: JwtRoleClaim) {
    if (activeRole) await this.assertInScope(id, activeRole);

    const institution = await this.prisma.institution.findUnique({
      where: { id },
      include: { district: true },
    });

    if (!institution) {
      throw new NotFoundException(`Institution with ID "${id}" not found`);
    }

    return institution;
  }

  /** the target must be visible inside the caller's scope (PDHS=all, RDHS=district, INSTITUTE=own) */
  private async assertInScope(id: string, activeRole: JwtRoleClaim) {
    const scopeWhere: Record<string, string> =
      this.scopeService.instituteWhere(activeRole);
    const count = await this.prisma.institution.count({
      where: { ...scopeWhere, id },
    });
    if (!count) {
      throw new ForbiddenException('Institution is outside your scope');
    }
  }

  async createInstitution(
    activeRole: JwtRoleClaim,
    dto: CreateInstituteDto,
    ctx?: AuditContext,
  ) {
    const scopeWhere: Record<string, string> =
      this.scopeService.instituteWhere(activeRole);

    // Institute-scope users may view/update their own record, never create
    if (scopeWhere.id) {
      throw new ForbiddenException(
        'Institute scope cannot create institutions',
      );
    }
    // RDHS-scope users may only create inside their own district
    if (
      scopeWhere.districtId &&
      dto.districtId &&
      dto.districtId !== scopeWhere.districtId
    ) {
      throw new ForbiddenException(
        'Can only create institutions in your own district',
      );
    }

    const id = await this.idService.generate(ID_PREFIXES.INSTITUTION);

    const institution = await this.prisma.institution.create({
      data: {
        id,
        name: dto.name.trim(),
        type: dto.type.trim(),
        districtId: (scopeWhere.districtId ?? dto.districtId) || null,
        email: dto.email || null,
        tp: dto.tp || null,
        active: dto.active ?? true,
      },
      include: { district: true },
    });

    if (ctx) {
      await this.auditService.log(ctx, {
        action: 'CREATE',
        entityName: 'Institution',
        recordId: institution.id,
        institutionId: institution.id,
        description: `Created institution: ${institution.name} (${institution.type})`,
        metadata: {
          id: institution.id,
          name: institution.name,
          type: institution.type,
          districtId: institution.districtId,
        },
      });
    }

    return institution;
  }

  async updateInstitution(
    activeRole: JwtRoleClaim,
    id: string,
    dto: UpdateInstituteDto,
    ctx?: AuditContext,
  ) {
    const existing = await this.prisma.institution.findUnique({
      where: { id },
    });

    if (!existing) {
      throw new NotFoundException(`Institution with ID "${id}" not found`);
    }

    await this.assertInScope(id, activeRole);

    const data: any = {};
    if (dto.name !== undefined) data.name = dto.name.trim();
    if (dto.type !== undefined) data.type = dto.type.trim();
    // an institute can never move itself to another district (own scope fixes it)
    const ownScope: Record<string, string> =
      this.scopeService.instituteWhere(activeRole);
    if (dto.districtId !== undefined && !ownScope.id) {
      data.districtId = dto.districtId || null;
    }
    if (dto.email !== undefined) data.email = dto.email || null;
    if (dto.tp !== undefined) data.tp = dto.tp || null;
    if (dto.active !== undefined) data.active = dto.active;

    const updated = await this.prisma.institution.update({
      where: { id },
      data,
      include: { district: true },
    });

    if (ctx) {
      await this.auditService.log(ctx, {
        action: 'UPDATE',
        entityName: 'Institution',
        recordId: updated.id,
        institutionId: updated.id,
        description: `Updated institution: ${updated.name}`,
        metadata: {
          previous: {
            name: existing.name,
            type: existing.type,
            districtId: existing.districtId,
            active: existing.active,
          },
          updated: {
            name: updated.name,
            type: updated.type,
            districtId: updated.districtId,
            active: updated.active,
          },
        },
      });
    }

    return updated;
  }

  async deleteInstitution(
    activeRole: JwtRoleClaim,
    id: string,
    ctx?: AuditContext,
  ) {
    const scopeWhere: Record<string, string> =
      this.scopeService.instituteWhere(activeRole);
    if (scopeWhere.id) {
      throw new ForbiddenException(
        'Institute scope cannot delete institutions',
      );
    }

    const inst = await this.prisma.institution.findUnique({
      where: { id },
      include: {
        _count: {
          select: {
            equipment: true,
            users: true,
            repairRequests: true,
            workOrders: true,
          },
        },
      },
    });

    if (!inst) {
      throw new NotFoundException(`Institution with ID "${id}" not found`);
    }

    await this.assertInScope(id, activeRole);

    const hasRelations =
      inst._count.equipment > 0 ||
      inst._count.users > 0 ||
      inst._count.repairRequests > 0 ||
      inst._count.workOrders > 0;

    let result;
    if (hasRelations) {
      result = await this.prisma.institution.update({
        where: { id },
        data: { active: false },
      });
    } else {
      result = await this.prisma.institution.delete({
        where: { id },
      });
    }

    if (ctx) {
      await this.auditService.log(ctx, {
        action: hasRelations ? 'DEACTIVATE' : 'DELETE',
        entityName: 'Institution',
        recordId: id,
        institutionId: id,
        description: `${hasRelations ? 'Deactivated' : 'Deleted'} institution: ${inst.name}`,
        metadata: { hasRelations },
      });
    }

    return result;
  }

  // ── Districts (admin panel) ──────────────────────────────────────────

  private async findDuplicateDistrict(name: string, excludeId?: string) {
    return this.prisma.district.findFirst({
      where: {
        name: { equals: name, mode: 'insensitive' },
        ...(excludeId ? { NOT: { id: excludeId } } : {}),
      },
      select: { id: true },
    });
  }

  async createDistrict(dto: CreateDistrictDto, ctx?: AuditContext) {
    const name = dto.name.trim();

    const dup = await this.findDuplicateDistrict(name);
    if (dup) {
      throw new ConflictException(`District "${name}" already exists`);
    }

    const id = await this.idService.generate(ID_PREFIXES.DISTRICT);
    const district = await this.prisma.district.create({
      data: { id, name },
      include: { _count: { select: { institutions: true } } },
    });

    if (ctx) {
      await this.auditService.log(ctx, {
        action: 'CREATE',
        entityName: 'District',
        recordId: district.id,
        description: `Created district: ${district.name}`,
        metadata: { id: district.id, name: district.name },
      });
    }

    return district;
  }

  async updateDistrict(id: string, dto: UpdateDistrictDto, ctx?: AuditContext) {
    const existing = await this.prisma.district.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException(`District with ID "${id}" not found`);
    }

    const name = dto.name.trim();
    if (name.toLowerCase() !== existing.name.toLowerCase()) {
      const dup = await this.findDuplicateDistrict(name, id);
      if (dup) {
        throw new ConflictException(`District "${name}" already exists`);
      }
    }

    const updated = await this.prisma.district.update({
      where: { id },
      data: { name },
      include: { _count: { select: { institutions: true } } },
    });

    if (ctx) {
      await this.auditService.log(ctx, {
        action: 'UPDATE',
        entityName: 'District',
        recordId: updated.id,
        description: `Renamed district: ${existing.name} → ${updated.name}`,
        metadata: { previous: { name: existing.name }, name: updated.name },
      });
    }

    return updated;
  }

  async deleteDistrict(id: string, ctx?: AuditContext) {
    const district = await this.prisma.district.findUnique({
      where: { id },
      include: { _count: { select: { institutions: true } } },
    });
    if (!district) {
      throw new NotFoundException(`District with ID "${id}" not found`);
    }

    const count = district._count.institutions;
    if (count > 0) {
      throw new ConflictException(
        `${count} institution${count === 1 ? '' : 's'} still linked to "${district.name}" — reassign them first`,
      );
    }

    await this.prisma.district.delete({ where: { id } });

    if (ctx) {
      await this.auditService.log(ctx, {
        action: 'DELETE',
        entityName: 'District',
        recordId: id,
        description: `Deleted district: ${district.name}`,
        metadata: { id, name: district.name },
      });
    }

    return district;
  }
}
