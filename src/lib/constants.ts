// API Configuration
export const API_BASE_URL = 'https://lulla-backend-production.up.railway.app'

// API Endpoints
export const API_ENDPOINTS = {
  // Auth
  LOGIN: '/auth/login',
  REGISTER: '/auth/register',
  LOGOUT: '/auth/logout',
  VERIFY_EMAIL: '/auth/verify-email',
  ME: '/me',

  // Plans
  PLANS: '/plans',
  PLANS_CHECK: '/plans/check',

  // Stripe
  STRIPE_CHECKOUT: '/stripe/checkout',
  STRIPE_PORTAL: '/stripe/portal',

  // PDF
  PDF: '/pdf',

  // Schedule
  SCHEDULE: '/schedule'
} as const

// Subscription Tiers
export const SUBSCRIPTION_TIERS = {
  FREE: 'free',
  BASIC: 'basic',
  PREMIUM: 'premium'
} as const

// Plan Information
export const PLAN_INFO = {
  BASIC: {
    NAME: 'Basic Plan',
    PRICE: '$3',
    PERIOD: '/month',
    DESCRIPTION: 'Perfect for getting started with sleep schedules',
    FEATURES: [
      'Create unlimited sleep schedules',
      'Save all your sleep plans',
      'Export unlimited PDFs',
      'Mobile-friendly access',
      'View complete schedules',
      '24-hour support'
    ],
    SAVINGS: 'Most popular for new parents'
  },
  PREMIUM: {
    NAME: 'Premium Plan',
    PRICE: '$10',
    PERIOD: '/month',
    DESCRIPTION: 'Advanced features for serious sleep training',
    FEATURES: [
      'Everything in Basic Plan',
      'Advanced dashboard analytics',
      'Progress tracking & insights',
      'Sleep quality monitoring',
      'Interactive charts & trends',
      'Personalized recommendations',
      'Expert sleep tips & advice'
    ],
    SAVINGS: 'Best value for sleep training'
  }
} as const

// Chart Colors
export const CHART_COLORS = {
  NAP: {
    border: '#ec4899',
    background: 'rgba(236,72,153,0.1)',
    point: '#ec4899',
    pointBorder: '#ffffff'
  },
  SLEEP: {
    background: 'rgba(59,130,246,0.8)',
    border: '#3b82f6'
  },
  WAKE_TIME: [
    '#ec4899',
    '#8b5cf6',
    '#06b6d4',
    '#10b981',
    '#f59e0b',
    '#ef4444'
  ]
} as const

// UI Constants
export const UI_CONSTANTS = {
  CHART_HEIGHT: '320px',
  CHART_ANIMATION_DELAY: 50,
  MAX_PREVIEW_LINES: 1,
  MAX_PLANS_DISPLAY: 5,
  
  // Icon Sizes
  ICON_SIZES: {
    XS: 'w-3 h-3',
    SM: 'w-4 h-4',
    MD: 'w-5 h-5',
    LG: 'w-6 h-6',
    XL: 'w-8 h-8',
    '2XL': 'w-10 h-10',
    '3XL': 'w-12 h-12',
    '4XL': 'w-16 h-16',
    '5XL': 'w-20 h-20',
    '6XL': 'w-24 h-24'
  },
  
  // Common Spacing
  SPACING: {
    SECTION_MARGIN: 'mt-20',
    CARD_PADDING: 'p-6',
    BUTTON_PADDING: 'px-4 py-2'
  },
  
  // Button Text
  BUTTON_TEXT: {
    GET_STARTED: 'Get Started',
    BUY_NOW: 'Buy Now',
    MANAGE_SUBSCRIPTION: 'Manage Subscription',
    GO_TO_DASHBOARD: 'Go to Dashboard',
    UPGRADE: 'Upgrade',
    UPGRADE_TO_PREMIUM: 'Upgrade to Premium'
  }
} as const
