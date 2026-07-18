import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TechnologyEntity } from '@src/technologies/entities/technology.entity';
import { TechnologyService } from '@src/technologies/services/technology.service';

@Module({
  imports: [TypeOrmModule.forFeature([TechnologyEntity])],
  providers: [TechnologyService],
  exports: [TechnologyService],
})
export class TechnologyModule {}
