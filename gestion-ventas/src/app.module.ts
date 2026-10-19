import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import Joi from 'joi';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { RegistroDiarioModule } from './registro-diario/registro-diario.module.js';
import { UsuarioModule } from './usuario.module.js';
import { AgenteModule } from './usuario/agente/agente.module.js';
import { SupervisorModule } from './usuario/supervisor/supervisor.module.js';
import { GastosModule } from './gastos/gastos.module.js';
import { AuthModule } from './auth/auth.module.js';

const appDirectory = dirname(fileURLToPath(import.meta.url));

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      validationSchema: Joi.object({
        DB_HOST: Joi.string().required(),
        DB_PORT: Joi.number().default(5432),
        DB_USER: Joi.string().required(),
        DB_PASSWORD: Joi.string().required(),
        DB_NAME: Joi.string().required(),
        JWT_SECRET: Joi.string().required(),
        JWT_EXPIRES_IN: Joi.string().required(),
      }),
    }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        host: configService.get<string>('DB_HOST'),
        port: configService.get<number>('DB_PORT', 5432),
        username: configService.get<string>('DB_USER'),
        password: configService.get<string>('DB_PASSWORD'),
        database: configService.get<string>('DB_NAME'),
        autoLoadEntities: true,
        synchronize: false,
        migrations: [join(appDirectory, 'migrations', '*.{js,ts}')],
        migrationsRun: true,
      }),
    }),
    UsuarioModule,
    AgenteModule,
    SupervisorModule,
    RegistroDiarioModule,
    GastosModule,
    AuthModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
