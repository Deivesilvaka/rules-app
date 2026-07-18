import { BaseEntity } from '@src/shared/database/base.entity';
import { UserEntity } from '@src/users/entities/user.entity';
import { Column, Entity, ManyToMany } from 'typeorm';

@Entity('technologies')
export class TechnologyEntity extends BaseEntity {
  @Column({
    name: 'name',
    type: 'varchar',
    length: 50,
    nullable: false,
    unique: true,
  })
  name: string;

  @ManyToMany(() => UserEntity, (user) => user.technologies)
  users?: UserEntity[];
}
