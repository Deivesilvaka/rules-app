import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, LessThan, Repository } from 'typeorm';
import { JobPostingEntity } from '@src/job-postings/entities/job-posting.entity';
import { JobSearchResultItem } from '@src/job-postings/interfaces/job-search-provider.interface';

const POSTGRES_UNIQUE_VIOLATION = '23505';

export interface JobPostingSearchResult {
  id: string;
  title: string;
  company: string | null;
  location: string | null;
  url: string;
  source: string;
  technology: string;
  createdAt: Date;
}

export interface PaginatedJobPostings {
  items: JobPostingSearchResult[];
  total: number;
  page: number;
  limit: number;
}

@Injectable()
export class JobPostingsService {
  constructor(
    @InjectRepository(JobPostingEntity)
    private readonly jobPostingRepository: Repository<JobPostingEntity>,
  ) {}

  async purgeStalePostings(retentionDays: number): Promise<number> {
    const cutoff = new Date(Date.now() - retentionDays * 24 * 60 * 60 * 1000);

    const result = await this.jobPostingRepository.delete({
      createdAt: LessThan(cutoff),
    });

    return result.affected ?? 0;
  }

  async saveNewPostings(
    technologyId: string,
    source: string,
    items: JobSearchResultItem[],
  ): Promise<number> {
    if (!items.length) {
      return 0;
    }

    const urls = [...new Set(items.map((item) => item.url))];

    const existing = await this.jobPostingRepository.find({
      where: { technologyId, url: In(urls) },
      select: { url: true },
    });
    const existingUrls = new Set(existing.map((entry) => entry.url));

    const toInsert = items.filter((item) => !existingUrls.has(item.url));

    let savedCount = 0;
    for (const item of toInsert) {
      const wasSaved = await this.createIfNotExists(technologyId, source, item);
      if (wasSaved) {
        savedCount++;
      }
    }

    return savedCount;
  }

  async search(
    query: string | undefined,
    page: number,
    limit: number,
  ): Promise<PaginatedJobPostings> {
    const trimmedQuery = query?.trim();
    const offset = (page - 1) * limit;

    const buildFilteredQuery = () => {
      const qb = this.jobPostingRepository
        .createQueryBuilder('jp')
        .innerJoin('jp.technology', 't');

      if (trimmedQuery) {
        qb.where(
          '(:q <% jp.title OR :q <% t.name OR jp.title ILIKE :like OR t.name ILIKE :like)',
          { q: trimmedQuery, like: `%${this.escapeLike(trimmedQuery)}%` },
        );
      }

      return qb;
    };

    const total = await buildFilteredQuery().getCount();

    const listQuery = buildFilteredQuery()
      .select('jp.id', 'id')
      .addSelect('jp.title', 'title')
      .addSelect('jp.company', 'company')
      .addSelect('jp.location', 'location')
      .addSelect('jp.url', 'url')
      .addSelect('jp.source', 'source')
      .addSelect('jp.createdAt', 'createdAt')
      .addSelect('t.name', 'technology')
      .offset(offset)
      .limit(limit);

    if (trimmedQuery) {
      listQuery
        .addSelect(
          'GREATEST(word_similarity(:q, jp.title), word_similarity(:q, t.name) * 0.5)',
          'relevance',
        )
        .orderBy('relevance', 'DESC')
        .addOrderBy('jp.createdAt', 'DESC');
    } else {
      listQuery.orderBy('jp.createdAt', 'DESC');
    }

    const items = await listQuery.getRawMany<JobPostingSearchResult>();

    return { items, total, page, limit };
  }

  private escapeLike(value: string): string {
    return value.replace(/[\\%_]/g, (match) => `\\${match}`);
  }

  private async createIfNotExists(
    technologyId: string,
    source: string,
    item: JobSearchResultItem,
  ): Promise<boolean> {
    try {
      await this.jobPostingRepository.save(
        this.jobPostingRepository.create({
          technologyId,
          source,
          externalId: item.externalId,
          title: item.title,
          company: item.company,
          location: item.location,
          url: item.url,
          externalUpdatedAt: item.updatedAt ?? null,
        }),
      );

      return true;
    } catch (error) {
      if ((error as { code?: string })?.code === POSTGRES_UNIQUE_VIOLATION) {
        return false;
      }

      throw error;
    }
  }
}
