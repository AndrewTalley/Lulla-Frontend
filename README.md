# Lulla - Sleep Schedule Frontend

A modern React + TypeScript application for managing personalized baby sleep schedules, built with Vite and Tailwind CSS. Features a clean, professional UI with comprehensive sleep training tools.

## 🚀 Features

- **User Authentication**: Secure login, registration, and email verification
- **Sleep Schedule Management**: Create, view, and manage personalized sleep schedules
- **PDF Export**: Download schedules as beautiful, printable PDF files
- **Subscription Tiers**: Free, Basic ($3/month), and Premium ($10/month) plans
- **Advanced Analytics**: Premium users get detailed sleep insights and progress tracking
- **Responsive Design**: Modern, mobile-first UI built with Tailwind CSS
- **Professional Icons**: Clean SVG icons throughout the interface (no more emojis!)

## 🛠️ Tech Stack

- **Frontend Framework**: React 18 with TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS with custom gradients and animations
- **Routing**: React Router DOM
- **State Management**: React Context API with custom hooks
- **Charts**: Chart.js for data visualization
- **Notifications**: React Hot Toast
- **Package Manager**: npm

## 📁 Project Structure

```
src/
├── components/          # Reusable React components
│   ├── Layout.tsx      # Main layout wrapper
│   ├── Navbar.tsx      # Navigation component with user menu
│   └── LazyImage.tsx   # Optimized image loading
├── pages/              # Page components
│   ├── Home.tsx        # Landing page with schedule generator
│   ├── Login.tsx       # Login page with proper auth flow
│   ├── Register.tsx    # Registration page
│   ├── Dashboard.tsx   # User dashboard with analytics
│   ├── Schedule.tsx    # Sleep schedule view and PDF export
│   ├── PaymentModel.tsx # Subscription plans and billing
│   ├── Success.tsx     # Payment success page
│   └── VerifyEmail.tsx # Email verification
├── lib/                # Utility functions and constants
│   ├── api.ts          # API client functions
│   ├── helper.ts       # Helper utilities
│   └── constants.ts    # Centralized app constants
├── stores/             # State management
│   └── user.tsx        # User context and authentication state
├── App.tsx             # Main application component
├── main.tsx            # Application entry point
└── index.css           # Global styles and Tailwind imports
```

## 🚀 Getting Started

### Prerequisites

- Node.js (version 16 or higher)
- npm (comes with Node.js)

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd sleep-schedule-frontend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start development server**
   ```bash
   npm run dev
   ```

4. **Open your browser**
   Navigate to `http://localhost:5176` (or the port shown in terminal)

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint
- `npm run format` - Format code with Prettier

## 🔧 Configuration

### Environment Variables

The application expects a backend API running on `http://localhost:3000`. All API endpoints are centralized in `src/lib/constants.ts` for easy configuration.

### Tailwind CSS

Tailwind CSS is configured and ready to use with custom color schemes and responsive utilities. The configuration file is located at `tailwind.config.js`.

## 🎨 UI Components & Design System

The application features a comprehensive design system:

- **Color Scheme**: Pink and purple gradients with white/gray backgrounds
- **Typography**: Modern, readable fonts with proper hierarchy
- **Components**: Reusable button, input, and card components
- **Icons**: Professional SVG icons throughout (no emojis)
- **Responsive**: Mobile-first design approach
- **Animations**: Smooth transitions and hover effects
- **Charts**: Interactive data visualization with Chart.js

## 🔐 Authentication & User Management

### Enhanced Authentication Flow

1. **Registration**: Users create accounts with email verification
2. **Login**: Secure authentication with proper state management
3. **Session Management**: Persistent login state across page refreshes
4. **Protected Routes**: Dashboard and schedule pages require authentication
5. **Subscription Management**: Integrated Stripe billing portal access

### User Experience Improvements

- **Immediate State Updates**: Navbar updates instantly after login
- **Proper Redirects**: Users are directed to appropriate pages based on subscription status
- **Error Handling**: Comprehensive error messages and user feedback

## 💳 Subscription & Billing

### Plan Tiers

- **Free Plan**: Basic schedule creation and limited features
- **Basic Plan ($3/month)**: Full schedule access, PDF exports, plan saving
- **Premium Plan ($10/month)**: Advanced analytics, progress tracking, personalized insights

### Billing Features

- **Stripe Integration**: Secure payment processing
- **Billing Portal**: Users can manage subscriptions directly
- **Plan Upgrades**: Seamless plan transitions
- **Usage Prevention**: Users cannot purchase plans they already have

## 📊 Dashboard & Analytics

### Premium Features

- **Sleep Analytics**: Detailed charts and insights
- **Progress Tracking**: Monitor sleep training progress
- **Data Visualization**: Interactive charts for nap frequency, sleep duration, and wake times
- **Plan Management**: View and manage saved sleep schedules

### Chart System

- **Nap Frequency Chart**: Track daily nap patterns
- **Sleep Duration Chart**: Monitor sleep length trends
- **Wake Time Chart**: Analyze wake time consistency
- **Responsive Design**: Charts adapt to different screen sizes

## 📱 Responsive Design

The application is fully responsive and optimized for:
- **Desktop computers** (1200px+)
- **Tablets** (768px - 1199px)
- **Mobile devices** (320px - 767px)

## 🚀 Deployment

### Build for Production

```bash
npm run build
```

The built files will be in the `dist/` directory, ready for deployment to any static hosting service.

### Deployment Options

- **Vercel**: Perfect for React applications with automatic deployments
- **Netlify**: Great for static sites with form handling
- **AWS S3**: Cost-effective for static hosting
- **GitHub Pages**: Free hosting for open source projects

## 🧹 Code Quality & Maintenance

### Recent Improvements

- **Centralized Constants**: All API URLs, subscription tiers, and UI constants in one place
- **Code Cleanup**: Removed unused variables and imports
- **Type Safety**: Enhanced TypeScript usage throughout
- **Performance**: Optimized chart rendering and state management
- **Professional UI**: Replaced emojis with SVG icons

### Development Standards

- **ESLint**: Code quality and consistency
- **Prettier**: Code formatting
- **TypeScript**: Type safety and better development experience
- **Component Structure**: Consistent component organization

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Make your changes
4. Add tests if applicable
5. Commit your changes (`git commit -m 'Add amazing feature'`)
6. Push to the branch (`git push origin feature/amazing-feature`)
7. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🔄 Migration Notes

This project was converted from Svelte to React + TypeScript with significant improvements:

- **Framework**: Svelte → React 18
- **Build Tool**: SvelteKit → Vite
- **State Management**: Svelte stores → React Context API
- **Routing**: SvelteKit routing → React Router DOM
- **Styling**: Enhanced Tailwind CSS with custom design system
- **Type Safety**: Comprehensive TypeScript implementation
- **UI/UX**: Professional redesign with SVG icons and modern animations
- **Code Quality**: Centralized constants and improved architecture

## 📞 Support

For support or questions, please open an issue in the repository or contact the development team.

---

**Built with ❤️ for better baby sleep schedules**
