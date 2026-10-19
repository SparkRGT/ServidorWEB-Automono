import {
  IsEmail,
  IsNotEmpty,
  IsString,
  Matches,
  MinLength,
} from 'class-validator';

export class RegisterDto {
  @IsString()
  @IsNotEmpty()
  nombre: string;

  @IsEmail()
  email: string;

  @IsString()
  @MinLength(8)
  password: string;

  @IsString()
  @IsNotEmpty()
  apellido: string;

  @IsString()
  @Matches(/^\d{10}$/, {
    message: 'El telefono debe contener exactamente 10 digitos',
  })
  telefono: string;
}
