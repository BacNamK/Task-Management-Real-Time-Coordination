import { IsNotEmpty, IsString } from 'class-validator';

export class CreateProjectMemberDto {
  @IsString()
  @IsNotEmpty()
  readonly projectUuid!: string;

  @IsString()
  @IsNotEmpty()
  readonly userId!: string;
}
