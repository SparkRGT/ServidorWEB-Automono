import { IsDateString, IsNotEmpty, IsNumber, IsOptional, IsString } from 'class-validator';

export class CreateRegistroDiarioDto {
  @IsDateString()
  @IsNotEmpty()
  fecha: string;

  @IsNumber()
  @IsNotEmpty()
  totalVentas: number;

  @IsOptional()
  @IsString()
  descripcionVentas?: string;

  @IsOptional()
  @IsString()
  observacion?: string;
}
