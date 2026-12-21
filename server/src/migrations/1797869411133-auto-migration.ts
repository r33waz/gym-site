import { MigrationInterface, QueryRunner } from "typeorm";

export class AutoMigration1797869411133 implements MigrationInterface {
    name = 'AutoMigration1797869411133'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "auth" DROP CONSTRAINT "FK_9922406dc7d70e20423aeffadf3"`);
        await queryRunner.query(`ALTER TABLE "auth" DROP CONSTRAINT "REL_9922406dc7d70e20423aeffadf"`);
        await queryRunner.query(`ALTER TABLE "auth" DROP COLUMN "user_id"`);
        await queryRunner.query(`ALTER TABLE "auth" ADD "loginfailedAttempts" integer NOT NULL DEFAULT '0'`);
        await queryRunner.query(`ALTER TABLE "auth" ADD "failedAttempts" integer NOT NULL DEFAULT '0'`);
        await queryRunner.query(`ALTER TABLE "auth" ADD "lockedUntil" TIMESTAMP WITH TIME ZONE`);
        await queryRunner.query(`ALTER TYPE "public"."auth_status_enum" RENAME TO "auth_status_enum_old"`);
        await queryRunner.query(`CREATE TYPE "public"."auth_status_enum" AS ENUM('ACTIVE', 'INACTIVE', 'SUSPENDED', 'PENDING_VERIFICATION')`);
        await queryRunner.query(`ALTER TABLE "auth" ALTER COLUMN "status" DROP DEFAULT`);
        await queryRunner.query(`ALTER TABLE "auth" ALTER COLUMN "status" TYPE "public"."auth_status_enum" USING "status"::"text"::"public"."auth_status_enum"`);
        await queryRunner.query(`ALTER TABLE "auth" ALTER COLUMN "status" SET DEFAULT 'PENDING_VERIFICATION'`);
        await queryRunner.query(`DROP TYPE "public"."auth_status_enum_old"`);
        await queryRunner.query(`ALTER TYPE "public"."user_status_enum" RENAME TO "user_status_enum_old"`);
        await queryRunner.query(`CREATE TYPE "public"."user_status_enum" AS ENUM('ACTIVE', 'INACTIVE', 'SUSPENDED')`);
        await queryRunner.query(`ALTER TABLE "user" ALTER COLUMN "status" DROP DEFAULT`);
        await queryRunner.query(`ALTER TABLE "user" ALTER COLUMN "status" TYPE "public"."user_status_enum" USING "status"::"text"::"public"."user_status_enum"`);
        await queryRunner.query(`ALTER TABLE "user" ALTER COLUMN "status" SET DEFAULT 'ACTIVE'`);
        await queryRunner.query(`DROP TYPE "public"."user_status_enum_old"`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TYPE "public"."user_status_enum_old" AS ENUM('ACTIVE', 'INACTIVE', 'SUSPENDED')`);
        await queryRunner.query(`ALTER TABLE "user" ALTER COLUMN "status" DROP DEFAULT`);
        await queryRunner.query(`ALTER TABLE "user" ALTER COLUMN "status" TYPE "public"."user_status_enum_old" USING "status"::"text"::"public"."user_status_enum_old"`);
        await queryRunner.query(`ALTER TABLE "user" ALTER COLUMN "status" SET DEFAULT 'ACTIVE'`);
        await queryRunner.query(`DROP TYPE "public"."user_status_enum"`);
        await queryRunner.query(`ALTER TYPE "public"."user_status_enum_old" RENAME TO "user_status_enum"`);
        await queryRunner.query(`CREATE TYPE "public"."auth_status_enum_old" AS ENUM('ACTIVE', 'INACTIVE', 'SUSPENDED', 'PENDING_VERIFICATION')`);
        await queryRunner.query(`ALTER TABLE "auth" ALTER COLUMN "status" DROP DEFAULT`);
        await queryRunner.query(`ALTER TABLE "auth" ALTER COLUMN "status" TYPE "public"."auth_status_enum_old" USING "status"::"text"::"public"."auth_status_enum_old"`);
        await queryRunner.query(`ALTER TABLE "auth" ALTER COLUMN "status" SET DEFAULT 'PENDING_VERIFICATION'`);
        await queryRunner.query(`DROP TYPE "public"."auth_status_enum"`);
        await queryRunner.query(`ALTER TYPE "public"."auth_status_enum_old" RENAME TO "auth_status_enum"`);
        await queryRunner.query(`ALTER TABLE "auth" DROP COLUMN "lockedUntil"`);
        await queryRunner.query(`ALTER TABLE "auth" DROP COLUMN "failedAttempts"`);
        await queryRunner.query(`ALTER TABLE "auth" DROP COLUMN "loginfailedAttempts"`);
        await queryRunner.query(`ALTER TABLE "auth" ADD "user_id" uuid`);
        await queryRunner.query(`ALTER TABLE "auth" ADD CONSTRAINT "REL_9922406dc7d70e20423aeffadf" UNIQUE ("user_id")`);
        await queryRunner.query(`ALTER TABLE "auth" ADD CONSTRAINT "FK_9922406dc7d70e20423aeffadf3" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

}
