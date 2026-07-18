import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { TechnologyEntity } from '@src/technologies/entities/technology.entity';

const POSTGRES_UNIQUE_VIOLATION = '23505';

@Injectable()
export class TechnologyService {
  constructor(
    @InjectRepository(TechnologyEntity)
    private readonly technologyRepository: Repository<TechnologyEntity>,
  ) {}

  async findAll(): Promise<TechnologyEntity[]> {
    return this.technologyRepository.find();
  }

  async resolveTechnologies(names: string[] = []): Promise<TechnologyEntity[]> {
    const normalizedNames = [
      ...new Set(
        names.map((name) => name.trim().toLowerCase()).filter(Boolean),
      ),
    ];

    if (!normalizedNames.length) {
      return [];
    }

    const existingTechnologies = await this.technologyRepository.find({
      where: { name: In(normalizedNames) },
    });

    const existingNames = new Set(
      existingTechnologies.map((technology) => technology.name),
    );
    const missingNames = normalizedNames.filter(
      (name) => !existingNames.has(name),
    );

    if (!missingNames.length) {
      return existingTechnologies;
    }

    const createdTechnologies = await Promise.all(
      missingNames.map((name) => this.createIfNotExists(name)),
    );

    return [...existingTechnologies, ...createdTechnologies];
  }

  private async createIfNotExists(name: string): Promise<TechnologyEntity> {
    try {
      return await this.technologyRepository.save(
        this.technologyRepository.create({ name }),
      );
    } catch (error) {
      if (error?.code === POSTGRES_UNIQUE_VIOLATION) {
        const existing = await this.technologyRepository.findOne({
          where: { name },
        });

        if (existing) {
          return existing;
        }
      }

      throw error;
    }
  }
}
