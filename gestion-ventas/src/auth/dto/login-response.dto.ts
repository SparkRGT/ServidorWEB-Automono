import { ApiProperty } from '@nestjs/swagger';
import { RolUsuario } from '../../usuario/entities/usuario.entity.js';

export class LoginResponseDto {
  @ApiProperty({ example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9' })
  access_token: string;

  @ApiProperty({ enum: RolUsuario, example: RolUsuario.AGENTE })
  rol: RolUsuario;

  @ApiProperty({ example: 'Ana Pérez' })
  nombre: string;

  @ApiProperty({
    example: 4,
    nullable: true,
    description:
      'Identificador del agente vinculado a la cuenta. Es null si el usuario no tiene perfil de agente.',
  })
  id_agente: number | null;
}
