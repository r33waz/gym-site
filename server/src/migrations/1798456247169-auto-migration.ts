import { MigrationInterface, QueryRunner } from "typeorm";

export class AutoMigration1798456247169 implements MigrationInterface {
    name = 'AutoMigration1798456247169'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP INDEX "public"."oranization-slug"`);
        await queryRunner.query(`ALTER TABLE "organization" DROP COLUMN "slug"`);
        await queryRunner.query(`ALTER TABLE "user" ADD "organization_id" uuid`);
        await queryRunner.query(`ALTER TYPE "public"."auth_status_enum" RENAME TO "auth_status_enum_old"`);
        await queryRunner.query(`CREATE TYPE "public"."auth_status_enum" AS ENUM('ACTIVE', 'INACTIVE', 'SUSPENDED', 'PENDING_VERIFICATION')`);
        await queryRunner.query(`ALTER TABLE "auth" ALTER COLUMN "status" DROP DEFAULT`);
        await queryRunner.query(`ALTER TABLE "auth" ALTER COLUMN "status" TYPE "public"."auth_status_enum" USING "status"::"text"::"public"."auth_status_enum"`);
        await queryRunner.query(`ALTER TABLE "auth" ALTER COLUMN "status" SET DEFAULT 'PENDING_VERIFICATION'`);
        await queryRunner.query(`DROP TYPE "public"."auth_status_enum_old"`);
        await queryRunner.query(`ALTER TABLE "organization" DROP CONSTRAINT "UQ_5d06de67ef6ab02cbd938988bb1"`);
        await queryRunner.query(`ALTER TABLE "organization" DROP CONSTRAINT "UQ_7ff44b47dec7a86494b14a58ddf"`);
        await queryRunner.query(`ALTER TABLE "organization" DROP COLUMN "phoneNumber"`);
        await queryRunner.query(`ALTER TABLE "organization" ADD "phoneNumber" character varying(20) NOT NULL`);
        await queryRunner.query(`ALTER TABLE "organization" DROP CONSTRAINT "UQ_42d0d47829ba3aec5aad3bf627d"`);
        await queryRunner.query(`ALTER TABLE "organization" DROP COLUMN "telNumber"`);
        await queryRunner.query(`ALTER TABLE "organization" ADD "telNumber" character varying(20)`);
        await queryRunner.query(`ALTER TYPE "public"."user_status_enum" RENAME TO "user_status_enum_old"`);
        await queryRunner.query(`CREATE TYPE "public"."user_status_enum" AS ENUM('ACTIVE', 'INACTIVE', 'SUSPENDED')`);
        await queryRunner.query(`ALTER TABLE "user" ALTER COLUMN "status" DROP DEFAULT`);
        await queryRunner.query(`ALTER TABLE "user" ALTER COLUMN "status" TYPE "public"."user_status_enum" USING "status"::"text"::"public"."user_status_enum"`);
        await queryRunner.query(`ALTER TABLE "user" ALTER COLUMN "status" SET DEFAULT 'ACTIVE'`);
        await queryRunner.query(`DROP TYPE "public"."user_status_enum_old"`);
        await queryRunner.query(`CREATE UNIQUE INDEX "IDX_organization_email" ON "organization" ("email") `);
        await queryRunner.query(`CREATE UNIQUE INDEX "IDX_organization_name_en" ON "organization" ("orgEnglishName") `);
        await queryRunner.query(`ALTER TABLE "user" ADD CONSTRAINT "FK_3e103cdf85b7d6cb620b4db0f0c" FOREIGN KEY ("organization_id") REFERENCES "organization"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "user" DROP CONSTRAINT "FK_3e103cdf85b7d6cb620b4db0f0c"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_organization_name_en"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_organization_email"`);
        await queryRunner.query(`CREATE TYPE "public"."user_status_enum_old" AS ENUM('ACTIVE', 'INACTIVE', 'SUSPENDED')`);
        await queryRunner.query(`ALTER TABLE "user" ALTER COLUMN "status" DROP DEFAULT`);
        await queryRunner.query(`ALTER TABLE "user" ALTER COLUMN "status" TYPE "public"."user_status_enum_old" USING "status"::"text"::"public"."user_status_enum_old"`);
        await queryRunner.query(`ALTER TABLE "user" ALTER COLUMN "status" SET DEFAULT 'ACTIVE'`);
        await queryRunner.query(`DROP TYPE "public"."user_status_enum"`);
        await queryRunner.query(`ALTER TYPE "public"."user_status_enum_old" RENAME TO "user_status_enum"`);
        await queryRunner.query(`ALTER TABLE "organization" DROP COLUMN "telNumber"`);
        await queryRunner.query(`ALTER TABLE "organization" ADD "telNumber" character varying(225) NOT NULL`);
        await queryRunner.query(`ALTER TABLE "organization" ADD CONSTRAINT "UQ_42d0d47829ba3aec5aad3bf627d" UNIQUE ("telNumber")`);
        await queryRunner.query(`ALTER TABLE "organization" DROP COLUMN "phoneNumber"`);
        await queryRunner.query(`ALTER TABLE "organization" ADD "phoneNumber" character varying(225) NOT NULL`);
        await queryRunner.query(`ALTER TABLE "organization" ADD CONSTRAINT "UQ_7ff44b47dec7a86494b14a58ddf" UNIQUE ("phoneNumber")`);
        await queryRunner.query(`ALTER TABLE "organization" ADD CONSTRAINT "UQ_5d06de67ef6ab02cbd938988bb1" UNIQUE ("email")`);
        await queryRunner.query(`CREATE TYPE "public"."auth_status_enum_old" AS ENUM('ACTIVE', 'INACTIVE', 'SUSPENDED', 'PENDING_VERIFICATION')`);
        await queryRunner.query(`ALTER TABLE "auth" ALTER COLUMN "status" DROP DEFAULT`);
        await queryRunner.query(`ALTER TABLE "auth" ALTER COLUMN "status" TYPE "public"."auth_status_enum_old" USING "status"::"text"::"public"."auth_status_enum_old"`);
        await queryRunner.query(`ALTER TABLE "auth" ALTER COLUMN "status" SET DEFAULT 'PENDING_VERIFICATION'`);
        await queryRunner.query(`DROP TYPE "public"."auth_status_enum"`);
        await queryRunner.query(`ALTER TYPE "public"."auth_status_enum_old" RENAME TO "auth_status_enum"`);
        await queryRunner.query(`ALTER TABLE "user" DROP COLUMN "organization_id"`);
        await queryRunner.query(`ALTER TABLE "organization" ADD "slug" character varying(180) NOT NULL`);
        await queryRunner.query(`CREATE UNIQUE INDEX "oranization-slug" ON "organization" ("slug") `);
    }

}
