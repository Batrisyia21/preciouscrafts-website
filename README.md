# PreciousCrafts

Mobile-first online shop for a handmade craft brand, with ordering through WhatsApp and an owner-only admin panel.

**Live site:** [add your Netlify link]

## Features
- Product catalogue with collections, colour combinations and add-ons, with a live price total
- Two ordering options: website checkout (payment gateway ready) or a pre-filled WhatsApp message
- Admin panel: add, edit, hide and delete products, manage collections, track orders (New, Paid, Making, Shipped)
- Shipping rates for West and East Malaysia
- Accessibility for older customers: large text, a text-size toggle, high-contrast colours and big tap targets

## Tech stack
React, Vite, Tailwind CSS, Firebase (Authentication, Firestore, Storage), deployed on Netlify

## Security
Firestore rules limit admin actions to the verified owner, keep customer orders private, and validate every order and product field.

