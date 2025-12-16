import React, { useState, useRef, useEffect } from "react";
import logoImg from "./assets/nec1.jpg";
import { Send, Sparkles, MessageCircle, Zap } from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { atomDark } from "react-syntax-highlighter/dist/esm/styles/prism";

export default function NECChatbot() {
  const [messages, setMessages] = useState([
    {
      type: "bot",
      text: "Hello! I'm the NEC College Assistant. How can I help you today?",
    },
  ]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);
  const [logoPresent, setLogoPresent] = useState(true);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  /* ================================
     SEND MESSAGE TO BACKEND
  ================================ */
  const handleSend = async () => {
    if (!input.trim()) return;

    const userMessage = { type: "user", text: input };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsTyping(true);

    try {
      const res = await fetch("http://localhost:3000/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          prompt: input,
          history: messages.map((m) => ({
            role: m.type === "user" ? "user" : "assistant",
            content: m.text,
          })),
        }),
      });

      const data = await res.json();

      setMessages((prev) => [
        ...prev,
        { type: "bot", text: data.response },
      ]);
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        {
          type: "bot",
          text: "⚠️ Server error. Please try again later.",
        },
      ]);
    }

    setIsTyping(false);
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 via-indigo-900 to-purple-900 flex items-center justify-center p-2">
      <div className="w-full max-w-5xl h-screen md:h-[90vh] bg-white rounded-xl shadow-2xl flex flex-col overflow-hidden">

        {/* HEADER */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-4 flex items-center gap-4">
          <div className="w-14 h-14 bg-white rounded-full flex items-center justify-center overflow-hidden">
            {logoPresent ? (
              <img
                src={logoImg}
                alt="NEC Logo"
                onError={() => setLogoPresent(false)}
                className="w-12 h-12 object-contain"
              />
            ) : (
              <span className="font-bold text-blue-600">NEC</span>
            )}
          </div>
          <div>
            <h1 className="text-white font-bold text-xl">
              NEC College Assistant
            </h1>
            <p className="text-blue-100 text-sm flex items-center gap-1">
              <span className="w-2 h-2 bg-green-400 rounded-full"></span>
              Online
            </p>
          </div>
        </div>

        {/* CHAT AREA */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
          {messages.map((msg, i) => (
            <div
              key={i}
              className={`flex ${
                msg.type === "user" ? "justify-end" : "justify-start"
              }`}
            >
              <div
                className={`max-w-[75%] px-4 py-3 rounded-xl shadow ${
                  msg.type === "user"
                    ? "bg-blue-600 text-white"
                    : "bg-white border"
                }`}
              >
                <div className="text-sm leading-relaxed">
                  <ReactMarkdown
                  remarkPlugins={[remarkGfm]}
                             components={{
                                code(props) {
                                  const { node, className, children, ...rest } = props;
                                  const match = /language-(\w+)/.exec(className || "");
                                  return match ? (
                                    <SyntaxHighlighter
                                      {...rest}
                                      PreTag="div"
                                      children={String(children)}
                                      language={match[1]}
                                      style={atomDark}
                                    >
                                      
                                    </SyntaxHighlighter>
                                  ) : (
                                    <code className={className} {...rest}>
                                      {children}
                                    </code>
                                  );
                                },
                              }} >
                      {msg.text}
                  </ReactMarkdown>
                </div>

              </div>
            </div>
          ))}

          {isTyping && (
            <div className="flex gap-2">
              <div className="bg-white px-4 py-3 rounded-xl border">
                <div className="flex gap-1">
                  <span className="w-2 h-2 bg-blue-600 rounded-full animate-bounce"></span>
                  <span className="w-2 h-2 bg-blue-600 rounded-full animate-bounce delay-150"></span>
                  <span className="w-2 h-2 bg-blue-600 rounded-full animate-bounce delay-300"></span>
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* INPUT AREA */}
        <div className="p-4 border-t bg-white">
          <div className="flex gap-3">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Ask about NEC College..."
              className="flex-1 border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
            <button
              onClick={handleSend}
              className="bg-blue-600 hover:bg-blue-700 text-white px-5 rounded-lg flex items-center gap-2"
            >
              <Send size={18} />
              Send
            </button>
          </div>

          <div className="flex justify-center gap-3 text-xs text-gray-500 mt-2">
            <span className="flex items-center gap-1">
              <MessageCircle size={12} /> Admissions
            </span>
            <span>•</span>
            <span className="flex items-center gap-1">
              <Zap size={12} /> Programs
            </span>
            <span>•</span>
            <span className="flex items-center gap-1">
              <Sparkles size={12} /> Campus
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
