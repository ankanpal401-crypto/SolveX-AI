
import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "./context/AuthContext";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

import {
  BrainCircuit,
  Plus,
  MessageSquare,
  History,
  Settings,
  PanelLeftClose,
  PanelLeftOpen,
  FileText,
  Send,
  Sparkles,
  Code2,
  Calculator,
  Lightbulb,
  Moon,
  Sun,
  Menu,
  ArrowUp,
  LoaderCircle,
  Copy,
  Check,
  Trash2,
  Zap,
  Command,
  LogOut,
  Mic,
  Camera,
  Image,
  X,
  File,
} from "lucide-react";

import VoiceChat from "./components/VoiceChat";
import "./App.css";

const API_URL = "http://127.0.0.1:5000/api/chat";

const suggestions = [
  {
    icon: Calculator,
    title: "Solve a math problem",
    description: "Understand every step of the solution.",
    prompt: "Help me solve a mathematics problem step by step.",
    mode: "Math",
  },
  {
    icon: Code2,
    title: "Explore programming",
    description: "Understand code and solve errors.",
    prompt: "Help me understand a programming concept with examples.",
    mode: "Coding",
  },
  {
    icon: Lightbulb,
    title: "Learn something new",
    description: "Turn complex ideas into simple explanations.",
    prompt: "Explain an interesting concept in simple language.",
    mode: "General",
  },
];

function App() {
  const { token, logout, user } = useAuth();
  const navigate = useNavigate();

  const [message, setMessage] = useState("");
  const [darkMode, setDarkMode] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [messages, setMessages] = useState([]);
  const [activeMode, setActiveMode] = useState("General");
  const [isLoading, setIsLoading] = useState(false);
  const [copiedId, setCopiedId] = useState(null);

  // Voice chat
  const [showVoiceChat, setShowVoiceChat] = useState(false);

  // Attachment menu
  const [showAttachmentMenu, setShowAttachmentMenu] = useState(false);
  const [attachments, setAttachments] = useState([]);

  // References
  const textareaRef = useRef(null);
  const bottomRef = useRef(null);

  const imageInputRef = useRef(null);
  const cameraInputRef = useRef(null);
  const documentInputRef = useRef(null);

  // Scroll to latest message
  useEffect(() => {
    bottomRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "end",
    });
  }, [messages, isLoading]);

  // Clean up image previews
  useEffect(() => {
    return () => {
      attachments.forEach((item) => {
        if (item.preview) {
          URL.revokeObjectURL(item.preview);
        }
      });
    };
  }, [attachments]);

  // Send text message to Gemini
  const sendMessage = async (customMessage) => {
    const userText = (customMessage ?? message).trim();

    if (!userText || isLoading) return;

    const userMessage = {
      id: Date.now(),
      text: userText,
      role: "user",
    };

    setMessages((previous) => [...previous, userMessage]);
    setMessage("");
    setIsLoading(true);

    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }

    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          message: `Mode: ${activeMode}\n\nUser question: ${userText}`,
        }),
      });

      const data = await response.json();

      if (response.status === 401) {
        logout();
        navigate("/login", { replace: true });
        return;
      }

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Unable to generate a response."
        );
      }

      setMessages((previous) => [
        ...previous,
        {
          id: Date.now() + 1,
          text: data.reply,
          role: "assistant",
        },
      ]);
    } catch (error) {
      console.error("SolveX request error:", error);

      setMessages((previous) => [
        ...previous,
        {
          id: Date.now() + 1,
          text: `I'm sorry, I couldn't generate a response. ${error.message}`,
          role: "assistant",
          isError: true,
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  // Select attachments
  const handleAttachmentChange = (event) => {
    const files = Array.from(event.target.files || []);

    if (!files.length) return;

    const validFiles = [];
    const invalidFiles = [];

    files.forEach((file) => {
      const isImage = file.type.startsWith("image/");

      const extension = file.name
        .substring(file.name.lastIndexOf("."))
        .toLowerCase();

      const isDocument = [".pdf", ".docx", ".txt"].includes(extension);

      if (isImage || isDocument) {
        if (file.size > 10 * 1024 * 1024) {
          invalidFiles.push(`${file.name} exceeds 10 MB`);
        } else {
          validFiles.push(file);
        }
      } else {
        invalidFiles.push(`${file.name} is not supported`);
      }
    });

    if (invalidFiles.length) {
      window.alert(invalidFiles.join("\n"));
    }

    const newAttachments = validFiles.map((file) => ({
      id: `${Date.now()}-${Math.random()}`,
      file,
      preview: file.type.startsWith("image/")
        ? URL.createObjectURL(file)
        : null,
    }));

    setAttachments((previous) => [
      ...previous,
      ...newAttachments,
    ]);

    event.target.value = "";
    setShowAttachmentMenu(false);
  };

  // Remove attachment
  const removeAttachment = (id) => {
    setAttachments((previous) => {
      const selected = previous.find((item) => item.id === id);

      if (selected?.preview) {
        URL.revokeObjectURL(selected.preview);
      }

      return previous.filter((item) => item.id !== id);
    });
  };

  // Enter key to send message
  const handleKeyDown = (event) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      sendMessage();
    }
  };

  // Textarea auto height
  const handleTextareaChange = (event) => {
    setMessage(event.target.value);

    event.target.style.height = "auto";
    event.target.style.height =
      Math.min(event.target.scrollHeight, 180) + "px";
  };

  // Start new chat
  const startNewChat = () => {
    if (isLoading) return;

    setMessages([]);
    setMessage("");
    setActiveMode("General");
  };

  // Copy AI response
  const copyResponse = async (text, id) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);

      setTimeout(() => {
        setCopiedId((current) =>
          current === id ? null : current
        );
      }, 1800);
    } catch (error) {
      console.error("Copy failed:", error);
    }
  };

  // Select suggestion
  const selectSuggestion = (item) => {
    setActiveMode(item.mode);
    setMessage(item.prompt);
    textareaRef.current?.focus();
  };

  return (
    <div className={`app ${darkMode ? "dark" : "light"}`}>

      {/* SIDEBAR */}

      <aside className={`sidebar ${sidebarOpen ? "" : "collapsed"}`}>

        <div className="sidebar-top">

          <div className="brand">

            <div className="brand-icon">
              <BrainCircuit size={24} />
              <span className="brand-icon-glow"></span>
            </div>

            {sidebarOpen && (
              <div className="brand-text">
                <h2>
                  SolveX<span>AI</span>
                </h2>
                <p>INTELLIGENCE STUDIO</p>
              </div>
            )}

          </div>

          <button
            className="icon-button sidebar-toggle"
            onClick={() => setSidebarOpen(!sidebarOpen)}
            title="Toggle sidebar"
          >
            {sidebarOpen ? (
              <PanelLeftClose size={19} />
            ) : (
              <PanelLeftOpen size={19} />
            )}
          </button>

        </div>

        <button
          className="new-chat-button"
          onClick={startNewChat}
          disabled={isLoading}
        >
          <Plus size={19} />
          {sidebarOpen && <span>New conversation</span>}
          {sidebarOpen && <kbd>NEW</kbd>}
        </button>

        {sidebarOpen && (
          <>
            <div className="sidebar-section">

              <p className="section-label">WORKSPACE</p>

              <button
                className="sidebar-link active"
                onClick={() => navigate("/chat")}
              >
                <MessageSquare size={18} />
                <span>AI Assistant</span>
              </button>

              <button
                className="sidebar-link"
                onClick={() => navigate("/documents")}
              >
                <FileText size={18} />
                <span>Document Assistant</span>
              </button>

              <button className="sidebar-link">
                <History size={18} />
                <span>Conversation history</span>
              </button>

            </div>

            <div className="sidebar-section recent-section">

              <p className="section-label">
                CURRENT SESSION
              </p>

              {messages.length === 0 ? (
                <div className="empty-history">

                  <div className="empty-history-icon">
                    <MessageSquare size={21} />
                  </div>

                  <p>Your workspace is empty</p>
                  <span>Start a conversation to begin.</span>

                </div>
              ) : (
                <div className="conversation-preview">

                  <MessageSquare size={16} />

                  <span>
                    {messages
                      .find((item) => item.role === "user")
                      ?.text.slice(0, 30)}
                    ...
                  </span>

                </div>
              )}

            </div>
          </>
        )}

        <div className="sidebar-bottom">

          <button
            className="sidebar-link"
            onClick={() => setDarkMode(!darkMode)}
          >
            {darkMode ? (
              <Sun size={18} />
            ) : (
              <Moon size={18} />
            )}

            {sidebarOpen && (
              <span>
                {darkMode ? "Light appearance" : "Dark appearance"}
              </span>
            )}
          </button>

          <button className="sidebar-link">
            <Settings size={18} />
            {sidebarOpen && <span>Settings</span>}
          </button>

          <div className="profile-card">

            <div className="avatar">
              {user?.name?.charAt(0).toUpperCase() || "U"}
            </div>

            {sidebarOpen && (
              <div className="profile-info">
                <strong>{user?.name || "SolveX User"}</strong>
                <span>{user?.email || "Signed in"}</span>
              </div>
            )}

          </div>

          <button
            className="sidebar-link"
            onClick={() => {
              logout();
              navigate("/login", { replace: true });
            }}
            title="Log out"
          >
            <LogOut size={18} />
            {sidebarOpen && <span>Log out</span>}
          </button>

        </div>

      </aside>

      {/* MAIN CONTENT */}

      <main className="main-content">

        {/* TOPBAR */}

        <header className="topbar">

          <div className="topbar-left">

            <button
              className="icon-button mobile-menu"
              onClick={() => setSidebarOpen(!sidebarOpen)}
            >
              <Menu size={21} />
            </button>

            <div className="model-selector">

              <div className="model-selector-icon">
                <Sparkles size={17} />
              </div>

              <span>SolveX Intelligence</span>

              <span className="model-status-dot"></span>

            </div>

          </div>

          <div className="topbar-right">

            <div className="online-indicator">
              <span></span>
              <p>Workspace active</p>
            </div>

            <div className="topbar-divider"></div>

            <button
              className="topbar-icon"
              title="New conversation"
              onClick={startNewChat}
              disabled={isLoading}
            >
              <Plus size={19} />
            </button>

          </div>

        </header>

        {/* CHAT AREA */}

        <section className="chat-area">

          {messages.length === 0 ? (

            <div className="welcome-screen">

              <div className="orb-container">

                <div className="orb-ring orb-ring-one"></div>
                <div className="orb-ring orb-ring-two"></div>
                <div className="orb-ring orb-ring-three"></div>

                <div className="ai-orb">
                  <div className="orb-inner">
                    <BrainCircuit size={43} strokeWidth={1.5} />
                  </div>
                </div>

                <div className="orb-sparkle sparkle-one">
                  <Sparkles size={15} />
                </div>

                <div className="orb-sparkle sparkle-two">
                  <Zap size={13} />
                </div>

              </div>

              <div className="welcome-heading">

                <div className="welcome-eyebrow">
                  <span className="eyebrow-line"></span>
                  <Sparkles size={13} />
                  YOUR INTELLIGENT WORKSPACE
                  <span className="eyebrow-line"></span>
                </div>

                <h1>
                  Ideas into insight.
                  <br />
                  <span>Problems into possibilities.</span>
                </h1>

                <p className="welcome-description">
                  Welcome to SolveX AI. Explore ideas, solve challenging
                  problems, write code, and discover new possibilities
                  with your intelligent assistant.
                </p>

              </div>

              <div className="suggestion-heading">
                <span>EXPLORE YOUR POSSIBILITIES</span>
                <div></div>
              </div>

              <div className="suggestion-grid">

                {suggestions.map((item, index) => {
                  const Icon = item.icon;

                  return (
                    <button
                      className="suggestion-card"
                      key={index}
                      onClick={() => selectSuggestion(item)}
                    >
                      <div className="suggestion-card-top">

                        <div className="suggestion-icon">
                          <Icon size={21} />
                        </div>

                        <ArrowUp
                          className="suggestion-arrow"
                          size={17}
                        />

                      </div>

                      <strong>{item.title}</strong>

                      <span>{item.description}</span>

                    </button>
                  );
                })}

              </div>

              <div className="welcome-footer">
                <span className="welcome-footer-dot"></span>
                Ready whenever you are
              </div>

            </div>

          ) : (

            <div className="conversation">

              <div className="conversation-heading">

                <div>
                  <span className="conversation-label">
                    SOLVEX WORKSPACE
                  </span>
                  <h2>Your conversation</h2>
                </div>

                <button
                  className="clear-chat-button"
                  onClick={startNewChat}
                  disabled={isLoading}
                >
                  <Trash2 size={15} />
                  New chat
                </button>

              </div>

              {messages.map((item) => (

                <div
                  className={`message-row ${
                    item.role === "assistant" ? "assistant-row" : ""
                  }`}
                  key={item.id}
                >

                  <div
                    className={`message-avatar ${
                      item.role === "assistant" ? "ai-avatar" : ""
                    }`}
                  >
                    {item.role === "assistant" ? (
                      <BrainCircuit size={19} />
                    ) : (
                      "You"
                    )}
                  </div>

                  <div className="message-content">

                    <div className="message-author">

                      <strong>
                        {item.role === "assistant"
                          ? "SolveX AI"
                          : "You"}
                      </strong>

                      {item.role === "assistant" && (
                        <span className="ai-label">
                          <Sparkles size={11} />
                          AI RESPONSE
                        </span>
                      )}

                    </div>

                    {item.role === "assistant" ? (

                      <div
                        className={`markdown-body ${
                          item.isError ? "error-message" : ""
                        }`}
                      >
                        <ReactMarkdown remarkPlugins={[remarkGfm]}>
                          {item.text}
                        </ReactMarkdown>
                      </div>

                    ) : (

                      <p className="user-message-text">
                        {item.text}
                      </p>

                    )}

                    {item.role === "assistant" && !item.isError && (

                      <div className="message-actions">

                        <button
                          className="message-action-button"
                          onClick={() =>
                            copyResponse(item.text, item.id)
                          }
                          title="Copy response"
                        >
                          {copiedId === item.id ? (
                            <Check size={14} />
                          ) : (
                            <Copy size={14} />
                          )}

                          <span>
                            {copiedId === item.id ? "Copied" : "Copy"}
                          </span>
                        </button>

                      </div>

                    )}

                  </div>

                </div>

              ))}

              {isLoading && (

                <div className="message-row assistant-row">

                  <div className="message-avatar ai-avatar">
                    <BrainCircuit size={19} />
                  </div>

                  <div className="message-content">

                    <div className="message-author">
                      <strong>SolveX AI</strong>

                      <span className="ai-label">
                        <Sparkles size={11} />
                        WORKING
                      </span>
                    </div>

                    <div className="typing-indicator">

                      <div className="typing-dots">
                        <span></span>
                        <span></span>
                        <span></span>
                      </div>

                      <span>SolveX is thinking...</span>

                    </div>

                  </div>

                </div>

              )}

              <div ref={bottomRef}></div>

            </div>

          )}

        </section>

        {/* MESSAGE COMPOSER */}

        <div className="composer-wrapper">

          <div className="mode-selector">

            <span className="mode-label">MODE</span>

            {["General", "Math", "Coding"].map((mode) => (

              <button
                key={mode}
                className={
                  activeMode === mode
                    ? "mode active-mode"
                    : "mode"
                }
                onClick={() => setActiveMode(mode)}
                disabled={isLoading}
              >
                {mode === "General" && <Lightbulb size={13} />}
                {mode === "Math" && <Calculator size={13} />}
                {mode === "Coding" && <Code2 size={13} />}
                {mode}

              </button>

            ))}

          </div>

          <div className="composer">

            {/* ATTACHMENT PREVIEW */}

            {attachments.length > 0 && (
              <div className="attachment-preview-list">

                {attachments.map((item) => (
                  <div className="attachment-preview" key={item.id}>

                    {item.preview ? (
                      <img
                        src={item.preview}
                        alt={item.file.name}
                      />
                    ) : (
                      <File size={24} />
                    )}

                    <span>{item.file.name}</span>

                    <button
                      type="button"
                      onClick={() => removeAttachment(item.id)}
                      title="Remove attachment"
                    >
                      <X size={15} />
                    </button>

                  </div>
                ))}

              </div>
            )}

            <textarea
              ref={textareaRef}
              value={message}
              onChange={handleTextareaChange}
              onKeyDown={handleKeyDown}
              placeholder="Ask anything. Explore everything..."
              rows={1}
              disabled={isLoading}
            />

            <div className="composer-bottom">

              <div className="composer-tools">

                {/* PLUS ATTACHMENT MENU */}

                <div className="attachment-menu-container">

                  <button
                    type="button"
                    className="tool-button attachment-plus-button"
                    title="Add photos or files"
                    onClick={() =>
                      setShowAttachmentMenu((previous) => !previous)
                    }
                    disabled={isLoading}
                  >
                    <Plus size={20} />
                  </button>

                  {showAttachmentMenu && (

                    <div className="attachment-menu">

                      <button
                        type="button"
                        onClick={() => imageInputRef.current?.click()}
                      >
                        <Image size={18} />
                        <span>Add photos</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => cameraInputRef.current?.click()}
                      >
                        <Camera size={18} />
                        <span>Take photo</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => documentInputRef.current?.click()}
                      >
                        <FileText size={18} />
                        <span>Upload document</span>
                      </button>

                    </div>

                  )}

                </div>

                {/* HIDDEN FILE INPUTS */}

                <input
                  ref={imageInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  hidden
                  onChange={handleAttachmentChange}
                />

                <input
                  ref={cameraInputRef}
                  type="file"
                  accept="image/*"
                  capture="environment"
                  hidden
                  onChange={handleAttachmentChange}
                />

                <input
                  ref={documentInputRef}
                  type="file"
                  accept=".pdf,.docx,.txt"
                  multiple
                  hidden
                  onChange={handleAttachmentChange}
                />

                {/* VOICE CHAT */}

                <button
                  className="tool-button"
                  title="Start voice chat"
                  onClick={() => setShowVoiceChat(true)}
                  disabled={isLoading}
                >
                  <Mic size={17} />
                </button>

                <span className="tool-divider"></span>

                <span className="composer-hint">
                  <Command size={12} />
                  ENTER TO SEND
                </span>

              </div>

              <button
                className="send-button"
                onClick={() => sendMessage()}
                disabled={!message.trim() || isLoading}
                title="Send message"
              >
                {isLoading ? (
                  <LoaderCircle
                    size={18}
                    className="spin-icon"
                  />
                ) : (
                  <Send size={17} />
                )}
              </button>

            </div>

          </div>

          {/* FOOTER */}

          <div className="composer-footer">

            <p>
              <Sparkles size={12} />
              SolveX AI may make mistakes. Verify important information.
            </p>

            <span className="creator-credit">
              Created by <strong>Ankan Pal</strong>
            </span>

          </div>

        </div>

      </main>

      {/* VOICE CHAT WINDOW */}

      {showVoiceChat && (
        <VoiceChat
          onClose={() => setShowVoiceChat(false)}
        />
      )}

    </div>
  );
}

export default App;
