import {
  IsBoolean,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';
import { Transform } from 'class-transformer';
import { BaseQueryDto } from '../../../shared/dto/base-query.dto';

const boolFromQuery = ({ value }: { value: unknown }) => {
  if (value === 'true' || value === true) return true;
  if (value === 'false' || value === false) return false;
  return undefined;
};

export class QueryStationDto extends BaseQueryDto {
  @IsOptional()
  @IsString()
  institutionId?: string;

  @IsOptional()
  @Transform(boolFromQuery)
  @IsBoolean()
  active?: boolean;
}

export class CreateStationDto {
  /** Ignored (forced to own scope) for INSTITUTE-scoped roles. */
  @IsOptional()
  @Transform(({ value }): string | undefined =>
    typeof value === 'string' && value.trim() === ''
      ? undefined
      : (value as string | undefined),
  )
  @IsString()
  institutionId?: string;

  @IsString()
  @MinLength(2, { message: 'Station name must be at least 2 characters' })
  @MaxLength(80, { message: 'Station name must be at most 80 characters' })
  name!: string;

  @IsOptional()
  @IsBoolean()
  active?: boolean;
}

export class UpdateStationDto {
  @IsOptional()
  @IsString()
  @MinLength(2, { message: 'Station name must be at least 2 characters' })
  @MaxLength(80, { message: 'Station name must be at most 80 characters' })
  name?: string;

  @IsOptional()
  @IsBoolean()
  active?: boolean;
}
