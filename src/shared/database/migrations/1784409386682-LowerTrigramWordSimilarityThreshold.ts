import { MigrationInterface, QueryRunner } from "typeorm";

export class LowerTrigramWordSimilarityThreshold1784409386682 implements MigrationInterface {

    public async up(queryRunner: QueryRunner): Promise<void> {
        const [{ current_database }] = await queryRunner.query('SELECT current_database()');
        await queryRunner.query(
            `ALTER DATABASE "${current_database}" SET pg_trgm.word_similarity_threshold = 0.4`,
        );
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        const [{ current_database }] = await queryRunner.query('SELECT current_database()');
        await queryRunner.query(
            `ALTER DATABASE "${current_database}" RESET pg_trgm.word_similarity_threshold`,
        );
    }

}
