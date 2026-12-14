import { Transform, Type } from 'class-transformer';
import {
  ArrayMaxSize, IsArray, IsBoolean, IsObject, IsDateString, IsEnum, IsIn, IsInt, IsNumber, IsOptional, IsString, Length, Max, MaxLength, Min, ValidateIf,
} from 'class-validator';
import { BodyType, CargoCategory, Currency, ListingType, LoadMode, Messenger, Payment, PriceUnit, VehicleKind } from '@prisma/client';

const trim = () => Transform(({ value }) => (typeof value === 'string' ? value.trim() : value));
/** Maydon yuborilmasa — o'zgarmaydi; null yuborilsa — xato (IsOptional null ni ham o'tkazib yuborardi) */
const IfSent = () => ValidateIf((_, v) => v !== undefined);
const emptyToUndef = () => Transform(({ value }) => (value === '' || value === null ? undefined : value));

export class CreateListingDto {
  @IsEnum(ListingType, { message: 'E\'lon turi noto\'g\'ri' })
  type!: ListingType;

  @IsString() @Length(2, 80, { message: 'Jo\'nash joyini tanlang' })
  fromId!: string;

  // Yuk e'lonida manzil majburiy; transportda "istalgan joy" bo'lishi mumkin
  @ValidateIf((o: CreateListingDto) => o.type === 'CARGO' || o.toId != null)
  @IsString({ message: 'Borish joyini tanlang' }) @Length(2, 80, { message: 'Borish joyini tanlang' })
  toId?: string | null;

  @IsOptional() @emptyToUndef() @IsString() @Length(2, 80) from2Id?: string | null;
  @IsOptional() @emptyToUndef() @IsString() @Length(2, 80) to2Id?: string | null;

  @IsDateString({}, { message: 'Sana noto\'g\'ri' })
  dateFrom!: string;

  @IsOptional() @emptyToUndef() @IsDateString({}, { message: 'Sana noto\'g\'ri' })
  dateTo?: string;

  @ValidateIf((o: CreateListingDto) => o.type === 'CARGO')
  @trim() @IsString({ message: 'Yuk nomini kiriting (2–100 belgi)' }) @Length(2, 100, { message: 'Yuk nomini kiriting (2–100 belgi)' })
  cargoName?: string;

  @ValidateIf((o: CreateListingDto) => o.type === 'CARGO' || o.category != null)
  @IsEnum(CargoCategory, { message: 'Yuk turini tanlang' })
  category?: CargoCategory | null;

  @IsEnum(BodyType, { message: 'Kuzov turini tanlang' })
  bodyType!: BodyType;

  @IsOptional() @emptyToUndef() @IsEnum(VehicleKind, { message: 'Transport turi noto\'g\'ri' }) vehicleKind?: VehicleKind | null;
  @IsOptional() @Type(() => Number) @IsInt({ message: 'Mashinalar soni noto\'g\'ri' }) @Min(1) @Max(50, { message: 'Mashinalar soni 1–50' }) trucks?: number;
  @IsOptional() @IsEnum(LoadMode) loadMode?: LoadMode;
  @IsOptional() @emptyToUndef() @Type(() => Number) @IsNumber() @Min(0.1) @Max(30, { message: 'O\'lcham 0.1–30 m' }) lengthM?: number | null;
  @IsOptional() @emptyToUndef() @Type(() => Number) @IsNumber() @Min(0.1) @Max(10, { message: 'O\'lcham 0.1–10 m' }) widthM?: number | null;
  @IsOptional() @emptyToUndef() @Type(() => Number) @IsNumber() @Min(0.1) @Max(10, { message: 'O\'lcham 0.1–10 m' }) heightM?: number | null;
  @IsOptional() @IsBoolean() hasGps?: boolean;

  @Type(() => Number) @IsNumber({}, { message: 'Og\'irlik noto\'g\'ri' }) @Min(0.1, { message: 'Og\'irlik 0.1–100 t' }) @Max(100, { message: 'Og\'irlik 0.1–100 t' })
  weightT!: number;

  @IsOptional() @emptyToUndef() @Type(() => Number) @IsNumber({}, { message: 'Hajm noto\'g\'ri' }) @Min(0) @Max(200, { message: 'Hajm 0–200 m³' })
  volumeM3?: number;

  @IsOptional() @emptyToUndef() @Type(() => Number) @IsNumber({}, { message: 'Narx noto\'g\'ri' }) @Min(0) @Max(1e12)
  price?: number;

  @IsEnum(Currency, { message: 'Valyuta noto\'g\'ri' })
  currency!: Currency;

  @IsEnum(Payment, { message: 'To\'lov turi noto\'g\'ri' })
  payment!: Payment;

  @IsOptional() @IsEnum(PriceUnit) priceUnit?: PriceUnit;

  @IsOptional() @trim() @IsString() @MaxLength(60)
  contactName?: string;

  @trim() @IsString() @Length(9, 20, { message: 'Telefon raqami noto\'g\'ri' })
  contactPhone!: string;

  @IsOptional() @IsBoolean() humanitarian?: boolean;
  @IsOptional() @IsArray() @ArrayMaxSize(80) @IsString({ each: true }) @MaxLength(20, { each: true }) options?: string[];
  @IsOptional() @IsObject() optionValues?: Record<string, string>;

  @IsOptional() @IsArray() @ArrayMaxSize(3) @IsEnum(Messenger, { each: true }) messengers?: Messenger[];

  @IsOptional() @trim() @IsString() @MaxLength(500, { message: 'Izoh 500 belgidan oshmasin' })
  note?: string;
}

export class UpdateListingDto {
  @IfSent() @IsString() @Length(2, 80) fromId?: string;
  @IsOptional() @IsString() @Length(2, 80) toId?: string | null;
  @IfSent() @IsDateString() dateFrom?: string;
  @IsOptional() @emptyToUndef() @IsDateString() dateTo?: string | null;
  @IfSent() @trim() @IsString() @Length(2, 100) cargoName?: string;
  @IsOptional() @IsString() @Length(2, 80) from2Id?: string | null;
  @IsOptional() @IsString() @Length(2, 80) to2Id?: string | null;
  @IsOptional() @IsEnum(CargoCategory) category?: CargoCategory | null;
  @IfSent() @IsEnum(BodyType) bodyType?: BodyType;
  @IsOptional() @IsEnum(VehicleKind) vehicleKind?: VehicleKind | null;
  @IfSent() @Type(() => Number) @IsInt() @Min(1) @Max(50) trucks?: number;
  @IfSent() @IsEnum(LoadMode) loadMode?: LoadMode;
  @IsOptional() @Type(() => Number) @IsNumber() @Min(0.1) @Max(30) lengthM?: number | null;
  @IsOptional() @Type(() => Number) @IsNumber() @Min(0.1) @Max(10) widthM?: number | null;
  @IsOptional() @Type(() => Number) @IsNumber() @Min(0.1) @Max(10) heightM?: number | null;
  @IfSent() @IsBoolean() hasGps?: boolean;
  @IfSent() @IsEnum(PriceUnit) priceUnit?: PriceUnit;
  @IfSent() @IsArray() @ArrayMaxSize(3) @IsEnum(Messenger, { each: true }) messengers?: Messenger[];
  @IfSent() @Type(() => Number) @IsNumber() @Min(0.1) @Max(100) weightT?: number;
  @IsOptional() @Type(() => Number) @IsNumber() @Min(0) @Max(200) volumeM3?: number | null;
  @IsOptional() @Type(() => Number) @IsNumber() @Min(0) @Max(1e12) price?: number | null;
  @IfSent() @IsEnum(Currency) currency?: Currency;
  @IfSent() @IsEnum(Payment) payment?: Payment;
  @IsOptional() @trim() @IsString() @MaxLength(60) contactName?: string;
  @IfSent() @trim() @IsString() @Length(9, 20) contactPhone?: string;
  @IsOptional() @trim() @IsString() @MaxLength(500) note?: string;
  @IfSent() @IsBoolean() humanitarian?: boolean;
  @IfSent() @IsArray() @ArrayMaxSize(80) @IsString({ each: true }) @MaxLength(20, { each: true }) options?: string[];
  @IsOptional() @IsObject() optionValues?: Record<string, string>;
}

export class ListQueryDto {
  @IsOptional() @IsEnum(ListingType) type?: ListingType;
  @IsOptional() @IsString() @MaxLength(40) owner?: string;
  @IsOptional() @IsString() @MaxLength(80) from?: string;
  @IsOptional() @IsString() @MaxLength(80) to?: string;
  @IsOptional() @IsString() @Length(2, 2) fromCountry?: string;
  @IsOptional() @IsString() @Length(2, 2) toCountry?: string;
  @IsOptional() @IsDateString() date?: string;
  @IsOptional() @IsString() @MaxLength(200) body?: string; // vergul bilan: TENT,REFRIGERATOR
  @IsOptional() @IsString() @MaxLength(300) cat?: string; // vergul bilan: FRUIT_VEG,FURNITURE
  @IsOptional() @IsString() @MaxLength(40) vk?: string; // vergul bilan: TRUCK,SEMI
  @IsOptional() @IsIn(['FULL', 'PARTIAL']) mode?: 'FULL' | 'PARTIAL';
  @IsOptional() @IsIn(['1', 'true']) gps?: string;
  @IsOptional() @IsString() @MaxLength(300) opt?: string; // vergul bilan: ADR,TIR — hammasi bo'lishi shart
  @IsOptional() @IsIn(['1', 'true']) hum?: string;
  @IsOptional() @Type(() => Number) @IsNumber() @Min(0) wMin?: number;
  @IsOptional() @Type(() => Number) @IsNumber() @Max(100) wMax?: number;
  @IsOptional() @Type(() => Number) @IsNumber() @Min(0) vMin?: number;
  @IsOptional() @Type(() => Number) @IsNumber() @Min(0) pMin?: number;
  @IsOptional() @Type(() => Number) @IsNumber() @Min(0) pMax?: number;
  @IsOptional() @IsEnum(Currency) cur?: Currency;
  @IsOptional() @IsString() @MaxLength(60) pay?: string; // vergul bilan
  @IsOptional() @IsIn(['new', 'price_asc', 'price_desc', 'date']) sort?: 'new' | 'price_asc' | 'price_desc' | 'date';
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) @Max(500) page?: number;
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) @Max(50) limit?: number;
}

export class ComplaintDto {
  @trim() @IsString() @Length(3, 500, { message: 'Sababni yozing (3–500 belgi)' })
  reason!: string;
}
