import { MigrationInterface, QueryRunner } from "typeorm";

export class InitialMigration1791777048311 implements MigrationInterface {
    name = 'InitialMigration1791777048311'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TYPE "public"."usuarios_rol_enum" AS ENUM('AGENTE', 'SUPERVISOR')`);
        await queryRunner.query(`CREATE TABLE "usuarios" ("id_usuario" SERIAL NOT NULL, "email" character varying NOT NULL, "nombre" character varying NOT NULL, "password" character varying NOT NULL, "rol" "public"."usuarios_rol_enum" NOT NULL DEFAULT 'AGENTE', "created_at" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "UQ_446adfc18b35418aac32ae0b7b5" UNIQUE ("email"), CONSTRAINT "PK_dfe59db369749f9042499fd8107" PRIMARY KEY ("id_usuario"))`);
        await queryRunner.query(`CREATE TABLE "agentes" ("id_agente" SERIAL NOT NULL, "apellido" character varying NOT NULL, "telefono" character varying NOT NULL, "id_usuario" integer, CONSTRAINT "REL_ab620af5e6f1be46806230d34b" UNIQUE ("id_usuario"), CONSTRAINT "PK_78edac317c4107a188aff9c0f04" PRIMARY KEY ("id_agente"))`);
        await queryRunner.query(`CREATE TABLE "gastos" ("id_gasto" SERIAL NOT NULL, "concepto" character varying NOT NULL, "monto" numeric(12,2) NOT NULL, "categoria" character varying, "id_registroDiario" integer NOT NULL, CONSTRAINT "PK_8c4c34effcb2a40630cd6396439" PRIMARY KEY ("id_gasto"))`);
        await queryRunner.query(`CREATE TABLE "registros_diarios" ("id_registroDiario" SERIAL NOT NULL, "fecha" date NOT NULL, "totalVentas" numeric(12,2) NOT NULL, "descripcionVentas" text, "observacion" text, "id_agente" integer NOT NULL, CONSTRAINT "PK_6a09baac68f0763de98cd7caae0" PRIMARY KEY ("id_registroDiario"))`);
        await queryRunner.query(`ALTER TABLE "agentes" ADD CONSTRAINT "FK_ab620af5e6f1be46806230d34b6" FOREIGN KEY ("id_usuario") REFERENCES "usuarios"("id_usuario") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "gastos" ADD CONSTRAINT "FK_2535985f86628638c40cd6b5f48" FOREIGN KEY ("id_registroDiario") REFERENCES "registros_diarios"("id_registroDiario") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "registros_diarios" ADD CONSTRAINT "FK_b6b77a031c4ac4b3ae73cdf3136" FOREIGN KEY ("id_agente") REFERENCES "agentes"("id_agente") ON DELETE RESTRICT ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "registros_diarios" DROP CONSTRAINT "FK_b6b77a031c4ac4b3ae73cdf3136"`);
        await queryRunner.query(`ALTER TABLE "gastos" DROP CONSTRAINT "FK_2535985f86628638c40cd6b5f48"`);
        await queryRunner.query(`ALTER TABLE "agentes" DROP CONSTRAINT "FK_ab620af5e6f1be46806230d34b6"`);
        await queryRunner.query(`DROP TABLE "registros_diarios"`);
        await queryRunner.query(`DROP TABLE "gastos"`);
        await queryRunner.query(`DROP TABLE "agentes"`);
        await queryRunner.query(`DROP TABLE "usuarios"`);
        await queryRunner.query(`DROP TYPE "public"."usuarios_rol_enum"`);
    }

}
