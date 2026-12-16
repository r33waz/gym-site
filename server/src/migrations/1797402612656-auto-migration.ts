import { MigrationInterface, QueryRunner } from "typeorm";

export class AutoMigration1797402612656 implements MigrationInterface {
    name = 'AutoMigration1797402612656'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "auth" ADD "emailVerificationTokenHash" character varying(64)`);
        await queryRunner.query(`ALTER TABLE "auth" ADD "emailVerificationExpiresAt" TIMESTAMP WITH TIME ZONE`);
        await queryRunner.query(`ALTER TABLE "auth" ADD "passwordChangeTokenHash" character varying(64)`);
        await queryRunner.query(`ALTER TABLE "auth" ADD "passwordChangeExpiresAt" TIMESTAMP WITH TIME ZONE`);
        await queryRunner.query(`ALTER TYPE "public"."user_status_enum" RENAME TO "user_status_enum_old"`);
        await queryRunner.query(`CREATE TYPE "public"."user_status_enum" AS ENUM('ACTIVE', 'INACTIVE', 'SUSPENDED')`);
        await queryRunner.query(`ALTER TABLE "user" ALTER COLUMN "status" DROP DEFAULT`);
        await queryRunner.query(`ALTER TABLE "user" ALTER COLUMN "status" TYPE "public"."user_status_enum" USING "status"::"text"::"public"."user_status_enum"`);
        await queryRunner.query(`ALTER TABLE "user" ALTER COLUMN "status" SET DEFAULT 'ACTIVE'`);
        await queryRunner.query(`DROP TYPE "public"."user_status_enum_old"`);
        await queryRunner.query(`ALTER TYPE "public"."auth_status_enum" RENAME TO "auth_status_enum_old"`);
        await queryRunner.query(`CREATE TYPE "public"."auth_status_enum" AS ENUM('ACTIVE', 'INACTIVE', 'SUSPENDED', 'PENDING_VERIFICATION')`);
        await queryRunner.query(`ALTER TABLE "auth" ALTER COLUMN "status" DROP DEFAULT`);
        await queryRunner.query(`ALTER TABLE "auth" ALTER COLUMN "status" TYPE "public"."auth_status_enum" USING "status"::"text"::"public"."auth_status_enum"`);
        await queryRunner.query(`ALTER TABLE "auth" ALTER COLUMN "status" SET DEFAULT 'PENDING_VERIFICATION'`);
        await queryRunner.query(`DROP TYPE "public"."auth_status_enum_old"`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TYPE "public"."auth_status_enum_old" AS ENUM('ACTIVE', 'INACTIVE', 'SUSPENDED', 'PENDING_VERIFICATION')`);
        await queryRunner.query(`ALTER TABLE "auth" ALTER COLUMN "status" DROP DEFAULT`);
        await queryRunner.query(`ALTER TABLE "auth" ALTER COLUMN "status" TYPE "public"."auth_status_enum_old" USING "status"::"text"::"public"."auth_status_enum_old"`);
        await queryRunner.query(`ALTER TABLE "auth" ALTER COLUMN "status" SET DEFAULT 'PENDING_VERIFICATION'`);
        await queryRunner.query(`DROP TYPE "public"."auth_status_enum"`);
        await queryRunner.query(`ALTER TYPE "public"."auth_status_enum_old" RENAME TO "auth_status_enum"`);
        await queryRunner.query(`CREATE TYPE "public"."user_status_enum_old" AS ENUM('ACTIVE', 'INACTIVE', 'SUSPENDED')`);
        await queryRunner.query(`ALTER TABLE "user" ALTER COLUMN "status" DROP DEFAULT`);
        await queryRunner.query(`ALTER TABLE "user" ALTER COLUMN "status" TYPE "public"."user_status_enum_old" USING "status"::"text"::"public"."user_status_enum_old"`);
        await queryRunner.query(`ALTER TABLE "user" ALTER COLUMN "status" SET DEFAULT 'ACTIVE'`);
        await queryRunner.query(`DROP TYPE "public"."user_status_enum"`);
        await queryRunner.query(`ALTER TYPE "public"."user_status_enum_old" RENAME TO "user_status_enum"`);
        await queryRunner.query(`ALTER TABLE "auth" DROP COLUMN "passwordChangeExpiresAt"`);
        await queryRunner.query(`ALTER TABLE "auth" DROP COLUMN "passwordChangeTokenHash"`);
        await queryRunner.query(`ALTER TABLE "auth" DROP COLUMN "emailVerificationExpiresAt"`);
        await queryRunner.query(`ALTER TABLE "auth" DROP COLUMN "emailVerificationTokenHash"`);
    }

}
