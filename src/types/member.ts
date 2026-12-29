export type ListingType = 'SERVICE' | 'PRODUCT';
export type ListingStatus = 'ACTIVE' | 'PAUSED' | 'SOLD';
export type BookingStatus = 'PENDING' | 'ACCEPTED' | 'REJECTED';

export interface MemberProfile {
  id?: string;
  fullName: string;
  email: string;
  phoneNumber: string;
  district: string;
}

export interface Listing {
  id: string;
  title: string;
  type: ListingType;
  category: string;
  price: number;
  district: string;
  description?: string;
  status?: ListingStatus;
  imageUrl?: string;
}

export interface BookingRequest {
  id: string;
  listingTitle: string;
  customerName: string;
  requestedDate: string;
  status: BookingStatus;
}

export interface Conversation {
  id: string;
  participantName: string;
  listingTitle?: string;
  lastMessage?: string;
}

export interface Message {
  id: string;
  senderName: string;
  content: string;
  createdAt: string;
  isMine: boolean;
}