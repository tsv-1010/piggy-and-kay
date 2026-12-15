const Stripe = require('stripe');

const stripe = Stripe(process.env.STRIPE_SECRET_KEY);

const DEFAULT_FRONTEND = 'http://localhost:5173';

// Prices in cents — must match BOOK_PRICES in src/App.jsx (that one is display only; this is what Stripe charges)
const EDITION_PRICES = {
  standard: { cents: 2499, label: 'Hardcover' },
  signed: { cents: 2999, label: 'Signed Hardcover' },
};

const MAX_COPIES = 20;

const setCors = (res) => {
  res.setHeader('Access-Control-Allow-Origin', process.env.FRONTEND_URL || DEFAULT_FRONTEND);
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Stripe-Signature');
};

module.exports = async (req, res) => {
  setCors(res);
  if (req.method === 'OPTIONS') return res.status(204).end();

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { items, donation } = req.body || {};

    // items = { standard: n, signed: m } — prices always come from EDITION_PRICES, never from the client
    const quantities = {};
    let totalCopies = 0;
    for (const key of Object.keys(EDITION_PRICES)) {
      const n = Number(items && items[key] !== undefined ? items[key] : 0);
      if (!Number.isInteger(n) || n < 0) {
        return res.status(400).json({ error: `Invalid quantity for ${key}.` });
      }
      quantities[key] = n;
      totalCopies += n;
    }
    if (totalCopies < 1 || totalCopies > MAX_COPIES) {
      return res.status(400).json({ error: `Order must contain between 1 and ${MAX_COPIES} copies.` });
    }

    // Bulk discount tier is based on total copies across both editions
    const discountRate = totalCopies >= 5 ? 0.15 : totalCopies >= 3 ? 0.10 : 0;
    const donationCents = Math.round((Number(donation) || 0) * 100);

    const lineItems = Object.entries(quantities)
      .filter(([, n]) => n > 0)
      .map(([key, n]) => {
        const { cents, label } = EDITION_PRICES[key];
        const lineSubtotal = n * cents;
        const lineDiscount = Math.round(lineSubtotal * discountRate);
        return {
          price_data: {
            currency: 'usd',
            product_data: {
              name: `Piggy & Kay: A Winter Sparkle — ${label} (${n} ${n === 1 ? 'copy' : 'copies'})`,
              description: `Pre-order${discountRate > 0 ? ` - ${Math.round(discountRate * 100)}% bulk discount applied` : ''}`,
              images: ['https://piggy-and-kay.vercel.app/images/PiggyKayWS_Cover.png'],
            },
            unit_amount: lineSubtotal - lineDiscount,
          },
          quantity: 1,
        };
      });

    if (donationCents > 0) {
      lineItems.push({
        price_data: {
          currency: 'usd',
          product_data: {
            name: 'Support Our Mission (Tip)',
            description: 'Help us create free resources for teachers',
          },
          unit_amount: donationCents,
        },
        quantity: 1,
      });
    }

    const session = await stripe.checkout.sessions.create({
      line_items: lineItems,
      mode: 'payment',
      billing_address_collection: 'required',
      shipping_address_collection: {
        allowed_countries: ['US', 'CA'],
      },
      success_url: `${process.env.FRONTEND_URL || DEFAULT_FRONTEND}/?success=true`,
      cancel_url: `${process.env.FRONTEND_URL || DEFAULT_FRONTEND}/?canceled=true`,
    });

    return res.json({ sessionUrl: session.url, id: session.id });
  } catch (err) {
    console.error('create-checkout-session error:', err);
    return res.status(500).json({ error: err.message || 'Server error' });
  }
};
