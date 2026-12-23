# PreciousCrafts

Mobile-first online shop for a handmade craft brand, built for a real small business. Customers browse products, pick colours and add-ons, and send their order through WhatsApp. The owner manages everything from a private admin panel and gets an email alert for every new order.

**Live site:** https://preciouscrafts.lan-dev.workers.dev

## Features

**For customers**
- Product catalogue with collections (Chinese New Year, Anime, Glass Painting, Bouquet)
- Colour combinations and add-ons, with a live price total
- Cart that is saved in the browser, with no account or sign-in needed
- Shipping rates for West and East Malaysia
- Order via WhatsApp with a pre-filled message (order reference, items, total and delivery details)

**For the owner**
- Private admin panel with Google sign-in (owner accounts only)
- Add, edit, hide and delete listings, and manage collections
- Order list with status tracking: New, Paid, Making, Shipped
- Editable WhatsApp number, Instagram link, tagline and shipping rates
- Email alert for every new order (EmailJS)

**Accessibility (many customers are older)**
- Large text with an A- / A+ text size toggle
- High-contrast colours and big tap targets
- Skip-to-content link, visible focus outlines and labelled form fields

## Tech stack

React, TypeScript, Vite, Tailwind CSS, Firebase (Authentication and Firestore), EmailJS, deployed on Cloudflare.

## Security

Firestore rules limit admin actions to verified owner accounts, keep customer orders (names, phones, addresses) private, and validate every product and order field, including types, lengths and allowed values.

## My role

I planned the features from the brand brief, prepared the design prompt and built the first version with AI tools. I then set up the repository, Firebase login and database rules, email alerts, hosting and domain settings, and customised the site for the client.

## Notes

- Online payment is not enabled yet. Orders are confirmed over WhatsApp, and a payment gateway (Billplz, ToyyibPay or Stripe) can be added later.

## Run locally

```bash
npm install
npm run dev
```
