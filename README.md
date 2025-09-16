# Query Max

A modern, responsive chat interface built with React and integrated with OpenAI's GPT API for Query Max - a specialized AI data analysis and visualization assistant by Optin Solutions.

## Features

- 🤖 **AI-Powered Chat**: Integrated with OpenAI GPT-3.5-turbo for intelligent conversations
- 🌙 **Dark Mode**: Toggle between light and dark themes
- 📱 **Responsive Design**: Optimized for desktop, tablet, and mobile devices
- ⚡ **Real-time Typing Indicators**: Visual feedback during AI responses
- 🎨 **Modern UI**: Clean, minimal design with smooth animations
- 💬 **Message History**: Persistent conversation context
- 🔄 **Error Handling**: Robust error handling with user-friendly messages

## Tech Stack

- **Frontend**: React 18, Vite
- **Styling**: Tailwind CSS
- **Animations**: Framer Motion
- **State Management**: Zustand
- **HTTP Client**: Axios
- **Icons**: Lucide React
- **Notifications**: React Hot Toast

## Setup Instructions

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Start Development Server**
   ```bash
   npm run dev
   ```

3. **Build for Production**
   ```bash
   npm run build
   ```

## API Configuration

The app is configured to use OpenAI's GPT-3.5-turbo model. The API key is already included in the configuration.

## Project Structure

```
src/
├── components/          # Reusable UI components
│   ├── MessageBubble.jsx
│   ├── TypingIndicator.jsx
│   └── ChatInput.jsx
├── pages/              # Page components
│   └── ChatPage.jsx
├── services/           # API services
│   └── api.js
├── store/              # State management
│   └── chatStore.js
├── utils/              # Utility functions
│   └── cn.js
└── App.jsx             # Main app component
```

## Features in Detail

### Chat Interface
- Clean, modern message bubbles with user/AI differentiation
- Auto-scrolling to latest messages
- Typing indicators during AI responses
- Message timestamps

### Responsive Design
- Mobile-first approach
- Collapsible sidebar on mobile
- Touch-friendly interface elements
- Optimized for all screen sizes

### Error Handling
- Network error handling
- API rate limit handling
- User-friendly error messages
- Retry mechanisms

### Accessibility
- Keyboard navigation support
- Screen reader friendly
- High contrast mode support
- Focus management

## Customization

### Styling
The app uses Tailwind CSS with custom configurations. You can modify colors, spacing, and other design tokens in `tailwind.config.js`.

### API Integration
To use a different AI model or API, modify the `sendMessage` function in `src/services/api.js`.

### State Management
The chat state is managed using Zustand. You can extend the store in `src/store/chatStore.js` for additional features.

## Deployment

The app is ready for deployment on any static hosting service like Vercel, Netlify, or GitHub Pages.

For production deployment:
1. Run `npm run build`
2. Deploy the `dist` folder to your hosting service
3. Configure environment variables if needed

## License

MIT License - feel free to use this project for your own applications.
