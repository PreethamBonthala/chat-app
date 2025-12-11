import { useEffect, useRef } from "react";
import ChatInput from "./ChatInput";

export default function ChatWindow({
  selectedUser,
  messages,
  sendMessage,
  sendTyping,
  stopTyping,
  isTyping,
  loggedInUser,
  currentUser,
}) {
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  return (
    <div className="flex flex-col flex-1 bg-gray-800">
      {/* Header */}
      <div className="p-4 bg-blue-500 flex items-center">
        <h2 className="text-lg font-bold">{selectedUser.username}</h2>
        <span className="ml-auto text-white text-sm">
          Logged in as: {loggedInUser.username}
        </span>
      </div>

      {/* Messages */}
      <div className="flex-1 p-4 space-y-3 overflow-y-auto">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`p-2 max-w-xs rounded-lg ${
              msg.senderId === currentUser.id
                ? "bg-blue-600 text-white self-end ml-auto"
                : "bg-gray-700 text-white self-start"
            }`}
          >
            {msg.content}

            {/* STATUS ICONS */}
            {msg.senderId === currentUser.id && (
              <div className="text-right text-xs mt-1 opacity-70">
                {msg.status === "sent" && "✓"}
                {msg.status === "delivered" && "✓✓"}
                {msg.status === "seen" && (
                  <span className="text-blue-400">✓✓</span>
                )}
              </div>
            )}
          </div>
        ))}

        {isTyping && (
          <div className="italic text-gray-300">{selectedUser.username} is typing...</div>
        )}

        <div ref={bottomRef}></div>
      </div>

      {/* Input */}
      <ChatInput
        sendMessage={sendMessage}
        sendTyping={sendTyping}
        stopTyping={stopTyping}
      />
    </div>
  );
}
