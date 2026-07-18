export interface JobSearchResultItem {
  externalId?: string;
  title: string;
  company?: string;
  location?: string;
  url: string;
  updatedAt?: Date;
}

export interface IJobSearchProvider {
  readonly source: string;

  search(keyword: string): Promise<JobSearchResultItem[]>;
}
