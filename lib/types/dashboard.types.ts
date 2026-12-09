export interface DashboardStats {
  users: {
    total: number;
    google: number;
    apple: number;
    activeToday: number;
  };
  categories: {
    total: number;
    subcategories: number;
    totalSearches: number;
  };
  prompts: {
    total: number;
    trending: number;
    totalLikes: number;
    totalSearches: number;
  };
  subscriptionPlans: {
    total: number;
    active: number;
  };
  userSubscriptions: {
    total: number;
    active: number;
    expired: number;
  };
  feedback: {
    total: number;
    averageRating: number;
    fiveStars: number;
    oneStar: number;
  };
  countries: {
    total: number;
    withCategories: number;
  };
  appSettings: {
    minimumVersion: string;
    liveVersion: string;
    languagesCount: number;
  };
}

export interface RecentItem {
  id: string;
  name: string;
  email?: string;
  imageUrl?: string;
  createdAt: Date;
  additionalInfo?: string;
  rating?: number;
}
