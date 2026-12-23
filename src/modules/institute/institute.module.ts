import { Module } from '@nestjs/common';
import { AuthModule } from '../../auth/auth.module';
import { AuditModule } from '../audit/audit.module';
import { InstituteService } from './institute.service';
import { StationService } from './station.service';
import {
  DistrictController,
  InstituteController,
} from './institute.controller';
import { StationController } from './station.controller';

@Module({
  imports: [AuthModule, AuditModule],
  controllers: [InstituteController, DistrictController, StationController],
  providers: [InstituteService, StationService],
  exports: [InstituteService, StationService],
})
export class InstituteModule {}
