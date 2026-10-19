import {
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Matches,
  Min,
} from 'class-validator';

export class CreateGastoDto {
  @IsString()
  @IsNotEmpty()
  @Matches(/\S/, { message: 'concepto no puede estar vacío' })
  concepto: string;

  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0.01)
  monto: number;

  @IsInt()
  @Min(1)
  id_registroDiario: number;

  @IsOptional()
  @IsString()
  categoria?: string | null;
}
