import { Transform } from 'class-transformer';
import { IsString, Length } from 'class-validator';

export class StartConversationDto {
  @IsString() @Length(5, 40)
  listingId!: string;
}

export class SendMessageDto {
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString() @Length(1, 2000, { message: 'Xabar 1–2000 belgidan iborat bo\'lishi kerak' })
  body!: string;
}
