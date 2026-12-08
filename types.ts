export interface CosmicImage {
  url: string;
  imgix_url: string;
}

export interface CosmicObject {
  id: string;
  slug: string;
  title: string;
  content?: string;
  metadata: Record<string, unknown>;
  type?: string;
  published_at?: string | null;
  created_at?: string | null;
  modified_at?: string | null;
}

export type DietaryOption =
  | 'Gluten-Free'
  | 'Dairy-Free'
  | 'Keto-Friendly'
  | 'Vegetarian';

export interface MenuCategory extends CosmicObject {
  type?: 'menu-categories';
  metadata: {
    description?: string;
    display_order?: number | string;
  };
}

export interface MenuItem extends CosmicObject {
  type?: 'menu-items';
  metadata: {
    description?: string;
    price?: number | string;
    image?: CosmicImage | null;
    category?: MenuCategory | string | null;
    dietary_info?: string[] | Array<{ key?: string; value?: string }> | string | null;
    signature_cut?: boolean | string | null;
  };
}

export interface Location extends CosmicObject {
  type?: 'locations';
  metadata: {
    address?: string;
    phone?: string;
    hours?: string;
    reservation_info?: string;
    reservation_url?: string;
    image?: CosmicImage | null;
  };
}

export interface Review extends CosmicObject {
  type?: 'reviews';
  metadata: {
    guest_name?: string;
    rating?: number | string | { key?: string; value?: string };
    quote?: string;
    location?: Location | string | null;
  };
}

export interface GroupedMenuCategory {
  id: string;
  slug: string;
  title: string;
  description: string;
  displayOrder: number;
  items: MenuItem[];
}