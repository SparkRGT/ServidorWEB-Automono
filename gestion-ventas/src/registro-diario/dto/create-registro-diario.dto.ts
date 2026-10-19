import {
  IsDateString,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';

export class CreateRegistroDiarioDto {
  @IsDateString()
  @IsNotEmpty()
  fecha: string;

  @IsNumber({ maxDecimalPlaces: 2 })
  @IsNotEmpty()
  @Min(0)
  totalVentas: number;

  @IsOptional()
  @IsString()
  descripcionVentas?: string;

  @IsOptional()
  @IsString()
  observacion?: string;
}
