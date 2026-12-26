# MyPower Technology storefront, version 2

A complete, separate storefront project (frontend only, no admin panel). It shares nothing with version 1.

## Run it

```bash
npm install
npm run dev      # http://localhost:5174
npm run build    # writes the finished site to dist/
npm run preview  # shows the finished site
```

`vercel.json`, `public/_headers` and `public/_redirects` hold the hosting settings for Vercel and Netlify.

## Where things are

| Folder | What it holds |
|---|---|
| `src/pages` | One file per page or group of pages |
| `src/components/home` | The home page hero, where a visitor picks and buys a battery |
| `src/three/battery.js` | The 3D battery, drawn in code |
| `src/data`, `src/store` | Products, texts, cart, orders |
| `src/index.css` | Colours, type and shared styles |

## What is simulated

There is no server yet.

- Orders, requests, the cart and stock are kept in the visitor's own browser.
- Online payment is a demo screen. No money moves.
- The assistant answers from written rules and the product list. It is not an AI service.
- EMI is a request form, not an approval.

## To confirm before launch

- Prices, stock, specifications and photos of the sample products
- Guarantee, warranty, return and privacy texts
- Branch addresses, phone numbers and the WhatsApp number
- The inside view of the battery, which is a simplified illustration

Photo sources and licences are listed on the `/credits` page.
