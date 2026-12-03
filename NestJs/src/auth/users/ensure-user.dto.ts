import { IsEmail, IsOptional, IsString } from 'class-validator';

export class EnsureUserDto {
  @IsString()
  readonly name!: string;

  @IsEmail()
  readonly email!: string;

  @IsOptional()
  @IsString()
  readonly picture?: string | null;
}

export class RecordLoginDto {
  @IsEmail()
  readonly email!: string;

  @IsString()
  readonly provider!: string;

  @IsString()
  readonly providerAccountId!: string;
}
