# 🚀 Backend Builder - AI-Powered API Generation Platform

A modern web application that leverages **Google Gemini AI** to generate, test, and deploy backend APIs with ease. Built with React, TypeScript, and Vite for maximum performance and developer experience.

## ✨ Features

- **🤖 AI-Powered Code Generation** - Generate backend functions using Google Gemini AI
- **📝 Function Creation & Management** - Create, edit, and organize backend functions intuitively
- **🧪 Built-in Testing** - Test your generated functions before deployment
- **📊 CRUD Generator** - Auto-generate CRUD operations for your data models
- **🔒 Security Management** - Configure authentication, authorization, and API security settings
- **⚙️ Settings & Configuration** - Manage API keys, deployment settings, and application preferences
- **📦 Export & Deploy** - Download and deploy your generated APIs to Vercel or other platforms
- **💾 Local Storage** - Save your functions and configurations locally

## 🛠 Tech Stack

- **Frontend Framework**: React 19.2 + TypeScript
- **Build Tool**: Vite 6.2
- **Styling**: Tailwind CSS + Tailwind Merge
- **UI Components**: Lucide React (icons)
- **AI Integration**: Google Generative AI (@google/genai)
- **Syntax Highlighting**: React Syntax Highlighter
- **Animations**: Framer Motion
- **Routing**: React Router DOM 7.11
- **Export**: JSZip (bundling), File Saver (downloading)

## 📋 Project Structure

```
src/
├── components/           # React components
│   ├── CreateFunction.tsx   # Create new function component
│   ├── CrudGenerator.tsx     # CRUD generation UI
│   ├── FunctionList.tsx      # List and manage functions
│   ├── Layout.tsx            # Main layout wrapper
│   ├── Security.tsx          # Security settings
│   ├── Settings.tsx          # App settings
│   └── TestFunction.tsx      # Function testing interface
├── services/            # Business logic
│   ├── deploymentService.ts  # Deployment operations
│   ├── downloadService.ts    # File download handling
│   ├── executionService.ts   # Code execution
│   ├── geminiService.ts      # Google Gemini API integration
│   ├── storageService.ts     # Local storage management
│   ├── tokenService.ts       # API token management
│   └── utils.ts              # Utility functions
├── App.tsx              # Main app component
├── index.tsx            # Entry point
└── types.ts             # TypeScript type definitions
```

## 🚀 Quick Start

### Prerequisites
- **Node.js** 18.0+ and npm/yarn
- **Google Gemini API Key** (get it from [Google AI Studio](https://aistudio.google.com))

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd Backend Builder
   ```

2. **Install dependencies**
   ```bash
   npm install
   # or
   yarn install
   ```

3. **Configure Google Gemini API**
   - Create a `.env.local` file in the project root
   - Add your Google Gemini API key:
     ```
     VITE_GEMINI_API_KEY=your_api_key_here
     ```

4. **Run the development server**
   ```bash
   npm run dev
   # or
   yarn dev
   ```

5. **Open in browser**
   - Navigate to `http://localhost:5173` (or the URL shown in terminal)

## 📦 Available Scripts

- `npm run dev` - Start development server with hot reload
- `npm run build` - Build optimized production bundle
- `npm run preview` - Preview production build locally

## 🎯 Usage

### Creating Functions
1. Navigate to **Create** section
2. Describe your function in natural language
3. Let Gemini AI generate the code
4. Review and customize the generated code
5. Save your function

### Testing Functions
1. Go to **Test** for any function
2. Input test parameters
3. Execute and view results in real-time

### Generating CRUD Operations
1. Access the **CRUD Generator**
2. Define your data model
3. Auto-generate Create, Read, Update, Delete operations
4. Export as a complete package

### Deploying Your API
1. Configure settings in **Settings** panel
2. Set up security rules in **Security**
3. Export your project
4. Deploy to Vercel, AWS, or any Node.js platform

## 🔑 Environment Variables

Create a `.env.local` file:

```env
VITE_GEMINI_API_KEY=your_google_gemini_api_key
```

## 🔒 Security Considerations

- Store API keys securely (never commit `.env.local`)
- Use environment variables for sensitive data
- Review AI-generated code before deployment
- Implement proper authentication before production

## 📝 License

This project is part of a Design Patterns course. Check LICENSE file for details.

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📞 Support

For issues and questions:
- Check existing GitHub issues
- Create a new issue with detailed description
- Include error messages and reproduction steps

## 🙏 Acknowledgments

- Google Gemini AI for code generation capabilities
- React community for excellent libraries and tooling
- All contributors and users

---

**Happy Building! 🎉**