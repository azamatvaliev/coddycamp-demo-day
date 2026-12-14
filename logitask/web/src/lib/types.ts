// API javob turlari (backend bilan bir xil)
export type Role = 'SHIPPER' | 'CARRIER' | 'DISPATCHER' | 'ADMIN';
export type Lang = 'UZ' | 'UZC' | 'RU';
export type ListingType = 'CARGO' | 'TRANSPORT';
export type BodyType = 'TENT' | 'REFRIGERATOR' | 'ISOTHERM' | 'CONTAINER' | 'OPEN' | 'TANKER' | 'CAR_CARRIER'
  | 'COVERED_WAGON' | 'GONDOLA' | 'PLATFORM' | 'HOPPER' | 'OTHER';
export type Currency = 'UZS' | 'USD' | 'RUB' | 'KZT';
export type Payment = 'CASH' | 'TRANSFER' | 'CARD' | 'NEGOTIABLE';
export type CargoCategory = 'FOOD' | 'FRUIT_VEG' | 'GRAIN' | 'DRINKS' | 'FURNITURE' | 'DISHES' | 'APPLIANCES' | 'TEXTILE' | 'COTTON'
  | 'BUILDING' | 'METAL' | 'EQUIPMENT' | 'CHEMICALS' | 'CONSUMER' | 'AUTO' | 'MOVING' | 'OTHER';
export type VehicleKind = 'TRUCK' | 'SEMI' | 'HITCH' | 'WAGON';
export type LoadMode = 'FULL' | 'PARTIAL' | 'PARTIAL_OK';
export type PriceUnit = 'TOTAL' | 'PER_KM' | 'PER_TON';
export type Messenger = 'TELEGRAM' | 'WHATSAPP' | 'VIBER';

export type LName = { uz: string; uzc: string; ru: string };
export type Loc = { id: string; kind: 'REGION' | 'DISTRICT' | 'CITY' | 'COUNTRY'; country: string; name: LName; parent: { id: string; name: LName } | null; lat?: number | null; lng?: number | null };

export type PublicUser = { id: string; name: string; role: Role; company: string | null; avatarUrl: string | null; phoneVerified: boolean; createdAt: string };
export type RatingSummary = { avg: number | null; count: number };

export type Me = PublicUser & {
  lang: Lang; phone: string | null; email: string | null; hasPassword: boolean; telegramLinked: boolean;
  referralCode: string; boostDays: number; rating: RatingSummary;
  profile: { percent: number; phoneVerified: boolean; company: boolean; avatar: boolean; telegram: boolean; firstListing: boolean };
};

export type Listing = {
  id: string; type: ListingType; status: 'ACTIVE' | 'CLOSED' | 'REMOVED'; isExpired: boolean;
  from: Loc; to: Loc | null; from2: Loc | null; to2: Loc | null; dateFrom: string; dateTo: string | null; cargoName: string | null; bodyType: BodyType;
  category: CargoCategory | null; vehicleKind: VehicleKind | null; trucks: number; loadMode: LoadMode; hasGps: boolean; priceUnit: PriceUnit;
  size: { l: number | null; w: number | null; h: number | null } | null; messengers: Messenger[];
  humanitarian: boolean; options: string[]; optionValues: Record<string, string>;
  weightT: number; volumeM3: number | null; price: number | null; currency: Currency; payment: Payment; note: string | null;
  views: number; shares: number; conversations: number; isBoosted: boolean; boostedUntil: string | null;
  createdAt: string; expiresAt: string; isMine: boolean;
  owner: PublicUser & { rating: RatingSummary };
  contactName: string | null; contactPhone: string | null; contactHidden: boolean;
};
export type ListingDetail = Listing & { similar: Listing[] };
export type Page<T> = { items: T[]; total: number; page: number; pages: number };

export type Message = { id: string; conversationId: string; senderId: string; body: string; readAt: string | null; createdAt: string };
export type Conversation = {
  id: string; iAmOwner: boolean; unread: number; lastMessageAt: string; lastMessage: Message | null;
  listing: { id: string; type: ListingType; status: string; cargoName: string | null; from: Loc; to: Loc | null; price: number | null; currency: Currency; weightT: number };
  other: PublicUser & { online: boolean };
  rating?: { mine: number | null; canRate: boolean };
};

export type Stats = { cargo: number; transport: number; todayNew: number; users: number; online: number };
export type PopularRoute = { from: Loc; to: Loc; count: number };
export type Profile = PublicUser & {
  rating: RatingSummary & { dist: Record<string, number> }; activeListings: number; conversations: number;
  reviews: { id: string; stars: number; comment: string | null; createdAt: string; from: PublicUser }[];
};
