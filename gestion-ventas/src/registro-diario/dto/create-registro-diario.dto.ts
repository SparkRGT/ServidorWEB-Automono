import {
  IsDateString,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateRegistroDiarioDto {
  @ApiProperty({ example: '2026-05-14', format: 'date' })
  @IsDateString()
  @IsNotEmpty()
  fecha: string;

  @ApiProperty({ example: 425.75, minimum: 0 })
  @IsNumber({ maxDecimalPlaces: 2 })
  @IsNotEmpty()
  @Min(0)
  totalVentas: number;

  @ApiPropertyOptional({ example: 'Ventas de productos en ruta' })
  @IsOptional()
  @IsString()
  descripcionVentas?: string;

  @ApiPropertyOptional({ example: 'Cliente mayorista atendido' })
  @IsOptional()
  @IsString()
  observacion?: string;
}
