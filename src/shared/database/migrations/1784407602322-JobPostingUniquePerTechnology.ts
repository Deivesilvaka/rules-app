import { MigrationInterface, QueryRunner } from "typeorm";

export class JobPostingUniquePerTechnology1784407602322 implements MigrationInterface {
    name = 'JobPostingUniquePerTechnology1784407602322'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP INDEX "public"."IDX_f3656376cad35343bf1fad9874"`);
        await queryRunner.query(`ALTER TABLE "verification" ALTER COLUMN "id" DROP DEFAULT`);
        await queryRunner.query(`ALTER TABLE "verification" ALTER COLUMN "id" SET DEFAULT gen_random_uuid()`);
        await queryRunner.query(`ALTER TABLE "user_technologies" DROP CONSTRAINT "FK_2dff5863def0b10c5935fe6ba3a"`);
        await queryRunner.query(`ALTER TABLE "job_postings" DROP CONSTRAINT "FK_babb011f428af49378da3cae940"`);
        await queryRunner.query(`ALTER TABLE "technologies" ALTER COLUMN "id" DROP DEFAULT`);
        await queryRunner.query(`ALTER TABLE "technologies" ALTER COLUMN "id" SET DEFAULT gen_random_uuid()`);
        await queryRunner.query(`ALTER TABLE "user_technologies" DROP CONSTRAINT "FK_b3e4c03d8109314ff018343a2d7"`);
        await queryRunner.query(`ALTER TABLE "users" ALTER COLUMN "id" DROP DEFAULT`);
        await queryRunner.query(`ALTER TABLE "users" ALTER COLUMN "id" SET DEFAULT gen_random_uuid()`);
        await queryRunner.query(`ALTER TABLE "job_postings" ALTER COLUMN "id" DROP DEFAULT`);
        await queryRunner.query(`ALTER TABLE "job_postings" ALTER COLUMN "id" SET DEFAULT gen_random_uuid()`);
        await queryRunner.query(`CREATE UNIQUE INDEX "IDX_9dbfec8bf0cca2830f5a11ae88" ON "job_postings" ("technology_id", "url") `);
        await queryRunner.query(`ALTER TABLE "job_postings" ADD CONSTRAINT "FK_babb011f428af49378da3cae940" FOREIGN KEY ("technology_id") REFERENCES "technologies"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "user_technologies" ADD CONSTRAINT "FK_b3e4c03d8109314ff018343a2d7" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE`);
        await queryRunner.query(`ALTER TABLE "user_technologies" ADD CONSTRAINT "FK_2dff5863def0b10c5935fe6ba3a" FOREIGN KEY ("technology_id") REFERENCES "technologies"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "user_technologies" DROP CONSTRAINT "FK_2dff5863def0b10c5935fe6ba3a"`);
        await queryRunner.query(`ALTER TABLE "user_technologies" DROP CONSTRAINT "FK_b3e4c03d8109314ff018343a2d7"`);
        await queryRunner.query(`ALTER TABLE "job_postings" DROP CONSTRAINT "FK_babb011f428af49378da3cae940"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_9dbfec8bf0cca2830f5a11ae88"`);
        await queryRunner.query(`ALTER TABLE "job_postings" ALTER COLUMN "id" DROP DEFAULT`);
        await queryRunner.query(`ALTER TABLE "job_postings" ALTER COLUMN "id" SET DEFAULT uuid_generate_v4()`);
        await queryRunner.query(`ALTER TABLE "users" ALTER COLUMN "id" DROP DEFAULT`);
        await queryRunner.query(`ALTER TABLE "users" ALTER COLUMN "id" SET DEFAULT uuid_generate_v4()`);
        await queryRunner.query(`ALTER TABLE "user_technologies" ADD CONSTRAINT "FK_b3e4c03d8109314ff018343a2d7" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE`);
        await queryRunner.query(`ALTER TABLE "technologies" ALTER COLUMN "id" DROP DEFAULT`);
        await queryRunner.query(`ALTER TABLE "technologies" ALTER COLUMN "id" SET DEFAULT uuid_generate_v4()`);
        await queryRunner.query(`ALTER TABLE "job_postings" ADD CONSTRAINT "FK_babb011f428af49378da3cae940" FOREIGN KEY ("technology_id") REFERENCES "technologies"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "user_technologies" ADD CONSTRAINT "FK_2dff5863def0b10c5935fe6ba3a" FOREIGN KEY ("technology_id") REFERENCES "technologies"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "verification" ALTER COLUMN "id" DROP DEFAULT`);
        await queryRunner.query(`ALTER TABLE "verification" ALTER COLUMN "id" SET DEFAULT uuid_generate_v4()`);
        await queryRunner.query(`CREATE UNIQUE INDEX "IDX_f3656376cad35343bf1fad9874" ON "job_postings" ("url") `);
    }

}
