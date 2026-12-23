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
import { JwtAuthGuard, ActiveRoleGuard } from '../../common/guards/auth.guard';
import { PermissionGuard } from '../../common/guards/permission.guard';
import { buildAuditContext } from '../../common/utils/audit-context.util';
import type { JwtRoleClaim } from '../../auth/jwt-payload.interface';
import { StationService } from './station.service';
import {
  CreateStationDto,
  QueryStationDto,
  UpdateStationDto,
} from './dto/station.dto';

@UseGuards(JwtAuthGuard, ActiveRoleGuard, PermissionGuard)
@Controller('api/stations')
export class StationController {
  constructor(private readonly service: StationService) {}

  @Get()
  @RequirePermission(Permission.STATION_VIEW)
  getStations(
    @ActiveRole() activeRole: JwtRoleClaim,
    @Query() query: QueryStationDto,
  ) {
    return this.service.findStations(activeRole, query);
  }

  @Post()
  @RequirePermission(Permission.STATION_CREATE)
  createStation(
    @Body() dto: CreateStationDto,
    @ActiveRole() activeRole: JwtRoleClaim,
    @Req() req: Request,
  ) {
    return this.service.createStation(activeRole, dto, buildAuditContext(req));
  }

  @Put(':id')
  @RequirePermission(Permission.STATION_UPDATE)
  updateStation(
    @Param('id') id: string,
    @Body() dto: UpdateStationDto,
    @ActiveRole() activeRole: JwtRoleClaim,
    @Req() req: Request,
  ) {
    return this.service.updateStation(
      id,
      activeRole,
      dto,
      buildAuditContext(req),
    );
  }

  @Delete(':id')
  @RequirePermission(Permission.STATION_DELETE)
  deleteStation(
    @Param('id') id: string,
    @ActiveRole() activeRole: JwtRoleClaim,
    @Req() req: Request,
  ) {
    return this.service.deleteStation(id, activeRole, buildAuditContext(req));
  }
}
