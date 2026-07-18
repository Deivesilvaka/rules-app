import { BaseEntity } from '@src/shared/database/base.entity';
import { TechnologyEntity } from '@src/technologies/entities/technology.entity';
import { Column, Entity, Index, JoinColumn, ManyToOne } from 'typeorm';

@Entity('job_postings')
@Index(['technologyId', 'url'], { unique: true })
export class JobPostingEntity extends BaseEntity {
  @Column({ name: 'technology_id', type: 'uuid', nullable: false })
  technologyId: string;

  @ManyToOne(() => TechnologyEntity, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'technology_id' })
  technology: TechnologyEntity;

  @Column({ name: 'source', type: 'varchar', length: 30, nullable: false })
  source: string;

  @Column({ name: 'external_id', type: 'varchar', length: 255, nullable: true })
  externalId?: string;

  @Column({ name: 'title', type: 'varchar', length: 255, nullable: false })
  title: string;

  @Column({ name: 'company', type: 'varchar', length: 255, nullable: true })
  company?: string;

  @Column({ name: 'location', type: 'varchar', length: 255, nullable: true })
  location?: string;

  @Column({ name: 'url', type: 'text', nullable: false })
  url: string;

  @Column({
    name: 'external_updated_at',
    type: 'timestamp',
    nullable: true,
    default: null,
  })
  externalUpdatedAt: Date | null;
}
