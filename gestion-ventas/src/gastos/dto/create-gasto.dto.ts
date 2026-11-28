import {
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Matches,
  Min,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateGastoDto {
  @ApiProperty({ example: 'Transporte al cliente' })
  @IsString()
  @IsNotEmpty()
  @Matches(/\S/, { message: 'concepto no puede estar vacío' })
  concepto: string;

  @ApiProperty({ example: 8.5, minimum: 0.01 })
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0.01)
  monto: number;

  @ApiProperty({ example: 3, minimum: 1 })
  @IsInt()
  @Min(1)
  id_registroDiario: number;

  @ApiPropertyOptional({ example: 'Movilidad' })
  @IsOptional()
  @IsString()
  categoria?: string | null;
}
