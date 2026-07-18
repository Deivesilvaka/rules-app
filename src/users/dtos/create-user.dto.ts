import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsBooleanString,
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
} from 'class-validator';
import { IsAdult } from '@shared/decorators/is-adult.decorator';
import { encryptPassword } from '@src/shared/helpers/password.helper';
import { Match } from '@shared/decorators/match.decorator';
import { IsBrazilianPhoneNumber } from '@shared/decorators/is-brazilian-phone-number.decorator';
import { IsTechnologyName } from '@shared/decorators/is-technology-name.decorator';
import { normalizeTechnologyNames } from '@src/technologies/utils/normalize-technology-names.util';

export class CreateUserDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  name: string;

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  @IsEmail()
  email: string;

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => encryptPassword(value))
  password: string;

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => encryptPassword(value))
  @Match('password', { message: 'Password and confirmation do not match' })
  confirmPassword: string;

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  @IsAdult()
  birthdate: string;

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  @IsBrazilianPhoneNumber()
  phoneNumber: string;

  @ApiProperty()
  @IsBooleanString()
  @IsNotEmpty()
  isTermsAccepted: string;

  @ApiPropertyOptional({
    type: [String],
    description: 'Tecnologias que o usuário conhece (opcional)',
    example: ['nodejs', 'typescript'],
  })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(20)
  @IsTechnologyName({ each: true })
  @Transform(({ value }) => normalizeTechnologyNames(value))
  technologies?: string[];
}
