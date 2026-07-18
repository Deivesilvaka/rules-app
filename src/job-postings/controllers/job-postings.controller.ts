import { Controller, Get, HttpStatus, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { STATUS_CODES } from 'http';
import { SearchJobPostingsDto } from '@src/job-postings/dtos/search-job-postings.dto';
import { JobPostingsService } from '@src/job-postings/services/job-postings.service';

@ApiTags('Job Postings')
@ApiBearerAuth()
@Controller('job-postings')
export class JobPostingsController {
  constructor(private readonly jobPostingsService: JobPostingsService) {}

  @Get('')
  @ApiOperation({
    summary:
      'Search saved job postings by title or technology (fuzzy match). Omit "q" to list the most recent postings.',
  })
  @ApiOkResponse({ description: STATUS_CODES[HttpStatus.OK] })
  async search(@Query() searchDto: SearchJobPostingsDto) {
    const page = searchDto.page ?? 1;
    const limit = searchDto.limit ?? 20;

    return this.jobPostingsService.search(searchDto.q, page, limit);
  }
}
