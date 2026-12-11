import { applyDecorators } from '@nestjs/common';
import { ApiResponse } from '@nestjs/swagger';

/** Documenta las respuestas generadas por los guards de autenticación y rol. */
export function ApiAuthErrors(): MethodDecorator {
  return applyDecorators(
    ApiResponse({
      status: 401,
      description: 'Token Bearer ausente o inválido',
    }),
    ApiResponse({
      status: 403,
      description: 'El rol no está autorizado para esta operación',
    }),
  );
}
