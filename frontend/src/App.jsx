import { useEffect, useRef, useState } from "react";
import "./App.css";
import Editor from "@monaco-editor/react";
import { socket, connectSocket } from "./lib/socket";

// Custom VS Code themes
const darkTheme = {
  base: 'vs-dark',
  inherit: true,
  rules: [
    { token: 'comment', foreground: '6A9955' },
    { token: 'keyword', foreground: 'C586C0' },
    { token: 'string', foreground: 'CE9178' },
    { token: 'number', foreground: 'B5CEA8' },
    { token: 'operator', foreground: 'D4D4D4' },
    { token: 'function', foreground: 'DCDCAA' },
    { token: 'variable', foreground: '9CDCFE' },
    { token: 'type', foreground: '4EC9B0' },
  ],
  colors: {
    'editor.background': '#4A3F3E',
    'editor.foreground': '#D4D4D4',
    'editor.lineHighlightBackground': '#4A3F3E',
    'editor.selectionBackground': '#264F78',
    'editor.inactiveSelectionBackground': '#3A3D41',
    'editorCursor.foreground': '#AEAFAD',
    'editorWhitespace.foreground': '#3E3E3E',
    'editorIndentGuide.background': '#404040',
    'editorIndentGuide.activeBackground': '#707070',
    'editorLineNumber.foreground': '#858585',
    'editorLineNumber.activeForeground': '#C6C6C6',
    'editorRuler.foreground': '#5A5A5A',
    'editorCodeLens.foreground': '#999999',
    'editorBracketMatch.background': '#00000000',
    'editorBracketMatch.border': '#888888',
    'editorOverviewRuler.border': '#7F7F7F4D',
    'editorGutter.background': '#4A3F3E',
    'editorError.foreground': '#F44747',
    'editorError.border': '#F44747',
    'editorWarning.foreground': '#CCA700',
    'editorWarning.border': '#CCA700',
    'editorInfo.foreground': '#75BEFF',
    'editorInfo.border': '#75BEFF',
    'editorHint.foreground': '#4FC1FF',
    'editorHint.border': '#4FC1FF',
    'problemsErrorIcon.foreground': '#F44747',
    'problemsWarningIcon.foreground': '#CCA700',
    'problemsInfoIcon.foreground': '#75BEFF',
  }
};

const lightTheme = {
  base: 'vs',
  inherit: true,
  rules: [
    { token: 'comment', foreground: '008000' },
    { token: 'keyword', foreground: '0000FF' },
    { token: 'string', foreground: 'A31515' },
    { token: 'number', foreground: '098658' },
    { token: 'operator', foreground: '000000' },
    { token: 'function', foreground: '795E26' },
    { token: 'variable', foreground: '001080' },
    { token: 'type', foreground: '267f99' },
  ],
  colors: {
    'editor.background': '#F8F6F5',
    'editor.foreground': '#000000',
    'editor.lineHighlightBackground': '#F8F6F5',
    'editor.selectionBackground': '#ADD6FF',
    'editor.inactiveSelectionBackground': '#E5EBF1',
    'editorCursor.foreground': '#000000',
    'editorWhitespace.foreground': '#B3B3B3',
    'editorIndentGuide.background': '#D3D3D3',
    'editorIndentGuide.activeBackground': '#939393',
    'editorLineNumber.foreground': '#2B91AF',
    'editorLineNumber.activeForeground': '#000000',
    'editorRuler.foreground': '#D3D3D3',
    'editorCodeLens.foreground': '#999999',
    'editorBracketMatch.background': '#00000000',
    'editorBracketMatch.border': '#000000',
    'editorOverviewRuler.border': '#7F7F7F4D',
    'editorGutter.background': '#F8F6F5',
    'editorError.foreground': '#E51400',
    'editorError.border': '#E51400',
    'editorWarning.foreground': '#CCA700',
    'editorWarning.border': '#CCA700',
    'editorInfo.foreground': '#75BEFF',
    'editorInfo.border': '#75BEFF',
    'editorHint.foreground': '#4FC1FF',
    'editorHint.border': '#4FC1FF',
    'problemsErrorIcon.foreground': '#E51400',
    'problemsWarningIcon.foreground': '#CCA700',
    'problemsInfoIcon.foreground': '#75BEFF',
  }
};

export default function App() {
  const [joined, setJoined] = useState(false);
  const [roomId, setRoomId] = useState("");
  const [userName, setUserName] = useState("");
  const [language, setLanguage] = useState("javascript");
  const [code, setCode] = useState("// Write your code here");
  const [copySuccess, setCopySuccess] = useState(false);
  const [users, setUsers] = useState([]);
  const [typing, setTyping] = useState("");
  const [output, setOutput] = useState("");
  const [isDarkTheme, setIsDarkTheme] = useState(true);
  const [fontSize, setFontSize] = useState(14);
  const [isLoading, setIsLoading] = useState(false);
  const [toasts, setToasts] = useState([]);
  const [connectionStatus, setConnectionStatus] = useState("disconnected");
  const prevUsersRef = useRef([]);

  useEffect(() => {
    const activeSocket = connectSocket();
    setConnectionStatus(activeSocket.connected ? "connected" : "connecting");

    const handleConnect = () => {
      setConnectionStatus("connected");
      addToast("Connected to CollabCode server", "success");
      if (joined) {
        activeSocket.emit("request-user-list", { roomId });
      }
    };

    const handleDisconnect = (reason) => {
      setConnectionStatus("disconnected");
      addToast(`Disconnected: ${reason}`, "warning");
    };

    const handleReconnectAttempt = (attempt) => {
      setConnectionStatus("connecting");
      if (attempt === 1) {
        addToast("Reconnecting to CollabCode...", "info");
      }
    };

    const handleReconnect = () => {
      setConnectionStatus("connected");
      addToast("Reconnected to CollabCode", "success");
      if (joined) {
        activeSocket.emit("join", { roomId, userName });
      }
    };

    const handleConnectError = (error) => {
      setConnectionStatus("disconnected");
      addToast(`Connection error: ${error.message}`, "error");
    };

    const handleErrorMessage = (message) => {
      if (message) {
        addToast(message, "error");
      }
    };

    activeSocket.on("connect", handleConnect);
    activeSocket.on("disconnect", handleDisconnect);
    activeSocket.io.on("reconnect_attempt", handleReconnectAttempt);
    activeSocket.io.on("reconnect", handleReconnect);
    activeSocket.io.on("error", handleConnectError);
    activeSocket.on("connect_error", handleConnectError);
    activeSocket.on("error-message", handleErrorMessage);

    return () => {
      activeSocket.off("connect", handleConnect);
      activeSocket.off("disconnect", handleDisconnect);
      activeSocket.io.off("reconnect_attempt", handleReconnectAttempt);
      activeSocket.io.off("reconnect", handleReconnect);
      activeSocket.io.off("error", handleConnectError);
      activeSocket.off("connect_error", handleConnectError);
      activeSocket.off("error-message", handleErrorMessage);
    };
  }, [joined, roomId, userName]);

  useEffect(() => {
    // Restore session if available
    const activeSocket = connectSocket();
    const savedRoomId = localStorage.getItem("roomId");
    const savedUserName = localStorage.getItem("userName");
    const savedCode = localStorage.getItem("code");

    if (savedRoomId && savedUserName) {
      setRoomId(savedRoomId);
      setUserName(savedUserName);
      activeSocket.emit("join", { roomId: savedRoomId, userName: savedUserName });
      setJoined(true);

      if (savedCode) {
        setCode(savedCode);
      }

      setOutput("Console ready. Click 'Run Code' to execute your JavaScript.");

      const listRequestTimeout = setTimeout(() => {
        activeSocket.emit("request-user-list", { roomId: savedRoomId });
      }, 500);

      return () => clearTimeout(listRequestTimeout);
    }
  }, []);

  useEffect(() => {
    const activeSocket = connectSocket();

    const handleUserJoined = (incomingUsers) => {
      console.log("User Joined event:", incomingUsers);
      setUsers(incomingUsers);
      if (incomingUsers.length > prevUsersRef.current.length) {
        const newUser = incomingUsers[incomingUsers.length - 1];
        if (newUser) {
          addToast(`${newUser} joined the room`, "success");
        }
      }
      prevUsersRef.current = incomingUsers;
    };

    const handleUserLeft = (data) => {
      console.log("User Left event:", data);
      setUsers(data.users);
      if (data.leftUser) {
        addToast(`${data.leftUser} left the room`, "info");
      }
      prevUsersRef.current = data.users;
    };

    const handleCodeUpdate = (newCode) => {
      setCode(newCode);
      localStorage.setItem("code", newCode);
    };

    const handleTyping = (userName) => {
      setTyping(`${userName} is typing...`);
      setTimeout(() => setTyping(""), 2000);
    };

    const handleLanguageChange = (newLanguage) => {
      setLanguage(newLanguage);
      addToast(`Language changed to ${newLanguage.toUpperCase()}`, "info");
    };

    const handleConsoleUpdate = (newOutput) => {
      setOutput(newOutput);
    };

    const handleUserList = (incomingUsers) => {
      console.log("Received user list:", incomingUsers);
      setUsers(incomingUsers);
      prevUsersRef.current = incomingUsers;
    };

    activeSocket.on("User Joined", handleUserJoined);
    activeSocket.on("User Left", handleUserLeft);
    activeSocket.on("code-update", handleCodeUpdate);
    activeSocket.on("typing", handleTyping);
    activeSocket.on("language-change", handleLanguageChange);
    activeSocket.on("console-update", handleConsoleUpdate);
    activeSocket.on("user-list", handleUserList);

    return () => {
      activeSocket.off("User Joined", handleUserJoined);
      activeSocket.off("User Left", handleUserLeft);
      activeSocket.off("code-update", handleCodeUpdate);
      activeSocket.off("typing", handleTyping);
      activeSocket.off("language-change", handleLanguageChange);
      activeSocket.off("console-update", handleConsoleUpdate);
      activeSocket.off("user-list", handleUserList);
    };
  }, []);

  // Update editor theme when theme state changes
  useEffect(() => {
    const editor = window.monaco?.editor?.getModels()[0];
    if (editor) {
      window.monaco.editor.setTheme(isDarkTheme ? 'vs-code-dark' : 'vs-code-light');
    }
  }, [isDarkTheme]);

  const handleJoin = () => {
    if (roomId && userName) {
      setIsLoading(true);

      // Show loader for 2 seconds
      setTimeout(() => {
        connectSocket();
        socket.emit("join", { roomId, userName });
        localStorage.setItem("roomId", roomId);
        localStorage.setItem("userName", userName);
        localStorage.setItem("code", code);
        setJoined(true);
        setIsLoading(false);
        
        // Request user list after a short delay to ensure synchronization
        setTimeout(() => {
          socket.emit("request-user-list", { roomId });
        }, 500);
      }, 2000);
    }
  };

  const copyRoomId = () => {
    if (!roomId) return;
    navigator.clipboard.writeText(roomId);
    setCopySuccess(true);
    setTimeout(() => setCopySuccess(false), 2000);
  };

  const handleLeave = () => {
    socket.emit("leave-room", { roomId });
    prevUsersRef.current = [];
    localStorage.removeItem("roomId");
    localStorage.removeItem("userName");
    localStorage.removeItem("code");
    setJoined(false);
    setRoomId("");
    setUserName("");
    setLanguage("javascript");
    setCode("// Write your code here");
    setOutput("");
  };



  const handleLanguageChange = (e) => {
    const newLanguage = e.target.value;
    setLanguage(newLanguage);
    if (roomId) {
      socket.emit("language-change", { roomId, language: newLanguage });
    }
  };

  const runCode = () => {
    if (language !== "javascript") {
      const errorMessage = "⚠️ Code execution supported only for JavaScript in browser.";
      setOutput(errorMessage);
      if (roomId) {
        socket.emit("console-update", { roomId, output: errorMessage });
      }
      return;
    }

    try {
      let logs = [];
      const customLog = (...args) => logs.push(args.join(" "));

      const originalLog = console.log;
      console.log = customLog;

      new Function(code)();

      console.log = originalLog;

      const result = logs.join("\n") || "✅ No output";
      setOutput(result);
      if (roomId) {
        socket.emit("console-update", { roomId, output: result });
      }
    } catch (err) {
      const errorMessage = "❌ Error: " + err.message;
      setOutput(errorMessage);
      if (roomId) {
        socket.emit("console-update", { roomId, output: errorMessage });
      }
    }
  };

  const clearConsole = () => {
    setOutput("");
    if (roomId) {
      socket.emit("console-update", { roomId, output: "" });
    }
  };



  const toggleTheme = () => {
    setIsDarkTheme(!isDarkTheme);
    document.body.classList.toggle('light-theme');
    document.querySelector('.app-container')?.classList.toggle('light-theme');
  };

  const handleFontSizeChange = (newSize) => {
    setFontSize(newSize);
  };



  const handleEditorDidMount = (editor, monaco) => {
    monaco.editor.defineTheme('vs-code-dark', darkTheme);
    monaco.editor.defineTheme('vs-code-light', lightTheme);
    monaco.editor.setTheme(isDarkTheme ? 'vs-code-dark' : 'vs-code-light');
  };

  const generateRoomId = () => {
    setRoomId(Math.random().toString(36).substring(2, 15));
  };

  const addToast = (message, type = 'info') => {
    const id = Date.now();
    const newToast = { id, message, type };
    setToasts(prev => [...prev, newToast]);
    
    // Auto remove after 3 seconds
    setTimeout(() => {
      setToasts(prev => prev.filter(toast => toast.id !== id));
    }, 3000);
  };

  const removeToast = (id) => {
    setToasts(prev => prev.filter(toast => toast.id !== id));
  };

  if (!joined) {
    return (
      <div className="join-container">
        {isLoading ? (
          <div className="loader-overlay">
            <div className="loader-content">
              <div className="loader-spinner"></div>
              <h2>Joining Room...</h2>
              <p>Please wait while we connect you to the collaborative editor.</p>
            </div>
          </div>
        ) : (
          <div className="join-form">
            <h1>
              <i className="fas fa-code"></i>
              CollabCode
            </h1>
            <div className="form-group">
              <label className="form-label">Room ID</label>
              <div className="room-id-container">
                <input
                  type="text"
                  className="form-input"
                  placeholder="Enter room ID"
                  value={roomId}
                  onChange={(e) => setRoomId(e.target.value)}
                />
                <button 
                  type="button"
                  onClick={generateRoomId} 
                  className="generate-room-id-btn"
                >
                  <i className="fas fa-magic"></i>
                  Generate
                </button>
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">User Name</label>
              <input
                type="text"
                className="form-input"
                placeholder="Enter your name"
                value={userName}
                onChange={(e) => setUserName(e.target.value)}
              />
            </div>
            <button className="join-button" onClick={handleJoin}>
              <i className="fas fa-sign-in-alt"></i>
              Join Room
            </button>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="app-container">
      {/* Toast Notifications */}
      <div className="toast-container">
        {toasts.map((toast) => (
          <div key={toast.id} className={`toast ${toast.type}`}>
            <i className={`fas ${toast.type === 'success' ? 'fa-check-circle' : toast.type === 'error' ? 'fa-exclamation-circle' : 'fa-info-circle'}`}></i>
            <span>{toast.message}</span>
            <i className="fas fa-times toast-close" onClick={() => removeToast(toast.id)}></i>
          </div>
        ))}
      </div>

      {/* Top Navigation Bar */}
      <div className="top-navbar">
        <div className="navbar-left">
          <div className="navbar-brand">
            <i className="fas fa-code"></i>
            CollabCode
          </div>
        </div>
        <div className="navbar-center">
          <div className="navbar-tab active">
            <i className="fas fa-file-code"></i>
            {language.toUpperCase()}
          </div>
        </div>
        <div className="navbar-right">
          <div className={`connection-status ${connectionStatus}`}>
            <span className="status-dot" />
            {connectionStatus === "connected"
              ? "Live"
              : connectionStatus === "connecting"
              ? "Connecting"
              : "Offline"}
          </div>
          <div className="font-size-selector">
            <select 
              value={fontSize} 
              onChange={(e) => handleFontSizeChange(parseInt(e.target.value))}
              className="font-size-select"
            >
              <option value={12}>12px</option>
              <option value={14}>14px</option>
              <option value={16}>16px</option>
              <option value={18}>18px</option>
              <option value={20}>20px</option>
              <option value={24}>24px</option>
            </select>
          </div>
          <div className="navbar-icon run-button" title="Run Code" onClick={runCode}>
            <i className="fas fa-play navbar-icon"></i>
          </div>
          <div className="navbar-icon" title="Toggle Theme" onClick={toggleTheme}>
            <i className={`fas ${isDarkTheme ? 'fa-sun' : 'fa-moon'}`}></i>
          </div>
          <div className="navbar-icon" title="Settings">
            <i className="fas fa-cog"></i>
          </div>
        </div>
      </div>

      {/* Sidebar */}
      <div className="sidebar">
        <div className="sidebar-header">
          <div className="sidebar-title">
            <i className="fas fa-users"></i>
            Room Information
          </div>
        </div>

        <div className="sidebar-section">
          <div className="section-title">Room Details</div>
          <div className="room-info">
            <div className="room-id">ID: {roomId}</div>
            <button className="copy-button" onClick={copyRoomId}>
              <i className={`fas ${copySuccess ? 'fa-check' : 'fa-copy'}`}></i>
              {copySuccess ? "Copied!" : "Copy ID"}
            </button>
          </div>
        </div>

        <div className="sidebar-section">
          <div className="section-title">Connected Users</div>
          <ul className="users-list">
            {users.map((user, index) => (
              <li key={index} className="user-item">
                <div className="user-avatar">
                  {user.charAt(0).toUpperCase()}
                </div>
                <span>{user}</span>
              </li>
            ))}
          </ul>
          {typing && <div className="typing-indicator">{typing}</div>}
        </div>

        <div className="sidebar-section">
          <div className="section-title">Language</div>
          <select 
            className="language-selector" 
            value={language} 
            onChange={handleLanguageChange}
          >
            <option value="javascript">JavaScript</option>
            <option value="python">Python</option>
            <option value="java">Java</option>
            <option value="c++">C++</option>
            <option value="c">C</option>
            <option value="c#">C#</option>
            <option value="html">HTML</option>
            <option value="css">CSS</option>
            <option value="typescript">TypeScript</option>
            <option value="php">PHP</option>
          </select>
        </div>

        <div className="sidebar-section">
          <div className="section-title">Actions</div>
          <div className="action-buttons">
            <button className="btn btn-primary" onClick={runCode}>
              <i className="fas fa-play"></i>
              Run Code
            </button>
            <button className="btn btn-secondary" onClick={clearConsole}>
              <i className="fas fa-trash"></i>
              Clear Console
            </button>
            <button className="btn btn-danger" onClick={handleLeave}>
              <i className="fas fa-sign-out-alt"></i>
              Leave Room
            </button>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="main-content">
        {/* Editor Container */}
        <div className="editor-container">
          <Editor
            height="100%"
            theme={isDarkTheme ? "vs-code-dark" : "vs-code-light"}
            language={language}
            value={code}
            onChange={(newCode) => {
              if (typeof newCode !== "string") return;
              setCode(newCode);
              localStorage.setItem("code", newCode);
              if (roomId) {
                socket.emit("code-update", { roomId, code: newCode });
                socket.emit("typing", { roomId, userName });
              }
            }}
            onMount={handleEditorDidMount}
            options={{
              minimap: { enabled: false },
              fontSize: fontSize,
              fontFamily: "'Consolas', 'Monaco', 'Courier New', monospace",
              fontWeight: "400",
              lineNumbers: "on",
              roundedSelection: false,
              scrollBeyondLastLine: false,
              readOnly: false,
              automaticLayout: true,
              wordWrap: "on",
              folding: true,
              lineDecorationsWidth: 10,
              lineNumbersMinChars: 3,
              glyphMargin: true,
              useTabStops: false,
              tabSize: 2,
              insertSpaces: true,
              detectIndentation: false,
              trimAutoWhitespace: true,
              largeFileOptimizations: true,
              suggest: {
                insertMode: "replace",
              },
              quickSuggestions: {
                other: true,
                comments: true,
                strings: true,
              },
            }}
          />
        </div>

        {/* Console Output */}
        <div className="console-output">
          <div className="console-header">
            <span>
              <i className="fas fa-terminal"></i>
              Console Output
            </span>
            <button 
              className="trash-icon" 
              onClick={clearConsole}
              title="Clear Console"
            >
              <i className="fas fa-trash"></i>
            </button>
          </div>
          <div className={`console-content ${output.includes('❌') ? 'error' : output.includes('✅') ? 'success' : output.includes('⚠️') ? 'warning' : ''}`}>
            {output || "Console ready. Click 'Run Code' to execute your JavaScript."}
          </div>
        </div>
      </div>
    </div>
  );
}
