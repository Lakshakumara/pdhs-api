import {
  BadRequestException,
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
  CreateStationDto,
  QueryStationDto,
  UpdateStationDto,
} from './dto/station.dto';

/**
 * Stations are sub-locations inside an institute (Ward 1, OPD, Skin Clinic,
 * Theater, Admin Office, …) where equipment gets installed.
 *
 * Scope rules (requirement: an institute admin manages ONLY its own stations):
 *  - INSTITUTE-scoped roles: institutionId is forced to activeRole.scopeId;
 *    any attempt to target another institute is rejected.
 *  - RDHS-scoped roles: the target institute must be in their district.
 *  - PDHS-scoped roles: unrestricted.
 */
@Injectable()
export class StationService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly scopeService: ScopeService,
    private readonly idService: IdService,
    private readonly auditService: AuditService,
  ) {}

  /** translate the institute scope filter into a Station where clause */
  private stationScopeWhere(activeRole: JwtRoleClaim) {
    const scopeWhere = this.scopeService.instituteWhere(activeRole) as {
      id?: string;
      districtId?: string;
    };

    if (scopeWhere.id) return { institutionId: scopeWhere.id };
    if (scopeWhere.districtId)
      return { institution: { districtId: scopeWhere.districtId } };
    return {};
  }

  /** institutionId a write may target — throws when out of scope */
  private async resolveInstitutionId(
    activeRole: JwtRoleClaim,
    requested?: string,
  ): Promise<string> {
    if (activeRole.scopeType === 'INSTITUTE') {
      const scopeId = this.scopeService.requireScopeId(activeRole);
      const wanted = requested?.trim();
      if (wanted && wanted !== scopeId) {
        throw new ForbiddenException(
          'Cannot manage stations of another institution',
        );
      }
      return scopeId;
    }

    const institutionId = requested?.trim();
    if (!institutionId) {
      throw new BadRequestException('institutionId is required');
    }

    const scopeWhere = this.scopeService.instituteWhere(activeRole);
    const count = await this.prisma.institution.count({
      where: { id: institutionId, ...scopeWhere },
    });
    if (!count) throw new NotFoundException('Institution not found');
    return institutionId;
  }

  /** ownership check for update/delete on an existing station */
  private async assertCanManage(
    activeRole: JwtRoleClaim,
    station: { institutionId: string },
  ) {
    if (activeRole.scopeType === 'INSTITUTE') {
      const scopeId = this.scopeService.requireScopeId(activeRole);
      if (station.institutionId !== scopeId) {
        throw new ForbiddenException(
          'Cannot manage stations of another institution',
        );
      }
      return;
    }

    const scopeWhere = this.scopeService.instituteWhere(activeRole);
    const count = await this.prisma.institution.count({
      where: { id: station.institutionId, ...scopeWhere },
    });
    if (!count) throw new NotFoundException('Institution not found');
  }

  private async assertNameAvailable(
    institutionId: string,
    name: string,
    excludeId?: string,
  ) {
    const dup = await this.prisma.station.findFirst({
      where: {
        institutionId,
        name: { equals: name, mode: 'insensitive' },
        ...(excludeId ? { id: { not: excludeId } } : {}),
      },
    });
    if (dup) {
      throw new ConflictException(
        `Station "${name}" already exists in this institution`,
      );
    }
  }

  async findStations(activeRole: JwtRoleClaim, query: QueryStationDto) {
    const where: Record<string, unknown> = this.stationScopeWhere(activeRole);

    if (query.institutionId?.trim() && activeRole.scopeType !== 'INSTITUTE') {
      where.institutionId = query.institutionId.trim();
    }

    if (query.active !== undefined) where.active = query.active;

    const search = query.search?.trim();
    if (search) {
      where.name = { contains: search, mode: 'insensitive' };
    }

    const page = Number(query.page ?? 1);
    const size = Number(query.size ?? 50);
    const skip = (page - 1) * size;
    const take = size;
    const orderBy: Record<string, string> = query.sortBy
      ? { [query.sortBy]: query.sortOrder ?? 'asc' }
      : { name: 'asc' };

    const [items, total] = await Promise.all([
      this.prisma.station.findMany({
        where,
        skip,
        take,
        orderBy,
        include: {
          institution: { select: { id: true, name: true } },
          _count: { select: { equipment: true } },
        },
      }),
      this.prisma.station.count({ where }),
    ]);

    return {
      items,
      total,
      page,
      size,
      totalPages: Math.ceil(total / size),
    };
  }

  async createStation(
    activeRole: JwtRoleClaim,
    dto: CreateStationDto,
    ctx?: AuditContext,
  ) {
    const institutionId = await this.resolveInstitutionId(
      activeRole,
      dto.institutionId,
    );
    const name = dto.name.trim();

    await this.assertNameAvailable(institutionId, name);

    const id = await this.idService.generate(ID_PREFIXES.STATION);
    const station = await this.prisma.station.create({
      data: {
        id,
        name,
        institutionId,
        active: dto.active ?? true,
      },
      include: {
        institution: { select: { id: true, name: true } },
        _count: { select: { equipment: true } },
      },
    });

    if (ctx) {
      await this.auditService.log(ctx, {
        action: 'CREATE',
        entityName: 'Station',
        recordId: station.id,
        institutionId: station.institutionId,
        description: `Created station: ${station.name} @ ${station.institution?.name ?? institutionId}`,
        metadata: {
          id: station.id,
          name: station.name,
          institutionId: station.institutionId,
        },
      });
    }

    return station;
  }

  async updateStation(
    id: string,
    activeRole: JwtRoleClaim,
    dto: UpdateStationDto,
    ctx?: AuditContext,
  ) {
    const existing = await this.prisma.station.findUnique({ where: { id } });
    if (!existing)
      throw new NotFoundException(`Station with ID "${id}" not found`);

    await this.assertCanManage(activeRole, existing);

    const data: Record<string, unknown> = {};
    if (dto.name !== undefined) {
      const name = dto.name.trim();
      if (name.toLowerCase() !== existing.name.toLowerCase()) {
        await this.assertNameAvailable(existing.institutionId, name, id);
      }
      data.name = name;
    }
    if (dto.active !== undefined) data.active = dto.active;

    if (Object.keys(data).length === 0) return existing;

    const updated = await this.prisma.station.update({
      where: { id },
      data,
      include: {
        institution: { select: { id: true, name: true } },
        _count: { select: { equipment: true } },
      },
    });

    if (ctx) {
      await this.auditService.log(ctx, {
        action: 'UPDATE',
        entityName: 'Station',
        recordId: updated.id,
        institutionId: updated.institutionId,
        description: `Updated station: ${updated.name}`,
        metadata: {
          previous: { name: existing.name, active: existing.active },
          updated: { name: updated.name, active: updated.active },
        },
      });
    }

    return updated;
  }

  async deleteStation(
    id: string,
    activeRole: JwtRoleClaim,
    ctx?: AuditContext,
  ) {
    const existing = await this.prisma.station.findUnique({
      where: { id },
      include: { _count: { select: { equipment: true } } },
    });
    if (!existing)
      throw new NotFoundException(`Station with ID "${id}" not found`);

    await this.assertCanManage(activeRole, existing);

    const inUse = existing._count.equipment > 0;
    const result = inUse
      ? await this.prisma.station.update({
          where: { id },
          data: { active: false },
        })
      : await this.prisma.station.delete({ where: { id } });

    if (ctx) {
      await this.auditService.log(ctx, {
        action: inUse ? 'DEACTIVATE' : 'DELETE',
        entityName: 'Station',
        recordId: id,
        institutionId: existing.institutionId,
        description: `${inUse ? 'Deactivated' : 'Deleted'} station: ${existing.name}`,
        metadata: { inUse, equipmentCount: existing._count.equipment },
      });
    }

    return result;
  }
}
