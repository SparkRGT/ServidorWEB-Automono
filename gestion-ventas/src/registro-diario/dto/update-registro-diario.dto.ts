import {
  IsDateString,
  IsNumber,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';

export class UpdateRegistroDiarioDto {
  @IsOptional()
  @IsDateString()
  fecha?: string;

  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  totalVentas?: number;

  @IsOptional()
  @IsString()
  descripcionVentas?: string;

  @IsOptional()
  @IsString()
  observacion?: string;
}
