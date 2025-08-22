# HR Pulse Survey App

A CultureAmp-style HR Pulse Survey application built with Vite, React, TypeScript, and Tailwind CSS. This application runs 100% locally with no external services, perfect for creating and managing employee surveys.

## Features

### 🎯 Core Functionality
- **Survey Builder**: Create surveys with three question types:
  - Rating Scale (5-point Likert)
  - Select (Single choice with 2-6 options)
  - Free Text (Open-ended with optional character limits)
- **Preview Mode**: See exactly how your survey will appear to respondents
- **Local AI Generation**: Generate survey titles and questions using a deterministic local AI
- **Survey Scheduling**: Schedule surveys for future publication
- **Local Storage**: All data persists in browser localStorage

### 🎨 UI/UX Features
- **Modern Design**: Clean, professional interface inspired by CultureAmp
- **Responsive Layout**: Works on desktop and mobile devices
- **Toast Notifications**: Real-time feedback for user actions
- **Status Badges**: Visual indicators for survey and schedule status
- **Accessible**: Built with accessibility in mind using Headless UI

### 📊 Survey Management
- **Draft Mode**: Save surveys as drafts for later editing
- **Publish Now**: Immediately publish surveys
- **Schedule**: Set future publication dates
- **Status Tracking**: Monitor survey status (draft, scheduled, published)

## Quick Start

### Prerequisites
- Node.js 16+ 
- npm or yarn

### Installation

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Start development server**:
   ```bash
   npm run dev
   ```

3. **Open your browser**:
   Navigate to `http://localhost:5173`

### Build for Production

```bash
npm run build
npm run preview
```

## Usage Guide

### Creating Your First Survey

1. **Start Creating**: Click "Start Creating" on the main page
2. **Add Title**: Enter a descriptive survey title (max 60 characters)
3. **Add Questions**: Use the "Add Question" button to create questions
4. **Choose Question Type**:
   - **Rating Scale**: 5-point Likert scale (default: Strongly disagree to Strongly agree)
   - **Select**: Single choice with customizable options (2-6 choices)
   - **Free Text**: Open-ended responses with optional character limits
5. **Configure Settings**: Set required/optional, add help text
6. **Preview**: Click "Preview" to see how respondents will see the survey
7. **Save or Publish**: Choose to save as draft, publish now, or schedule

### Using AI Generation

1. **Describe Your Idea**: Enter a detailed description of your survey goals
2. **Select Question Type**: Choose the type of questions you want to generate
3. **Generate Content**: Use "Generate Title", "Generate Questions", or "Generate All"
4. **Review & Edit**: Generated content can be customized as needed

### Scheduling Surveys

1. **Create Survey**: Build your survey and save as draft
2. **Schedule**: Go to the "Schedules" tab
3. **Set Date/Time**: Choose when you want the survey to be published
4. **Manage**: Edit, delete, or publish scheduled surveys

## Project Structure

```
src/
├── components/          # React components
│   ├── SurveyBuilder.tsx    # Main survey creation interface
│   ├── QuestionEditor.tsx   # Individual question editor
│   ├── SurveyPreview.tsx    # Survey preview mode
│   ├── AIPanel.tsx         # AI generation panel
│   ├── SchedulePanel.tsx   # Survey scheduling interface
│   └── ToastContainer.tsx  # Toast notifications
├── lib/                # Utility libraries
│   ├── localStore.ts   # localStorage management
│   └── ai.ts          # Local AI generator
├── types.ts           # TypeScript type definitions
├── styles.css         # Global styles and Tailwind
├── App.tsx           # Main application component
└── main.tsx          # Application entry point
```

## Technology Stack

- **Frontend**: React 18 + TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS
- **UI Components**: Headless UI
- **Icons**: Heroicons
- **Date Handling**: date-fns
- **State Management**: React hooks + localStorage

## Local AI Generator

The application includes a deterministic local AI generator that:
- Generates survey titles based on descriptions
- Creates contextually relevant questions
- Uses seeded random generation for reproducible results
- Requires no network calls or external APIs
- Provides realistic HR-focused content

## Data Persistence

All data is stored locally in the browser's localStorage:
- Surveys and their questions
- Schedule information
- Application state
- Version management for data migrations

## Development

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

### Adding New Features

1. **Components**: Add new components in `src/components/`
2. **Types**: Extend types in `src/types.ts`
3. **Utilities**: Add utility functions in `src/lib/`
4. **Styles**: Use Tailwind classes or extend `src/styles.css`

## Browser Support

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## License

This project is for educational and demonstration purposes.

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

---

**Note**: This is a local-first application with no backend dependencies. All data is stored in the browser's localStorage and will persist across sessions but is specific to the browser and device used.
