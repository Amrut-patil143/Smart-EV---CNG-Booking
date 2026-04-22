# **App Name**: ChargeConnect

## Core Features:

- Secure User Authentication & Authorization: Users can register, log in, and access features based on their 'user' or 'station_owner' role, secured by JWT-based authentication with protected routes.
- Station Discovery & Filtering: Users can view nearby EV/CNG stations on a home page, with options to filter by type (EV, CNG, or BOTH), and see key details like name, location, availability, and pricing.
- Booking System & QR Code Generation: Users can select a specific station, choose an available date and time slot, confirm a booking, and receive a unique booking ID along with a scannable QR code for check-in.
- Station Owner Management: Station owners can manage their stations through a card-based UI, including adding new stations, editing existing details (name, location, type, total points, price), and toggling their operational status (active/maintenance).
- Owner QR Code Scanner: Station owners can use a dedicated scanner page to verify user bookings by scanning their unique QR codes via a camera interface, initiating the check-in process and displaying booking details.
- My Bookings User Portal: Users have a personalized page to view all their current and past bookings, showing their respective QR codes and their status (Upcoming, Checked-in, Completed, No-show, Cancelled).
- AI-Powered Availability Prediction Tool: A generative AI tool for station owners that predicts future demand for specific time slots based on historical data, local events, and weather forecasts, providing suggestions to dynamically adjust slot availability and optimize station utilization.

## Style Guidelines:

- Primary color: A sophisticated, deep cyan-blue (#1F71AD), chosen to reflect reliability, modernity, and a subtle connection to eco-consciousness.
- Background color: A very light, almost off-white with a hint of blue (#F0F3F4), ensuring a clean, spacious, and modern aesthetic appropriate for a light scheme.
- Accent color: A vibrant aqua-green (#2BEEBD), analogous to the primary color, used to highlight key interactive elements and draw attention to important information or actions.
- Headline font: 'Space Grotesk' (sans-serif) for its modern, slightly techy, and precise feel, enhancing titles and short informational blocks. Body font: 'Inter' (sans-serif) for its neutrality, readability, and clean appearance across longer text segments and data displays.
- Employ a consistent set of minimalist, outlined icons related to EVs, CNG pumps, charging/fueling, booking management, user profiles, and dashboards to maintain a clean and intuitive interface.
- Feature a clean, organized dashboard for owners with sidebar navigation. Implement a card-based UI for displaying station information and a clear list/table layout for managing bookings and sessions. All layouts must be fully mobile-responsive.
- Utilize subtle animations for page transitions, interactive elements like button hovers, and data loading states to provide a smooth and engaging user experience without being distracting.