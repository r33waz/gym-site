import { MigrationInterface, QueryRunner } from "typeorm";

export class AutoMigration1798126101285 implements MigrationInterface {
    name = 'AutoMigration1798126101285'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "district" DROP CONSTRAINT "FK_district_province"`);
        await queryRunner.query(`CREATE TABLE "address" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_At" TIMESTAMP NOT NULL DEFAULT now(), "updated_At" TIMESTAMP NOT NULL DEFAULT now(), "streetAddress" character varying(255), "postalCode" character varying(20), "province_id" uuid NOT NULL, "district_id" uuid NOT NULL, "municipality_id" uuid NOT NULL, "ward_id" uuid NOT NULL, CONSTRAINT "PK_d92de1f82754668b5f5f5dd4fd5" PRIMARY KEY ("id"))`);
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
        await queryRunner.query(`ALTER TABLE "district" ADD CONSTRAINT "FK_20bbec53bfceb008df55035d900" FOREIGN KEY ("province_id") REFERENCES "province"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "address" ADD CONSTRAINT "FK_4f4f5db6965d8b7efcea357f330" FOREIGN KEY ("province_id") REFERENCES "province"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "address" ADD CONSTRAINT "FK_64989ed42a39bc4b40d51d13e0e" FOREIGN KEY ("district_id") REFERENCES "district"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "address" ADD CONSTRAINT "FK_991c7ae7af44b12f204a1193184" FOREIGN KEY ("municipality_id") REFERENCES "municipality"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "address" ADD CONSTRAINT "FK_e5ad8623648a0deb50ddf4e9550" FOREIGN KEY ("ward_id") REFERENCES "ward"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "address" DROP CONSTRAINT "FK_e5ad8623648a0deb50ddf4e9550"`);
        await queryRunner.query(`ALTER TABLE "address" DROP CONSTRAINT "FK_991c7ae7af44b12f204a1193184"`);
        await queryRunner.query(`ALTER TABLE "address" DROP CONSTRAINT "FK_64989ed42a39bc4b40d51d13e0e"`);
        await queryRunner.query(`ALTER TABLE "address" DROP CONSTRAINT "FK_4f4f5db6965d8b7efcea357f330"`);
        await queryRunner.query(`ALTER TABLE "district" DROP CONSTRAINT "FK_20bbec53bfceb008df55035d900"`);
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
        await queryRunner.query(`DROP TABLE "address"`);
        await queryRunner.query(`ALTER TABLE "district" ADD CONSTRAINT "FK_district_province" FOREIGN KEY ("province_id") REFERENCES "province"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`);
    }

}
