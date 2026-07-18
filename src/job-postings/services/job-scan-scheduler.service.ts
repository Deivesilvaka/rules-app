import {
  Inject,
  Injectable,
  Logger,
  OnModuleDestroy,
  OnModuleInit,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { SchedulerRegistry } from '@nestjs/schedule';
import { JobPostingsModuleAlias } from '@src/job-postings/constants/alias';
import { IJobSearchProvider } from '@src/job-postings/interfaces/job-search-provider.interface';
import { JobPostingsService } from '@src/job-postings/services/job-postings.service';
import { TechnologyService } from '@src/technologies/services/technology.service';
import { JoobleNotConfiguredError } from '@src/job-postings/providers/jooble-job-search.provider';

const INTERVAL_NAME = 'job-scan-interval';
const DEFAULT_INTERVAL_MINUTES = 60;
const DEFAULT_RETENTION_DAYS = 14;
const DELAY_BETWEEN_SEARCHES_MS = 300;

@Injectable()
export class JobScanSchedulerService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(JobScanSchedulerService.name);
  private isRunning = false;

  constructor(
    private readonly schedulerRegistry: SchedulerRegistry,
    private readonly configService: ConfigService,
    private readonly jobPostingsService: JobPostingsService,
    private readonly technologyService: TechnologyService,
    @Inject(JobPostingsModuleAlias.JOB_SEARCH_PROVIDER_ALIAS)
    private readonly jobSearchProvider: IJobSearchProvider,
  ) {}

  onModuleInit() {
    if (!this.isEnabled()) {
      this.logger.log('Job scan is disabled (JOB_SCAN_ENABLED=false) — skipping');
      return;
    }

    const minutes = this.resolveIntervalMinutes();
    const intervalMs = minutes * 60 * 1000;

    const interval = setInterval(() => {
      this.runScanCycle().catch((error) =>
        this.logger.error(`Job scan cycle failed: ${error.message}`, error.stack),
      );
    }, intervalMs);

    this.schedulerRegistry.addInterval(INTERVAL_NAME, interval);
    this.logger.log(`Job scan scheduled every ${minutes} minute(s)`);
  }

  private isEnabled(): boolean {
    const configured = this.configService
      .get('JOB_SCAN_ENABLED', 'true')
      ?.toString()
      .trim()
      .toLowerCase();

    return !['false', '0', 'no', 'off'].includes(configured);
  }

  onModuleDestroy() {
    if (this.schedulerRegistry.doesExist('interval', INTERVAL_NAME)) {
      this.schedulerRegistry.deleteInterval(INTERVAL_NAME);
    }
  }

  private resolveIntervalMinutes(): number {
    const configured = Number(
      this.configService.get('JOB_SCAN_INTERVAL_MINUTES'),
    );

    return Number.isFinite(configured) && configured > 0
      ? configured
      : DEFAULT_INTERVAL_MINUTES;
  }

  private resolveRetentionDays(): number {
    const configured = Number(
      this.configService.get('JOB_POSTING_RETENTION_DAYS'),
    );

    return Number.isFinite(configured) && configured > 0
      ? configured
      : DEFAULT_RETENTION_DAYS;
  }

  private async runScanCycle() {
    if (this.isRunning) {
      this.logger.warn('Previous job scan is still running, skipping this cycle');
      return;
    }

    this.isRunning = true;

    try {
      const retentionDays = this.resolveRetentionDays();
      const purged =
        await this.jobPostingsService.purgeStalePostings(retentionDays);

      if (purged) {
        this.logger.log(
          `Purged ${purged} job posting(s) older than ${retentionDays} day(s)`,
        );
      }

      await this.searchAllTechnologies();
    } finally {
      this.isRunning = false;
    }
  }

  private async searchAllTechnologies() {
    const technologies = await this.technologyService.findAll();

    for (const technology of technologies) {
      try {
        const results = await this.jobSearchProvider.search(technology.name);

        const saved = await this.jobPostingsService.saveNewPostings(
          technology.id,
          this.jobSearchProvider.source,
          results,
        );

        if (saved) {
          this.logger.log(
            `${technology.name}: ${saved} new job posting(s) saved`,
          );
        }
      } catch (error) {
        if (error instanceof JoobleNotConfiguredError) {
          this.logger.warn(
            'Job search provider is not configured — skipping this cycle',
          );
          return;
        }

        this.logger.error(
          `Search failed for technology "${technology.name}": ${(error as Error).message}`,
        );
      }

      await this.delay(DELAY_BETWEEN_SEARCHES_MS);
    }
  }

  private delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}
