import {
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Matches,
  Min,
} from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateGastoDto {
  @ApiPropertyOptional({ example: 'Transporte al cliente' })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @Matches(/\S/, { message: 'concepto no puede estar vacío' })
  concepto?: string;

  @ApiPropertyOptional({ example: 8.5, minimum: 0.01 })
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0.01)
  monto?: number;

  @ApiPropertyOptional({ example: 3, minimum: 1 })
  @IsOptional()
  @IsInt()
  @Min(1)
  id_registroDiario?: number;

  @ApiPropertyOptional({ example: 'Movilidad' })
  @IsOptional()
  @IsString()
  categoria?: string | null;
}
