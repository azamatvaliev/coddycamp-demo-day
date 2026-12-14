import { Transform } from 'class-transformer';
import { IsEmail, IsIn, IsOptional, IsString, Length, Matches, MaxLength } from 'class-validator';

const trim = () => Transform(({ value }) => (typeof value === 'string' ? value.trim() : value));
export const PUBLIC_ROLES = ['SHIPPER', 'CARRIER', 'DISPATCHER'] as const;
export type PublicRole = (typeof PUBLIC_ROLES)[number];

export class RegisterDto {
  @trim() @IsString() @Length(2, 60, { message: 'Ism 2–60 belgidan iborat bo\'lishi kerak' })
  name!: string;

  @trim() @Transform(({ value }) => (typeof value === 'string' ? value.toLowerCase() : value))
  @IsEmail({}, { message: 'Email noto\'g\'ri' })
  email!: string;

  @IsString() @Length(8, 100, { message: 'Parol kamida 8 belgi bo\'lishi kerak' })
  @Matches(/(?=.*\d)(?=.*[A-Za-zА-Яа-я])/, { message: 'Parolda harf va raqam bo\'lishi kerak' })
  password!: string;

  @IsIn(PUBLIC_ROLES, { message: 'Rol noto\'g\'ri' })
  role!: PublicRole;

  @IsOptional() @trim() @IsString() @MaxLength(80)
  company?: string;

  @IsOptional() @trim() @IsString() @MaxLength(20)
  referralCode?: string;
}

export class LoginDto {
  @trim() @Transform(({ value }) => (typeof value === 'string' ? value.toLowerCase() : value))
  @IsEmail({}, { message: 'Email noto\'g\'ri' })
  email!: string;

  @IsString() @Length(1, 100, { message: 'Parolni kiriting' })
  password!: string;
}

export class PhoneStartDto {
  @trim() @IsString() @Length(9, 20, { message: 'Telefon raqami noto\'g\'ri' })
  phone!: string;
}

export class PhoneVerifyDto extends PhoneStartDto {
  @trim() @Matches(/^\d{6}$/, { message: 'Kod 6 ta raqamdan iborat' })
  code!: string;

  @IsOptional() @trim() @IsString() @Length(2, 60, { message: 'Ism 2–60 belgidan iborat bo\'lishi kerak' })
  name?: string;

  @IsOptional() @IsIn(PUBLIC_ROLES, { message: 'Rol noto\'g\'ri' })
  role?: PublicRole;

  @IsOptional() @trim() @IsString() @MaxLength(80)
  company?: string;

  @IsOptional() @trim() @IsString() @MaxLength(20)
  referralCode?: string;
}

const PASSWORD_RULE = /(?=.*\d)(?=.*[A-Za-zА-Яа-я])/;

export class ForgotPasswordDto {
  @trim() @Transform(({ value }) => (typeof value === 'string' ? value.toLowerCase() : value))
  @IsEmail({}, { message: 'Email noto\'g\'ri' })
  email!: string;
}

export class ResetPasswordDto extends ForgotPasswordDto {
  @trim() @Matches(/^\d{6}$/, { message: 'Kod 6 ta raqamdan iborat' })
  code!: string;

  @IsString() @Length(8, 100, { message: 'Parol kamida 8 belgi bo\'lishi kerak' })
  @Matches(PASSWORD_RULE, { message: 'Parolda harf va raqam bo\'lishi kerak' })
  password!: string;
}

export class ChangePasswordDto {
  @IsOptional() @IsString() @MaxLength(100)
  current?: string;

  @IsString() @Length(8, 100, { message: 'Parol kamida 8 belgi bo\'lishi kerak' })
  @Matches(PASSWORD_RULE, { message: 'Parolda harf va raqam bo\'lishi kerak' })
  password!: string;
}

export class LinkPhoneVerifyDto extends PhoneStartDto {
  @trim() @Matches(/^\d{6}$/, { message: 'Kod 6 ta raqamdan iborat' })
  code!: string;
}

export class DeleteAccountDto {
  @IsOptional() @IsString() @MaxLength(100)
  password?: string;

  @IsIn(['DELETE'], { message: 'Tasdiqlash so\'zi noto\'g\'ri' })
  confirm!: 'DELETE';
}
