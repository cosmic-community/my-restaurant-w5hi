# My Restaurant
![App Preview](https://imgix.cosmicjs.com/3ccb70f0-f2c9-11f1-8369-51df3dce4d4f-autopilot-photo-1517248135467-4c7edcad34c4-1796708154741.jpeg?w=1200&h=630&fit=crop&auto=format,compress)

An elegant, modern steakhouse website built with **Next.js 16**, **React 19**, **Tailwind CSS**, and **[Cosmic](https://www.cosmicjs.com)**. Manage your menu categories, prime cuts, dietary badges, restaurant locations, reservation links, and guest reviews effortlessly from your Cosmic dashboard.

## ✨ Features

- **Atmospheric Steakhouse Homepage**: Dramatic hero presentation, Signature Cut spotlights, location preview, and guest review highlights with clear reservation CTAs.
- **Dynamic Categorized Menu (`/menu`)**:
  - Automatically groups `menu-items` under `menu-categories` ordered by `display_order`.
  - Interactive client-side filtering by category, **Signature Cuts**, and dietary preferences (**Gluten-Free**, **Dairy-Free**, **Keto-Friendly**, **Vegetarian**).
  - High-resolution dish imagery optimized via imgix parameters.
- **Locations & Reservations (`/locations`)**:
  - Full directory of restaurant locations with photography, address, phone number, operating hours, reservation policies, and direct reservation links.
- **Guest Reviews (`/reviews`)**:
  - Aggregate rating statistics alongside individual guest reviews featuring star ratings, quotes, and dining room attribution.
- **Draft Preview Support**: Uses `getCosmic()` for server-side reads so unpublished changes preview seamlessly inside Cosmic.
- **Responsive & Accessible**: Crafted mobile-first with keyboard-friendly navigation, semantic HTML, and crisp dark-mode contrast.

## Clone this Project

Want to create your own version of this project with all the content and structure? Clone this Cosmic bucket and code repository to get started instantly:

[![Clone this Project](https://img.shields.io/badge/Clone%20this%20Project-29abe2?style=for-the-badge&logo=cosmic&logoColor=white)](https://app.cosmicjs.com/projects/new?clone_bucket=6b1796feeed1f00f1240c588&clone_repository=6b1798e0eed1f00f1240c62e)

## Prompts

This application was built using the following prompts to generate the content structure and code:

### Content Model Prompt

> "Create content models for a restaurant website with menu items (including images, pricing, and dietary info), menu categories, locations, and customer reviews.
>
> User instructions: A steak restaurant site with menu items grouped by category, hours, locations, and reservation info"

### Code Generation Prompt

> "Build a Next.js application for a company website called "My Restaurant". The content is managed in Cosmic CMS with the following object types: menu-categories, menu-items, locations, reviews. Create a beautiful, modern, responsive design with a homepage and pages for each content type.
>
> User instructions: A modern steakhouse restaurant website powered by the existing Cosmic content. Pages: a home page with hero, featured signature cuts and guest review highlights; a menu page that groups menu items by menu category (ordered by display order) showing price, description, image and dietary badges (Gluten-Free, Dairy-Free, Keto-Friendly, Vegetarian) plus a signature cut badge; a locations page listing each location with address, phone, hours, image, reservation info and a reservation link; and a reviews section showing guest name, star rating, quote and location. Elegant, upscale, responsive design with clear reservation calls to action."

The app has been tailored to work with your existing Cosmic content structure and includes all the features requested above.

## 🛠️ Technologies Used

- **[Next.js 16](https://nextjs.org/)** – App Router, React Server Components, and streaming loading states
- **[React 19](https://react.dev/)** – Server and Client Component architecture
- **[Cosmic](https://www.cosmicjs.com)** (`@cosmicjs/sdk@^2.2.0`) – Headless CMS for menu items, categories, locations, and reviews ([Cosmic Docs](https://www.cosmicjs.com/docs))
- **[Tailwind CSS](https://tailwindcss.com/)** – Custom steakhouse color palette and editorial typography
- **[TypeScript](https://www.typescriptlang.org/)** – Strict end-to-end type safety
- **[Lucide React](https://lucide.dev/)** – Clean culinary and UI iconography

## 🚀 Getting Started

### Prerequisites

- [Bun](https://bun.sh/) (recommended) or Node.js 20+
- A [Cosmic](https://www.cosmicjs.com) bucket containing `menu-categories`, `menu-items`, `locations`, and `reviews` object types

### Installation

1. **Clone the repository**
   ```bash
   git clone <your-repo-url>
   cd my-restaurant
   ```

2. **Install dependencies**
   ```bash
   bun install
   ```

3. **Configure environment variables**
   Set the following environment variables in your local `.env.local` file (never commit `.env` files):
   ```env
   COSMIC_BUCKET_SLUG=your-bucket-slug
   COSMIC_READ_KEY=your-bucket-read-key
   COSMIC_WRITE_KEY=your-bucket-write-key
   ```

4. **Start the development server**
   ```bash
   bun run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.

## 📦 Cosmic SDK Examples

All reads execute strictly on the server and route through `getCosmic()` to support live draft previews in Cosmic:

```typescript
import { getCosmic } from '@/lib/cosmic-preview'
import type { MenuItem } from '@/types'

export async function getMenuItems(): Promise<MenuItem[]> {
  const { cosmic, previewToken } = await getCosmic()
  const query = cosmic.objects
    .find({ type: 'menu-items' })
    .props(['id', 'title', 'slug', 'metadata', 'created_at', 'modified_at'])
    .depth(1)

  const response = previewToken ? await query.status('any') : await query
  return response.objects as MenuItem[]
}
```

## 🥩 Cosmic CMS Integration

| Object Type | Slug | Key Metafields |
| --- | --- | --- |
| **Menu Categories** | `menu-categories` | `description`, `display_order` |
| **Menu Items** | `menu-items` | `description`, `price`, `image`, `category`, `dietary_info`, `signature_cut` |
| **Locations** | `locations` | `address`, `phone`, `hours`, `reservation_info`, `reservation_url`, `image` |
| **Reviews** | `reviews` | `guest_name`, `rating`, `quote`, `location` |

## 🌐 Deployment Options

### Deploy to Vercel (Recommended)
1. Push your repository to GitHub, GitLab, or Bitbucket.
2. Import the project into [Vercel](https://vercel.com).
3. Add `COSMIC_BUCKET_SLUG`, `COSMIC_READ_KEY`, and `COSMIC_WRITE_KEY` in the Vercel Environment Variables settings.
4. Click **Deploy**. The `prebuild` script automatically runs `tsc --noEmit` to guarantee type safety before building.

### Deploy to Netlify
1. Connect your repository in [Netlify](https://www.netlify.com).
2. Set the build command to `bun run build` and publish directory to `.next`.
3. Configure `COSMIC_BUCKET_SLUG`, `COSMIC_READ_KEY`, and `COSMIC_WRITE_KEY` under Site Configuration → Environment Variables.
<!-- README_END -->