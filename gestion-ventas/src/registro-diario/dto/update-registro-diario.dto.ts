import { IsDateString, IsNumber, IsOptional, IsString } from 'class-validator';

export class UpdateRegistroDiarioDto {
  @IsOptional()
  @IsDateString()
  fecha?: string;

  @IsOptional()
  @IsNumber()
  totalVentas?: number;

  @IsOptional()
  @IsString()
  descripcionVentas?: string;

  @IsOptional()
  @IsString()
  observacion?: string;
}
