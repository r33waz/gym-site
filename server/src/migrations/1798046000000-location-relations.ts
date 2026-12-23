import { MigrationInterface, QueryRunner } from 'typeorm';

export class LocationRelations1798046000000 implements MigrationInterface {
  name = 'LocationRelations1798046000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "district" RENAME COLUMN "namenp" TO "nameNe"`,
    );
    await queryRunner.query(
      `ALTER TABLE "district" ADD "province_id" uuid NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "district" ADD CONSTRAINT "FK_district_province" FOREIGN KEY ("province_id") REFERENCES "province"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."UQ_ward_municipality_number"`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "UQ_ward_municipality_number" ON "ward" ("municipality_id", "ward_number")`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `DROP INDEX "public"."UQ_ward_municipality_number"`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "UQ_ward_municipality_number" ON "ward" ("ward_number")`,
    );
    await queryRunner.query(
      `ALTER TABLE "district" DROP CONSTRAINT "FK_district_province"`,
    );
    await queryRunner.query(
      `ALTER TABLE "district" DROP COLUMN "province_id"`,
    );
    await queryRunner.query(
      `ALTER TABLE "district" RENAME COLUMN "nameNe" TO "namenp"`,
    );
  }
}
