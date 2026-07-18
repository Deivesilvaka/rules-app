import { MigrationInterface, QueryRunner } from "typeorm";

export class EnablePgTrgmForJobSearch1784409012026 implements MigrationInterface {

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS pg_trgm`);
        await queryRunner.query(
            `CREATE INDEX "IDX_job_postings_title_trgm" ON "job_postings" USING gin ("title" gin_trgm_ops)`,
        );
        await queryRunner.query(
            `CREATE INDEX "IDX_technologies_name_trgm" ON "technologies" USING gin ("name" gin_trgm_ops)`,
        );
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP INDEX "public"."IDX_technologies_name_trgm"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_job_postings_title_trgm"`);
        await queryRunner.query(`DROP EXTENSION IF EXISTS pg_trgm`);
    }

}
