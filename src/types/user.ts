/** Location stored on a profile. IDs are stable; names are kept for direct reading. */
export type UserLocation = {
  countryCode: string;
  stateId: string;
  stateName: string;
  cityId: string;
  cityName: string;
  areaId: string | null;
  areaName: string | null;
};

export type UserWants = {
  categoryIds: string[];
  keywords: string[];
};

/** Always 0: nothing updates it yet. Work counts out from listings and ratings instead. */
export type UserStats = {
  itemsListed: number;
  swapsCompleted: number;
};

/** Public profile, mirrored from `users/{uid}`. See firebase/SCHEMA.md. */
export type UserProfile = {
  uid: string;
  displayName: string;
  photoUrl: string | null;
  bio: string | null;
  location: UserLocation | null;
  wants: UserWants;
  stats: UserStats;
  onboarding: { completed: boolean; completedAt: Date | null };
  createdAt: Date | null;
  updatedAt: Date | null;
};

/** The subset of the Firebase auth user the UI needs. */
export type SessionUser = {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoUrl: string | null;
  providers: string[];
};
