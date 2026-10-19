import {
  IsEmail,
  IsIn,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  MinLength,
  ValidateIf,
} from 'class-validator';
import { RolUsuario } from '../../usuario/entities/usuario.entity.js';

export class RegisterDto {
  @IsString()
  @IsNotEmpty()
  nombre: string;

  @IsEmail()
  email: string;

  @IsString()
  @MinLength(8)
  password: string;

  @IsOptional()
  @IsIn(Object.values(RolUsuario))
  rol?: RolUsuario;

  @ValidateIf((dto: RegisterDto) => (dto.rol ?? RolUsuario.AGENTE) === RolUsuario.AGENTE)
  @IsString()
  @IsNotEmpty()
  apellido?: string;

  @ValidateIf((dto: RegisterDto) => (dto.rol ?? RolUsuario.AGENTE) === RolUsuario.AGENTE)
  @IsString()
  @Matches(/^\d{10}$/, {
    message: 'El telefono debe contener exactamente 10 digitos',
  })
  telefono?: string;
}
