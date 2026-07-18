import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  IJobSearchProvider,
  JobSearchResultItem,
} from '@src/job-postings/interfaces/job-search-provider.interface';

const REQUEST_TIMEOUT_MS = 10_000;
const ALLOWED_RADIUS_VALUES = ['0', '4', '8', '16', '26', '40', '80'];
const DEFAULT_API_HOST = 'br.jooble.org';

export class JoobleNotConfiguredError extends Error {
  constructor() {
    super('JOOBLE_API_KEY is not configured');
    this.name = 'JoobleNotConfiguredError';
  }
}

interface JoobleApiJob {
  id?: string | number;
  title?: string;
  company?: string;
  location?: string;
  link?: string;
  updated?: string;
}

interface JoobleApiResponse {
  totalCount?: number;
  jobs?: JoobleApiJob[];
}

@Injectable()
export class JoobleJobSearchProvider implements IJobSearchProvider {
  readonly source = 'jooble';

  private readonly logger = new Logger(JoobleJobSearchProvider.name);

  constructor(private readonly configService: ConfigService) {}

  async search(keyword: string): Promise<JobSearchResultItem[]> {
    const apiKey = this.configService.get<string>('JOOBLE_API_KEY');

    if (!apiKey) {
      throw new JoobleNotConfiguredError();
    }

    const location = this.configService.get<string>(
      'JOOBLE_SEARCH_LOCATION',
      'Brasil',
    );
    const radius = this.resolveRadius();
    const host = this.configService.get<string>(
      'JOOBLE_API_HOST',
      DEFAULT_API_HOST,
    );

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

    try {
      const response = await fetch(`https://${host}/api/${apiKey}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ keywords: keyword, location, radius }),
        signal: controller.signal,
      });

      if (!response.ok) {
        this.logger.warn(
          `Jooble search for "${keyword}" failed with status ${response.status}`,
        );
        return [];
      }

      const data = (await response.json()) as JoobleApiResponse;

      return this.parseJobs(data);
    } catch (error) {
      this.logger.warn(
        `Jooble search for "${keyword}" failed: ${(error as Error).message}`,
      );
      return [];
    } finally {
      clearTimeout(timeout);
    }
  }

  private resolveRadius(): string {
    const configured = this.configService.get<string>('JOOBLE_SEARCH_RADIUS');
    return configured && ALLOWED_RADIUS_VALUES.includes(configured)
      ? configured
      : '80';
  }

  private parseJobs(data: JoobleApiResponse): JobSearchResultItem[] {
    if (!Array.isArray(data.jobs)) {
      return [];
    }

    return data.jobs
      .filter((job) => typeof job.title === 'string' && typeof job.link === 'string')
      .map((job) => ({
        externalId: job.id !== undefined ? String(job.id) : undefined,
        title: job.title as string,
        company: job.company,
        location: job.location,
        url: job.link as string,
        updatedAt: job.updated ? new Date(job.updated) : undefined,
      }));
  }
}
