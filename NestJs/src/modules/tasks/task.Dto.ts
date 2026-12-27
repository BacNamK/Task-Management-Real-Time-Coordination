import { Type } from 'class-transformer';
import {
  IsArray,
  IsDateString,
  IsInt,
  IsNumber,
  IsNotEmpty,
  IsNumberString,
  Min,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';

export class TaskAssigneeDto {
  @IsNumberString()
  readonly userId!: string;
}

export class TaskDto {
  @IsString()
  @IsNotEmpty()
  readonly title!: string;

  @IsInt()
  readonly position: number;

  @IsOptional()
  @IsString()
  readonly description?: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  readonly estimate?: number | null;

  @IsOptional()
  @IsString()
  readonly estimateUnit?: string | null;

  @IsOptional()
  @IsString()
  readonly acceptanceCriteria?: string | null;

  @IsOptional()
  @IsNumberString()
  readonly cycleId?: string | null;

  @IsNumberString()
  readonly boardId!: string;

  @IsOptional()
  @IsDateString()
  readonly dueDate?: string | null;

  @IsString()
  readonly link: string | null;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => TaskAssigneeDto)
  readonly assigneeds!: TaskAssigneeDto[];
}
