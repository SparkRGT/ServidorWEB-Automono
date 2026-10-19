import type { RolUsuario } from './entities/usuario.entity.js';

export interface UsuarioPublico {
  id_usuario: number;
  nombre: string;
  email: string;
  rol: RolUsuario;
  createdAt: Date;
}
