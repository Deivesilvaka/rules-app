import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateJobPostings1784406447237 implements MigrationInterface {
    name = 'CreateJobPostings1784406447237'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "job_postings" ("id" uuid NOT NULL DEFAULT gen_random_uuid(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "created_at" TIMESTAMP NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP, "technology_id" uuid NOT NULL, "source" character varying(30) NOT NULL, "external_id" character varying(255), "title" character varying(255) NOT NULL, "company" character varying(255), "location" character varying(255), "url" text NOT NULL, "external_updated_at" TIMESTAMP, CONSTRAINT "PK_dda635ece382c8ad2d90a179182" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE UNIQUE INDEX "IDX_f3656376cad35343bf1fad9874" ON "job_postings" ("url") `);
        await queryRunner.query(`ALTER TABLE "verification" ALTER COLUMN "id" DROP DEFAULT`);
        await queryRunner.query(`ALTER TABLE "verification" ALTER COLUMN "id" SET DEFAULT gen_random_uuid()`);
        await queryRunner.query(`ALTER TABLE "user_technologies" DROP CONSTRAINT "FK_2dff5863def0b10c5935fe6ba3a"`);
        await queryRunner.query(`ALTER TABLE "technologies" ALTER COLUMN "id" DROP DEFAULT`);
        await queryRunner.query(`ALTER TABLE "technologies" ALTER COLUMN "id" SET DEFAULT gen_random_uuid()`);
        await queryRunner.query(`ALTER TABLE "user_technologies" DROP CONSTRAINT "FK_b3e4c03d8109314ff018343a2d7"`);
        await queryRunner.query(`ALTER TABLE "users" ALTER COLUMN "id" DROP DEFAULT`);
        await queryRunner.query(`ALTER TABLE "users" ALTER COLUMN "id" SET DEFAULT gen_random_uuid()`);
        await queryRunner.query(`ALTER TABLE "job_postings" ADD CONSTRAINT "FK_babb011f428af49378da3cae940" FOREIGN KEY ("technology_id") REFERENCES "technologies"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "user_technologies" ADD CONSTRAINT "FK_b3e4c03d8109314ff018343a2d7" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE`);
        await queryRunner.query(`ALTER TABLE "user_technologies" ADD CONSTRAINT "FK_2dff5863def0b10c5935fe6ba3a" FOREIGN KEY ("technology_id") REFERENCES "technologies"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "user_technologies" DROP CONSTRAINT "FK_2dff5863def0b10c5935fe6ba3a"`);
        await queryRunner.query(`ALTER TABLE "user_technologies" DROP CONSTRAINT "FK_b3e4c03d8109314ff018343a2d7"`);
        await queryRunner.query(`ALTER TABLE "job_postings" DROP CONSTRAINT "FK_babb011f428af49378da3cae940"`);
        await queryRunner.query(`ALTER TABLE "users" ALTER COLUMN "id" DROP DEFAULT`);
        await queryRunner.query(`ALTER TABLE "users" ALTER COLUMN "id" SET DEFAULT uuid_generate_v4()`);
        await queryRunner.query(`ALTER TABLE "user_technologies" ADD CONSTRAINT "FK_b3e4c03d8109314ff018343a2d7" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE`);
        await queryRunner.query(`ALTER TABLE "technologies" ALTER COLUMN "id" DROP DEFAULT`);
        await queryRunner.query(`ALTER TABLE "technologies" ALTER COLUMN "id" SET DEFAULT uuid_generate_v4()`);
        await queryRunner.query(`ALTER TABLE "user_technologies" ADD CONSTRAINT "FK_2dff5863def0b10c5935fe6ba3a" FOREIGN KEY ("technology_id") REFERENCES "technologies"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "verification" ALTER COLUMN "id" DROP DEFAULT`);
        await queryRunner.query(`ALTER TABLE "verification" ALTER COLUMN "id" SET DEFAULT uuid_generate_v4()`);
        await queryRunner.query(`DROP INDEX "public"."IDX_f3656376cad35343bf1fad9874"`);
        await queryRunner.query(`DROP TABLE "job_postings"`);
    }

}
