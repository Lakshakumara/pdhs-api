import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import type { Request } from 'express';
import { Permission } from '../../auth/permission.enum';
import { ActiveRole } from '../../common/decorators/active-role.decorator';
import { RequirePermission } from '../../common/decorators/require-permission.decorator';
import { SkipPermission } from '../../common/decorators/skip-permission.decorator';
import { JwtAuthGuard, ActiveRoleGuard } from '../../common/guards/auth.guard';
import { PermissionGuard } from '../../common/guards/permission.guard';
import { buildAuditContext } from '../../common/utils/audit-context.util';
import type { JwtRoleClaim } from '../../auth/jwt-payload.interface';
import { InstituteService } from './institute.service';
import {
  CreateInstituteDto,
  QueryInstituteDto,
  UpdateInstituteDto,
} from './dto/institute.dto';
import { CreateDistrictDto, UpdateDistrictDto } from './dto/district.dto';

@UseGuards(JwtAuthGuard, ActiveRoleGuard, PermissionGuard)
@Controller(['api/institutions', 'api/institute'])
export class InstituteController {
  constructor(private readonly service: InstituteService) {}

  @Get('districts')
  @SkipPermission()
  getDistricts(@ActiveRole() activeRole: JwtRoleClaim) {
    return this.service.findDistricts(activeRole);
  }

  // Must stay ABOVE @Get(':id') — otherwise Express matches "types" as an :id.
  @Get('types')
  @SkipPermission()
  getInstituteTypes(@ActiveRole() activeRole: JwtRoleClaim) {
    return this.service.findInstituteTypes(activeRole);
  }

  @Get()
  @RequirePermission(Permission.INSTITUTE_VIEW)
  getInstitutions(
    @ActiveRole() activeRole: JwtRoleClaim,
    @Query() query: QueryInstituteDto,
  ) {
    return this.service.findInstitutions(activeRole, query);
  }

  @Get(':id')
  @RequirePermission(Permission.INSTITUTE_VIEW)
  getInstitutionById(
    @Param('id') id: string,
    @ActiveRole() activeRole: JwtRoleClaim,
  ) {
    return this.service.getInstitutionById(id, activeRole);
  }

  @Post()
  @RequirePermission(Permission.INSTITUTE_CREATE)
  createInstitution(
    @Body() dto: CreateInstituteDto,
    @ActiveRole() activeRole: JwtRoleClaim,
    @Req() req: Request,
  ) {
    return this.service.createInstitution(
      activeRole,
      dto,
      buildAuditContext(req),
    );
  }

  @Post('add')
  @RequirePermission(Permission.INSTITUTE_CREATE)
  createInstitutionAlias(
    @Body() dto: CreateInstituteDto,
    @ActiveRole() activeRole: JwtRoleClaim,
    @Req() req: Request,
  ) {
    return this.service.createInstitution(
      activeRole,
      dto,
      buildAuditContext(req),
    );
  }

  @Put(':id')
  @RequirePermission(Permission.INSTITUTE_UPDATE)
  updateInstitution(
    @Param('id') id: string,
    @Body() dto: UpdateInstituteDto,
    @ActiveRole() activeRole: JwtRoleClaim,
    @Req() req: Request,
  ) {
    return this.service.updateInstitution(
      activeRole,
      id,
      dto,
      buildAuditContext(req),
    );
  }

  @Put(':id/edit')
  @RequirePermission(Permission.INSTITUTE_UPDATE)
  updateInstitutionAlias(
    @Param('id') id: string,
    @Body() dto: UpdateInstituteDto,
    @ActiveRole() activeRole: JwtRoleClaim,
    @Req() req: Request,
  ) {
    return this.service.updateInstitution(
      activeRole,
      id,
      dto,
      buildAuditContext(req),
    );
  }

  @Delete(':id')
  @RequirePermission(Permission.INSTITUTE_DELETE)
  deleteInstitution(
    @Param('id') id: string,
    @ActiveRole() activeRole: JwtRoleClaim,
    @Req() req: Request,
  ) {
    return this.service.deleteInstitution(
      activeRole,
      id,
      buildAuditContext(req),
    );
  }
}

@UseGuards(JwtAuthGuard, ActiveRoleGuard, PermissionGuard)
@Controller('api/districts')
export class DistrictController {
  constructor(private readonly service: InstituteService) {}

  @Get()
  @SkipPermission()
  getDistricts(@ActiveRole() activeRole: JwtRoleClaim) {
    return this.service.findDistricts(activeRole);
  }

  @Post()
  @RequirePermission(Permission.DISTRICT_CREATE)
  createDistrict(@Body() dto: CreateDistrictDto, @Req() req: Request) {
    return this.service.createDistrict(dto, buildAuditContext(req));
  }

  @Put(':id')
  @RequirePermission(Permission.DISTRICT_UPDATE)
  updateDistrict(
    @Param('id') id: string,
    @Body() dto: UpdateDistrictDto,
    @Req() req: Request,
  ) {
    return this.service.updateDistrict(id, dto, buildAuditContext(req));
  }

  @Delete(':id')
  @RequirePermission(Permission.DISTRICT_DELETE)
  deleteDistrict(@Param('id') id: string, @Req() req: Request) {
    return this.service.deleteDistrict(id, buildAuditContext(req));
  }
}
