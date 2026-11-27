export interface Membership {
  id: string;
  name: string;
  trainingType: string;
  durationDays: number;
  visitLimit: number;
  price: number;
  isActive: boolean;
}

export type MembershipInput = Omit<Membership, 'id'>;
