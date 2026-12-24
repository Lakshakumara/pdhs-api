import { IsString, MaxLength, MinLength } from 'class-validator';

export class CreateDistrictDto {
  @IsString()
  @MinLength(2, { message: 'District name must be at least 2 characters' })
  @MaxLength(80, { message: 'District name must be at most 80 characters' })
  name!: string;
}

export class UpdateDistrictDto {
  @IsString()
  @MinLength(2, { message: 'District name must be at least 2 characters' })
  @MaxLength(80, { message: 'District name must be at most 80 characters' })
  name!: string;
}
