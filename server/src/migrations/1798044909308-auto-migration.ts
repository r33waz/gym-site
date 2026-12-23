import { MigrationInterface, QueryRunner } from "typeorm";

export class AutoMigration1798044909308 implements MigrationInterface {
    name = 'AutoMigration1798044909308'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "province" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_At" TIMESTAMP NOT NULL DEFAULT now(), "updated_At" TIMESTAMP NOT NULL DEFAULT now(), "nameEn" character varying(100) NOT NULL, "nameNe" character varying(100) NOT NULL, "slug" character varying(120) NOT NULL, CONSTRAINT "UQ_c4a66c0f1d49f1a324c9b0c5616" UNIQUE ("nameEn"), CONSTRAINT "UQ_0e407c43f1df9c7ced3457192f1" UNIQUE ("nameNe"), CONSTRAINT "PK_4f461cb46f57e806516b7073659" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE UNIQUE INDEX "UQ_province_slug" ON "province" ("slug") `);
        await queryRunner.query(`CREATE TABLE "district" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_At" TIMESTAMP NOT NULL DEFAULT now(), "updated_At" TIMESTAMP NOT NULL DEFAULT now(), "nameEn" character varying(100) NOT NULL, "namenp" character varying(100) NOT NULL, "slug" character varying(120) NOT NULL, CONSTRAINT "UQ_001dd2a63e3d253c5368e358724" UNIQUE ("nameEn"), CONSTRAINT "UQ_50f5fef7daccb271ff7a2fb1ba8" UNIQUE ("namenp"), CONSTRAINT "PK_ee5cb6fd5223164bb87ea693f1e" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE UNIQUE INDEX "UQ_district_slug" ON "district" ("slug") `);
        await queryRunner.query(`CREATE TABLE "municipality" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_At" TIMESTAMP NOT NULL DEFAULT now(), "updated_At" TIMESTAMP NOT NULL DEFAULT now(), "nameEn" character varying(100) NOT NULL, "nameNe" character varying(100) NOT NULL, "slug" character varying(140) NOT NULL, "district_id" uuid NOT NULL, CONSTRAINT "PK_281ad341f20df7c41b83a182e2a" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE UNIQUE INDEX "UQ_municipality_district_slug" ON "municipality" ("slug") `);
        await queryRunner.query(`CREATE TABLE "ward" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_At" TIMESTAMP NOT NULL DEFAULT now(), "updated_At" TIMESTAMP NOT NULL DEFAULT now(), "ward_number" smallint NOT NULL, "ward_number_ne" character varying(10) NOT NULL, "municipality_id" uuid NOT NULL, CONSTRAINT "PK_e6725fa4a50e449c4352d2230e1" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE UNIQUE INDEX "UQ_ward_municipality_number" ON "ward" ("ward_number") `);
        await queryRunner.query(`CREATE TABLE "organization" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_At" TIMESTAMP NOT NULL DEFAULT now(), "updated_At" TIMESTAMP NOT NULL DEFAULT now(), "orgEnglishName" character varying(150) NOT NULL, "orgNeplaihName" character varying(150), "slug" character varying(180) NOT NULL, "email" character varying(225) NOT NULL, "phoneNumber" character varying(225) NOT NULL, "telNumber" character varying(225) NOT NULL, CONSTRAINT "UQ_5d06de67ef6ab02cbd938988bb1" UNIQUE ("email"), CONSTRAINT "UQ_7ff44b47dec7a86494b14a58ddf" UNIQUE ("phoneNumber"), CONSTRAINT "UQ_42d0d47829ba3aec5aad3bf627d" UNIQUE ("telNumber"), CONSTRAINT "PK_472c1f99a32def1b0abb219cd67" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE UNIQUE INDEX "oranization-slug" ON "organization" ("slug") `);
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
        await queryRunner.query(`ALTER TABLE "municipality" ADD CONSTRAINT "FK_1b013b7bf24cc1b204e596f6038" FOREIGN KEY ("district_id") REFERENCES "district"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "ward" ADD CONSTRAINT "FK_c4fde0cc758686d4462ad1480a8" FOREIGN KEY ("municipality_id") REFERENCES "municipality"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "ward" DROP CONSTRAINT "FK_c4fde0cc758686d4462ad1480a8"`);
        await queryRunner.query(`ALTER TABLE "municipality" DROP CONSTRAINT "FK_1b013b7bf24cc1b204e596f6038"`);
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
        await queryRunner.query(`DROP INDEX "public"."oranization-slug"`);
        await queryRunner.query(`DROP TABLE "organization"`);
        await queryRunner.query(`DROP INDEX "public"."UQ_ward_municipality_number"`);
        await queryRunner.query(`DROP TABLE "ward"`);
        await queryRunner.query(`DROP INDEX "public"."UQ_municipality_district_slug"`);
        await queryRunner.query(`DROP TABLE "municipality"`);
        await queryRunner.query(`DROP INDEX "public"."UQ_district_slug"`);
        await queryRunner.query(`DROP TABLE "district"`);
        await queryRunner.query(`DROP INDEX "public"."UQ_province_slug"`);
        await queryRunner.query(`DROP TABLE "province"`);
    }

}
