# ChargeConnect - Smart EV & CNG Booking System

ChargeConnect is a modern, mobile-first platform designed to bridge the gap between alternative fuel vehicle drivers and station owners. It provides real-time station discovery, secure energy slot reservations, and industrial-grade identity validation for hosts.

## 🚀 Key Features

### For Drivers
- **Real-Time Discovery**: Interactive map and list views of approved EV & CNG stations.
- **Proximity Search**: Find the nearest hubs based on your current GPS coordinates.
- **Secure Reservations**: Book specific energy windows and manage your digital access passes.
- **Smart Alerts**: Receive instant notifications for booking confirmations and session updates.

### For Station Owners (Hosts)
- **Identity Validator**: High-integrity QR scanning engine for driver verification and check-in.
- **Inventory Management**: Simplified "Availability Grid" to provision and monitor energy windows.
- **Financial Oversight**: Estimated yield tracking and detailed session ledgers.
- **Hardware Assignment**: Automated port assignment (Unit 1, Unit 2, etc.) during driver check-in.

### For Administrators
- **Grid Governance**: Global oversight of users, station owners, and network nodes.
- **Approval Workflow**: Secure terminal for authorizing new station submissions.

## 🛠 Tech Stack

- **Framework**: [Next.js 15 (App Router)](https://nextjs.org/)
- **UI Components**: [Shadcn UI](https://ui.shadcn.com/) + [Tailwind CSS](https://tailwindcss.com/)
- **Database & Auth**: [Firebase (Firestore & Authentication)](https://firebase.google.com/)
- **AI/Predictions**: [Genkit](https://firebase.google.com/docs/genkit)
- **Maps**: [Leaflet](https://leafletjs.com/)
- **QR Engine**: [html5-qrcode](https://github.com/mebjas/html5-qrcode)

## 📦 Getting Started

1. **Clone the repository**
2. **Install dependencies**:
   ```bash
   npm install
   ```
3. **Set up Firebase**:
   - Create a Firebase project at [console.firebase.google.com](https://console.firebase.google.com/).
   - Enable Authentication (Email/Password).
   - Enable Firestore Database.
   - Update `src/firebase/config.ts` with your project credentials.
4. **Run the development server**:
   ```bash
   npm run dev
   ```
5. **Open the app**: Navigate to `http://localhost:9002`.

## 🛡 Security

The project utilizes robust **Firestore Security Rules** to ensure:
- Drivers only access their own bookings and profile.
- Owners can only manage their specific stations and view relevant driver identity tokens.
- Admins maintain global control over the grid registry.

---
Built with ❤️ in Firebase Studio.
