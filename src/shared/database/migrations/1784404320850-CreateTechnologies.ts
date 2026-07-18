import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateTechnologies1784404320850 implements MigrationInterface {
    name = 'CreateTechnologies1784404320850'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "technologies" ("id" uuid NOT NULL DEFAULT gen_random_uuid(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "created_at" TIMESTAMP NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP, "name" character varying(50) NOT NULL, CONSTRAINT "UQ_46800813f460eb131823371caee" UNIQUE ("name"), CONSTRAINT "PK_9a97465b79568f00becacdd4e4a" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "user_technologies" ("user_id" uuid NOT NULL, "technology_id" uuid NOT NULL, CONSTRAINT "PK_90c1b070c938898c972d1588828" PRIMARY KEY ("user_id", "technology_id"))`);
        await queryRunner.query(`CREATE INDEX "IDX_b3e4c03d8109314ff018343a2d" ON "user_technologies" ("user_id") `);
        await queryRunner.query(`CREATE INDEX "IDX_2dff5863def0b10c5935fe6ba3" ON "user_technologies" ("technology_id") `);
        await queryRunner.query(`ALTER TABLE "verification" ALTER COLUMN "id" DROP DEFAULT`);
        await queryRunner.query(`ALTER TABLE "verification" ALTER COLUMN "id" SET DEFAULT gen_random_uuid()`);
        await queryRunner.query(`ALTER TABLE "users" ALTER COLUMN "id" DROP DEFAULT`);
        await queryRunner.query(`ALTER TABLE "users" ALTER COLUMN "id" SET DEFAULT gen_random_uuid()`);
        await queryRunner.query(`ALTER TABLE "user_technologies" ADD CONSTRAINT "FK_b3e4c03d8109314ff018343a2d7" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE`);
        await queryRunner.query(`ALTER TABLE "user_technologies" ADD CONSTRAINT "FK_2dff5863def0b10c5935fe6ba3a" FOREIGN KEY ("technology_id") REFERENCES "technologies"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "user_technologies" DROP CONSTRAINT "FK_2dff5863def0b10c5935fe6ba3a"`);
        await queryRunner.query(`ALTER TABLE "user_technologies" DROP CONSTRAINT "FK_b3e4c03d8109314ff018343a2d7"`);
        await queryRunner.query(`ALTER TABLE "users" ALTER COLUMN "id" DROP DEFAULT`);
        await queryRunner.query(`ALTER TABLE "users" ALTER COLUMN "id" SET DEFAULT uuid_generate_v4()`);
        await queryRunner.query(`ALTER TABLE "verification" ALTER COLUMN "id" DROP DEFAULT`);
        await queryRunner.query(`ALTER TABLE "verification" ALTER COLUMN "id" SET DEFAULT uuid_generate_v4()`);
        await queryRunner.query(`DROP INDEX "public"."IDX_2dff5863def0b10c5935fe6ba3"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_b3e4c03d8109314ff018343a2d"`);
        await queryRunner.query(`DROP TABLE "user_technologies"`);
        await queryRunner.query(`DROP TABLE "technologies"`);
    }

}
