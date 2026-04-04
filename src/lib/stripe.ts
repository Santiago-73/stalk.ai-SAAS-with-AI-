import Stripe from 'stripe'

// Lazily initialised so module evaluation doesn't throw when the env var is
// absent during Next.js build-time page data collection.
let _stripe: Stripe | null = null

export const stripe = new Proxy({} as Stripe, {
    get(_target, prop) {
        if (!_stripe) {
            if (!process.env.STRIPE_SECRET_KEY) throw new Error('STRIPE_SECRET_KEY is not set')
            _stripe = new Stripe(process.env.STRIPE_SECRET_KEY, { typescript: true })
        }
        return (_stripe as any)[prop]
    },
})

export const PLANS = {
    free: {
        name: 'Free',
        price: 0,
        priceId: null,
        features: ['Up to 3 niches', '3 channels per niche', 'YouTube only', '1 manual digest per day'],
    },
    pro: {
        name: 'Pro',
        price: 29,
        priceId: process.env.STRIPE_PRO_PRICE_ID,
        features: ['Up to 10 niches', '15 channels per niche', 'YouTube + Reddit + Twitch', 'Daily AI digest by email', 'Weekly trend email every Monday', 'Channel deep-dive with growth charts', 'Unlimited on-demand generations'],
    },
    ultra: {
        name: 'Ultra',
        price: 79,
        priceId: process.env.STRIPE_ULTRA_PRICE_ID,
        features: ['Unlimited niches & channels', 'Everything in Pro', 'Deep Video Analysis (Gemini 2.5)', 'Priority support', 'Early access to new features'],
    },
}
