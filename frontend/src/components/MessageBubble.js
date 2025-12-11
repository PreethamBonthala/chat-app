import { useContext } from "react";
import { AuthContext } from "../context/AuthContext";

export default function MessageBubble({ msg, selectedUser }) {
  const { user } = useContext(AuthContext);

  const isMe = msg.senderId === user.id;

  return (
    <div
      className={`flex ${
        isMe ? "justify-end" : "justify-start"
      }`}
    >
      <div
        className={`p-3 rounded-xl max-w-xs ${
          isMe
            ? "bg-blue-600 text-white"
            : "bg-gray-700 text-white"
        }`}
      >
        {msg.content}
      </div>
    </div>
  );
}
