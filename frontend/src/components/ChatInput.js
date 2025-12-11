// src/components/ChatInput.js
import { useState, useRef } from "react";

export default function ChatInput({ sendMessage, sendTyping, stopTyping }) {
  const [text, setText] = useState("");
  const typingTimeout = useRef(null);

  const handleInput = (e) => {
    setText(e.target.value);

    sendTyping(); // start typing event

    // stop typing after 1 second of inactivity
    clearTimeout(typingTimeout.current);
    typingTimeout.current = setTimeout(() => {
      stopTyping();
    }, 1000);
  };

  const handleSend = () => {
    if (!text.trim()) return;

    sendMessage(text);
    setText("");
    stopTyping();
  };

  // ENTER key sends message
  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      handleSend();
    }
  };

  return (
    <div className="p-3 bg-gray-900 border-t border-gray-700 flex">
      <input
        className="flex-1 p-2 rounded bg-gray-700 text-white"
        placeholder="Type a message..."
        value={text}
        onChange={handleInput}
        onKeyDown={handleKeyDown}
      />

      <button
        onClick={handleSend}
        className="ml-2 px-4 py-2 bg-blue-500 text-white rounded"
      >
        Send
      </button>
    </div>
  );
}
