# VS Code - Real-time Code Editor

A beautiful, collaborative real-time code editor with a VS Code-inspired theme featuring custom green (#4A5D23) and brown (#565150) color scheme.

## ✨ Features

### 🎨 Beautiful VS Code Theme
- **Custom Color Scheme**: Green (#4A5D23) for accents and brown (#565150) for editor background
- **Professional UI**: Clean, modern interface inspired by VS Code
- **Responsive Design**: Works perfectly on desktop and mobile devices
- **Custom Monaco Editor Theme**: Tailored syntax highlighting and editor styling

### 🔄 Real-time Collaboration
- **Live Code Editing**: See changes from other users in real-time
- **User Presence**: View who's currently in the room
- **Typing Indicators**: Know when someone is typing
- **Room-based Sessions**: Join specific rooms for focused collaboration

### 💻 Code Editor Features
- **Multiple Languages**: Support for JavaScript, Python, Java, C++, C, C#, HTML, CSS, TypeScript, PHP
- **Syntax Highlighting**: Beautiful code coloring with custom theme
- **Code Execution**: Run JavaScript code directly in the browser
- **Console Output**: Real-time code execution results
- **Auto-save**: Code is automatically saved to localStorage

### 🛠️ Developer Experience
- **Session Persistence**: Automatically rejoin rooms after page refresh
- **Copy Room ID**: Easy sharing of room links
- **Clean Console**: Clear console output with one click
- **Font Awesome Icons**: Beautiful, consistent iconography

## 🚀 Quick Start

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd real-time-code-editor
   ```

2. **Install dependencies**
   ```bash
   # Install backend dependencies
   npm install
   
   # Install frontend dependencies
   cd frontend
   npm install
   ```

3. **Start the servers**
   ```bash
   # Start backend server (from root directory)
   npm start
   
   # Start frontend server (from frontend directory)
   cd frontend
   npm run dev
   ```

4. **Open the application**
   - Backend: http://localhost:5000
   - Frontend: http://localhost:5173

## 📖 Usage

### Joining a Room
1. Enter a **Room ID** (any unique identifier)
2. Enter your **User Name**
3. Click **Join Room**

### Collaborating
- **Share Room ID**: Copy the room ID and share it with collaborators
- **Real-time Editing**: Start coding - changes appear instantly for all users
- **Language Switching**: Change programming language from the sidebar
- **Code Execution**: Click "Run Code" to execute JavaScript

### Features Overview
- **Top Navigation**: VS Code-style navbar with language indicator
- **Sidebar**: Room info, connected users, language selector, and actions
- **Code Editor**: Full-featured Monaco editor with custom theme
- **Console**: Real-time output from code execution

## 🎨 Theme Details

### Color Palette
- **Primary Green**: #4A5D23 (headings, buttons, accents)
- **Editor Brown**: #565150 (code editor background)
- **Dark Theme**: #1e1e1e (main background)
- **Sidebar**: #252526 (sidebar background)

### Typography
- **Font Family**: Inter (with system fallbacks)
- **Code Font**: Consolas, Monaco, Courier New
- **Font Sizes**: Optimized for readability

## 🔧 Technical Stack

### Backend
- **Node.js** with Express
- **Socket.IO** for real-time communication
- **Room Management** with user tracking

### Frontend
- **React 19** with modern hooks
- **Monaco Editor** for code editing
- **Socket.IO Client** for real-time updates
- **Custom CSS** with VS Code theme
- **Font Awesome** for icons

### Key Dependencies
- `express`: Web server framework
- `socket.io`: Real-time bidirectional communication
- `@monaco-editor/react`: Code editor component
- `react`: UI library
- `vite`: Build tool and dev server

## 🌟 Advanced Features

### Code Execution
- **JavaScript Support**: Full browser JavaScript execution
- **Error Handling**: Beautiful error messages in console
- **Output Formatting**: Color-coded success, warning, and error messages

### Session Management
- **Auto-rejoin**: Automatically reconnects to rooms after refresh
- **Code Persistence**: Saves code to localStorage
- **User State**: Maintains user preferences and settings

### Real-time Features
- **Live Updates**: Instant code synchronization
- **User Presence**: Real-time user list updates
- **Typing Indicators**: Shows when users are typing
- **Room Management**: Automatic room cleanup

## 🔒 Security Features

- **Input Validation**: Sanitized user inputs
- **Safe Code Execution**: JavaScript execution in controlled environment
- **Room Isolation**: Separate rooms for different sessions

## 📱 Responsive Design

The application is fully responsive and works on:
- **Desktop**: Full-featured experience
- **Tablet**: Optimized layout
- **Mobile**: Touch-friendly interface

## 🚀 Deployment

### Backend Deployment
```bash
# Set environment variables
export PORT=5000

# Start production server
npm start
```

### Frontend Deployment
```bash
# Build for production
cd frontend
npm run build

# Serve static files
npm run preview
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is licensed under the ISC License.

## 🙏 Acknowledgments

- **Monaco Editor** for the excellent code editing experience
- **VS Code** for the design inspiration
- **Socket.IO** for real-time communication
- **Font Awesome** for beautiful icons

---

**Enjoy coding collaboratively with this beautiful VS Code-themed real-time editor!** 🎉 