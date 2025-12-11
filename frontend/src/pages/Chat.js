import { useEffect, useState, useRef, useContext } from "react";
import io from "socket.io-client";
import API from "../utils/axiosInstance";
import ChatWindow from "../components/ChatWindow";
import { AuthContext } from "../context/AuthContext";

export default function Chat() {
  const { user } = useContext(AuthContext);

  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [messages, setMessages] = useState([]);
  const [isTyping, setIsTyping] = useState(false);

  const socket = useRef(null);

  /* -----------------------
     CONNECT SOCKET ONCE
  ------------------------ */
  useEffect(() => {
    socket.current = io("http://localhost:5001");

    // Join personal room (for delivered/seen updates)
    socket.current.emit("join", user.id);

    return () => socket.current.disconnect();
  }, [user.id]);

  /* -----------------------
     LOAD USERS
  ------------------------ */
  useEffect(() => {
    const loadUsers = async () => {
      const res = await API.get("/auth/users");
      setUsers(res.data.filter((u) => u.id !== user.id));
    };
    loadUsers();
  }, [user.id]);

  /* -----------------------
     SWITCHING CHAT
  ------------------------ */
  useEffect(() => {
    if (!selectedUser || !socket.current) return;

    setMessages([]); // clear old messages

    socket.current.emit("joinRoom", {
      userId: user.id,
      otherUserId: selectedUser.id,
    });

    // Mark previous messages as seen
    socket.current.emit("markSeen", {
      userId: user.id,
      otherUserId: selectedUser.id,
    });
  }, [selectedUser, user.id]);

  /* -----------------------
     SOCKET EVENT LISTENERS
  ------------------------ */
  useEffect(() => {
    if (!socket.current) return;

    /* Incoming messages */
    socket.current.on("receiveMessage", (msg) => {
      // Only show messages for the active chat
      if (
        msg.senderId === selectedUser?.id ||
        msg.receiverId === selectedUser?.id
      ) {
        setMessages((prev) => [...prev, msg]);
      }
    });

    /* Confirmation to sender */
    socket.current.on("messageSent", (msg) => {
      if (msg.receiverId === selectedUser?.id) {
        setMessages((prev) => [...prev, msg]);
      }
    });

    /* Delivered updates */
    socket.current.on("messagesDelivered", ({ senderId, receiverId }) => {
  setMessages(prev =>
    prev.map(m =>
      m.senderId === senderId && m.receiverId === receiverId && m.status === "sent"
        ? { ...m, status: "delivered" }
        : m
    )
  );
});

    /* Seen updates */
    socket.current.on("messagesSeen", ({ senderId, receiverId }) => {
  setMessages(prev =>
    prev.map(m =>
      m.senderId === senderId && m.receiverId === receiverId
        ? { ...m, status: "seen" }
        : m
    )
  );
});

    /* Typing */
    socket.current.on("typing", ({ senderId }) => {
      if (senderId === selectedUser?.id) setIsTyping(true);
    });

    socket.current.on("stopTyping", ({ senderId }) => {
      if (senderId === selectedUser?.id) setIsTyping(false);
    });

    return () => {
      socket.current.off("receiveMessage");
      socket.current.off("messageSent");
      socket.current.off("messagesDelivered");
      socket.current.off("messagesSeen");
      socket.current.off("typing");
      socket.current.off("stopTyping");
    };
  }, [selectedUser]);

  /* -----------------------
     SEND MESSAGE
  ------------------------ */
  const sendMessage = (content) => {
    if (!selectedUser) return;

    socket.current.emit("sendMessage", {
      senderId: user.id,
      receiverId: selectedUser.id,
      content,
    });
  };

  /* -----------------------
     TYPING HANDLERS
  ------------------------ */
  const sendTyping = () => {
    if (!selectedUser) return;
    socket.current.emit("typing", {
      senderId: user.id,
      receiverId: selectedUser.id,
    });
  };

  const stopTyping = () => {
    if (!selectedUser) return;
    socket.current.emit("stopTyping", {
      senderId: user.id,
      receiverId: selectedUser.id,
    });
  };

  return (
    <div className="flex h-screen">
      {/* USER LIST */}
      <div className="w-1/4 bg-gray-900 p-4 text-white overflow-y-auto">
        <h2 className="text-xl font-bold mb-4">Users</h2>

        {users.map((u) => (
          <div
            key={u.id}
            className="p-3 bg-gray-800 rounded mb-2 cursor-pointer hover:bg-gray-700"
            onClick={() => setSelectedUser(u)}
          >
            {u.username}
          </div>
        ))}
      </div>

      {/* CHAT WINDOW */}
      <div className="flex-1 flex flex-col">
        {selectedUser ? (
          <ChatWindow
            selectedUser={selectedUser}
            loggedInUser={user}
            messages={messages}
            sendMessage={sendMessage}
            sendTyping={sendTyping}
            stopTyping={stopTyping}
            isTyping={isTyping}
            currentUser={user}
          />
        ) : (
          <div className="flex-1 flex items-center justify-center text-gray-400">
            Select a user to start chatting
          </div>
        )}
      </div>
    </div>
  );
}
