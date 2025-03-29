# Kite - Find humans, hangout

A modern web application that allows users to connect their Meetup.com and Eventbrite accounts, discover people with similar interests, and jump into quick voice and video chats.

## Features

- Connect Meetup.com and Eventbrite accounts
- Discover people with similar interests
- Real-time voice and video chat
- Modern, responsive UI with shadcn components
- Secure OAuth integration
- WebRTC-based communication

## Tech Stack

- **Frontend:** Next.js with TypeScript
- **UI Components:** shadcn
- **Styling:** Tailwind CSS
- **Authentication:** NextAuth.js
- **Real-time Communication:** WebRTC with Socket.io
- **API Integration:** Meetup.com and Eventbrite APIs

## Getting Started

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env.local` file with the following variables:
   ```
   NEXTAUTH_URL=http://localhost:3000
   NEXTAUTH_SECRET=your-secret-key
   MEETUP_CLIENT_ID=your-meetup-client-id
   MEETUP_CLIENT_SECRET=your-meetup-client-secret
   EVENTBRITE_CLIENT_ID=your-eventbrite-client-id
   EVENTBRITE_CLIENT_SECRET=your-eventbrite-client-secret
   ```
4. Run the development server:
   ```bash
   npm run dev
   ```
5. Open [http://localhost:3000](http://localhost:3000) in your browser

## Project Structure

```
src/
├── app/              # Next.js app directory
├── components/       # Reusable UI components
├── lib/             # Utility functions and configurations
├── hooks/           # Custom React hooks
├── types/           # TypeScript type definitions
└── styles/          # Global styles
```

## Contributing

1. Fork the repository
2. Create your feature branch
3. Commit your changes
4. Push to the branch
5. Create a new Pull Request

## License

MIT 