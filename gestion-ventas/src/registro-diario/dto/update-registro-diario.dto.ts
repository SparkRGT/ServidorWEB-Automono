import {
  IsDateString,
  IsNumber,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateRegistroDiarioDto {
  @ApiPropertyOptional({ example: '2026-05-14', format: 'date' })
  @IsOptional()
  @IsDateString()
  fecha?: string;

  @ApiPropertyOptional({ example: 425.75, minimum: 0 })
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  totalVentas?: number;

  @ApiPropertyOptional({ example: 'Ventas de productos en ruta' })
  @IsOptional()
  @IsString()
  descripcionVentas?: string;

  @ApiPropertyOptional({ example: 'Cliente mayorista atendido' })
  @IsOptional()
  @IsString()
  observacion?: string;
}
