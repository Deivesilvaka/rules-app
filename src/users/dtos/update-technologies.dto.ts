import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { ArrayMaxSize, IsArray } from 'class-validator';
import { IsTechnologyName } from '@shared/decorators/is-technology-name.decorator';
import { normalizeTechnologyNames } from '@src/technologies/utils/normalize-technology-names.util';

export class UpdateTechnologiesDto {
  @ApiProperty({
    type: [String],
    description:
      'Lista completa de tecnologias do usuário. Substitui a lista atual — envie um array vazio para remover todas.',
    example: ['nodejs', 'typescript'],
  })
  @IsArray()
  @ArrayMaxSize(20)
  @IsTechnologyName({ each: true })
  @Transform(({ value }) => normalizeTechnologyNames(value))
  technologies: string[];
}
