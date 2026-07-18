import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JobPostingEntity } from '@src/job-postings/entities/job-posting.entity';
import { JobPostingsController } from '@src/job-postings/controllers/job-postings.controller';
import { JobPostingsService } from '@src/job-postings/services/job-postings.service';
import { JobScanSchedulerService } from '@src/job-postings/services/job-scan-scheduler.service';
import { JoobleJobSearchProvider } from '@src/job-postings/providers/jooble-job-search.provider';
import { JobPostingsModuleAlias } from '@src/job-postings/constants/alias';
import { TechnologyModule } from '@src/technologies/technologies.module';

@Module({
  imports: [TypeOrmModule.forFeature([JobPostingEntity]), TechnologyModule],
  controllers: [JobPostingsController],
  providers: [
    JobPostingsService,
    JobScanSchedulerService,
    {
      provide: JobPostingsModuleAlias.JOB_SEARCH_PROVIDER_ALIAS,
      useClass: JoobleJobSearchProvider,
    },
  ],
  exports: [JobPostingsService],
})
export class JobPostingsModule {}
