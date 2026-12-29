
# Bloom 

Bloom is a full-stack e-commerce platform for women's clothing.

## Features
- Product search, filters, cart and wishlist
- Customer and admin login
- Cash on Delivery and Razorpay checkout
- Orders, returns and product reviews
- Admin panel for products and orders

## Tech stack
Next.js, TypeScript, Tailwind CSS, Supabase, Razorpay, AWS Amplify

**Live demo:** https://bloom-ip3ow9.amplify.app/

## SEO features
On-page SEO: unique titles and descriptions, canonical URLs, Open Graph and
Twitter tags, descriptive image alt text, product schema (JSON-LD), an
auto-generated sitemap.xml built from the products in the database, and a
robots.txt. Public pages are indexable. Private pages (cart, checkout,
account, orders, wishlist, login, signup, admin) are noindex and disallowed.

For AWS Amplify, set the server-side `SITE_URL` environment variable to the
site's public origin (for example `https://your-domain.example`) for each
branch and redeploy. Sitemap and robots URLs are generated at request time
from this value; local development defaults to `http://localhost:3000`.

## SEO results
![Rich Results Test](docs/rich-results.png)
![PageSpeed Insights](docs/pagespeed.png)
![Search Console](docs/search-console.png)
![Sitemap](docs/sitemap.png)
![Robots](docs/robots.png)
![Product schema](docs/schema.png)
![WhatsApp preview](docs/whatsapp.png)