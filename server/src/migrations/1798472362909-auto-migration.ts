import { MigrationInterface, QueryRunner } from 'typeorm';

export class AutoMigration1798472362909 implements MigrationInterface {
  name = 'AutoMigration1798472362909';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Remove redundant email index.
    await queryRunner.query(`
      DROP INDEX "public"."IDX_users_email"
    `);

    // Create role table.
    await queryRunner.query(`
      CREATE TABLE "role" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "created_At" TIMESTAMP NOT NULL DEFAULT now(),
        "updated_At" TIMESTAMP NOT NULL DEFAULT now(),
        "roleCode" character varying(100) NOT NULL,
        "roleName" character varying(100) NOT NULL,
        "description" character varying(255),
        "isActive" boolean NOT NULL DEFAULT true,
        CONSTRAINT "PK_b36bcfe02fc8de3c57a8b2391c2"
        PRIMARY KEY ("id")
      )
    `);

    // Create user_role junction table.
    await queryRunner.query(`
      CREATE TABLE "user_role" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "created_At" TIMESTAMP NOT NULL DEFAULT now(),
        "updated_At" TIMESTAMP NOT NULL DEFAULT now(),
        "user_id" uuid NOT NULL,
        "role_id" uuid NOT NULL,
        "organization_id" uuid,
        "assigned_by" uuid,
        CONSTRAINT "PK_fb2e442d14add3cefbdf33c4561"
        PRIMARY KEY ("id")
      )
    `);

    // Update auth status enum.
    await queryRunner.query(`
      ALTER TYPE "public"."auth_status_enum"
      RENAME TO "auth_status_enum_old"
    `);

    await queryRunner.query(`
      CREATE TYPE "public"."auth_status_enum"
      AS ENUM('ACTIVE', 'INACTIVE', 'SUSPENDED', 'PENDING_VERIFICATION')
    `);

    await queryRunner.query(`
      ALTER TABLE "auth"
      ALTER COLUMN "status" DROP DEFAULT
    `);

    await queryRunner.query(`
      ALTER TABLE "auth"
      ALTER COLUMN "status" TYPE "public"."auth_status_enum"
      USING "status"::"text"::"public"."auth_status_enum"
    `);

    await queryRunner.query(`
      ALTER TABLE "auth"
      ALTER COLUMN "status" SET DEFAULT 'PENDING_VERIFICATION'
    `);

    await queryRunner.query(`
      DROP TYPE "public"."auth_status_enum_old"
    `);

    // Drop existing user indexes.
    await queryRunner.query(`
      DROP INDEX "public"."IDX_users_first_name"
    `);

    await queryRunner.query(`
      DROP INDEX "public"."IDX_users_last_name"
    `);

    // Increase user name column lengths without losing data.
    await queryRunner.query(`
      ALTER TABLE "user"
      ALTER COLUMN "firstName" TYPE character varying(100)
    `);

    await queryRunner.query(`
      ALTER TABLE "user"
      ALTER COLUMN "lastName" TYPE character varying(100)
    `);

    // Recreate user indexes.
    await queryRunner.query(`
      CREATE INDEX "IDX_users_first_name"
      ON "user" ("firstName")
    `);

    await queryRunner.query(`
      CREATE INDEX "IDX_users_last_name"
      ON "user" ("lastName")
    `);

    // Update user status enum.
    await queryRunner.query(`
      ALTER TYPE "public"."user_status_enum"
      RENAME TO "user_status_enum_old"
    `);

    await queryRunner.query(`
      CREATE TYPE "public"."user_status_enum"
      AS ENUM('ACTIVE', 'INACTIVE', 'SUSPENDED')
    `);

    await queryRunner.query(`
      ALTER TABLE "user"
      ALTER COLUMN "status" DROP DEFAULT
    `);

    await queryRunner.query(`
      ALTER TABLE "user"
      ALTER COLUMN "status" TYPE "public"."user_status_enum"
      USING "status"::"text"::"public"."user_status_enum"
    `);

    await queryRunner.query(`
      ALTER TABLE "user"
      ALTER COLUMN "status" SET DEFAULT 'ACTIVE'
    `);

    await queryRunner.query(`
      DROP TYPE "public"."user_status_enum_old"
    `);

    // Add user foreign key.
    await queryRunner.query(`
      ALTER TABLE "user_role"
      ADD CONSTRAINT "FK_d0e5815877f7395a198a4cb0a46"
      FOREIGN KEY ("user_id")
      REFERENCES "user"("id")
      ON DELETE CASCADE
      ON UPDATE NO ACTION
    `);

    // Add role foreign key.
    await queryRunner.query(`
      ALTER TABLE "user_role"
      ADD CONSTRAINT "FK_dba55ed826ef26b5b22bd39409b"
      FOREIGN KEY ("role_id")
      REFERENCES "role"("id")
      ON DELETE RESTRICT
      ON UPDATE NO ACTION
    `);

    // Add organization foreign key.
    await queryRunner.query(`
      ALTER TABLE "user_role"
      ADD CONSTRAINT "FK_a54d44d91af04572c83e19254ea"
      FOREIGN KEY ("organization_id")
      REFERENCES "organization"("id")
      ON DELETE RESTRICT
      ON UPDATE NO ACTION
    `);

    // Add assigned_by foreign key.
    await queryRunner.query(`
      ALTER TABLE "user_role"
      ADD CONSTRAINT "FK_847702558b3d22756abc53fb4ee"
      FOREIGN KEY ("assigned_by")
      REFERENCES "user"("id")
      ON DELETE SET NULL
      ON UPDATE NO ACTION
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Remove foreign keys.
    await queryRunner.query(`
      ALTER TABLE "user_role"
      DROP CONSTRAINT "FK_847702558b3d22756abc53fb4ee"
    `);

    await queryRunner.query(`
      ALTER TABLE "user_role"
      DROP CONSTRAINT "FK_a54d44d91af04572c83e19254ea"
    `);

    await queryRunner.query(`
      ALTER TABLE "user_role"
      DROP CONSTRAINT "FK_dba55ed826ef26b5b22bd39409b"
    `);

    await queryRunner.query(`
      ALTER TABLE "user_role"
      DROP CONSTRAINT "FK_d0e5815877f7395a198a4cb0a46"
    `);

    // Restore original user status enum.
    await queryRunner.query(`
      ALTER TYPE "public"."user_status_enum"
      RENAME TO "user_status_enum_old"
    `);

    await queryRunner.query(`
      CREATE TYPE "public"."user_status_enum"
      AS ENUM('ACTIVE', 'INACTIVE', 'SUSPENDED')
    `);

    await queryRunner.query(`
      ALTER TABLE "user"
      ALTER COLUMN "status" DROP DEFAULT
    `);

    await queryRunner.query(`
      ALTER TABLE "user"
      ALTER COLUMN "status" TYPE "public"."user_status_enum"
      USING "status"::"text"::"public"."user_status_enum"
    `);

    await queryRunner.query(`
      ALTER TABLE "user"
      ALTER COLUMN "status" SET DEFAULT 'ACTIVE'
    `);

    await queryRunner.query(`
      DROP TYPE "public"."user_status_enum_old"
    `);

    // Drop indexes before restoring original column lengths.
    await queryRunner.query(`
      DROP INDEX "public"."IDX_users_first_name"
    `);

    await queryRunner.query(`
      DROP INDEX "public"."IDX_users_last_name"
    `);

    // Restore original column lengths without dropping columns.
    // This will fail if any existing name exceeds 10 characters.
    await queryRunner.query(`
      ALTER TABLE "user"
      ALTER COLUMN "firstName" TYPE character varying(10)
    `);

    await queryRunner.query(`
      ALTER TABLE "user"
      ALTER COLUMN "lastName" TYPE character varying(10)
    `);

    // Recreate original indexes.
    await queryRunner.query(`
      CREATE INDEX "IDX_users_first_name"
      ON "user" ("firstName")
    `);

    await queryRunner.query(`
      CREATE INDEX "IDX_users_last_name"
      ON "user" ("lastName")
    `);

    // Restore original auth status enum.
    await queryRunner.query(`
      ALTER TYPE "public"."auth_status_enum"
      RENAME TO "auth_status_enum_old"
    `);

    await queryRunner.query(`
      CREATE TYPE "public"."auth_status_enum"
      AS ENUM('ACTIVE', 'INACTIVE', 'SUSPENDED', 'PENDING_VERIFICATION')
    `);

    await queryRunner.query(`
      ALTER TABLE "auth"
      ALTER COLUMN "status" DROP DEFAULT
    `);

    await queryRunner.query(`
      ALTER TABLE "auth"
      ALTER COLUMN "status" TYPE "public"."auth_status_enum"
      USING "status"::"text"::"public"."auth_status_enum"
    `);

    await queryRunner.query(`
      ALTER TABLE "auth"
      ALTER COLUMN "status" SET DEFAULT 'PENDING_VERIFICATION'
    `);

    await queryRunner.query(`
      DROP TYPE "public"."auth_status_enum_old"
    `);

    // Drop newly created tables.
    await queryRunner.query(`
      DROP TABLE "user_role"
    `);

    await queryRunner.query(`
      DROP TABLE "role"
    `);

    // Restore original email index.
    await queryRunner.query(`
      CREATE INDEX "IDX_users_email"
      ON "auth" ("email")
    `);
  }
}
