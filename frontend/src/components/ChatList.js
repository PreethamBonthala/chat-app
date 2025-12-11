import { useState, useEffect } from "react";
import API from "../utils/axiosInstance";

export default function ChatList({ setSelectedUser, onlineUsers }) {
  const [users, setUsers] = useState([]);

  useEffect(() => {
    async function fetchUsers() {
      try {
        const res = await API.get("/auth/users");
        setUsers(res.data);
      } catch (err) {
        console.error("FETCH USERS ERROR:", err);
      }
    }

    fetchUsers();
  }, []);

  return (
    <div className="w-1/4 bg-gray-800 p-4 border-r border-gray-700">
      <h2 className="text-xl mb-4">Chats</h2>

      {users.map((user) => (
        <div
          key={user.id}
          onClick={() => setSelectedUser(user)}
          className="p-3 flex items-center gap-3 hover:bg-gray-700 rounded cursor-pointer"
        >
            <span className={`h-3 w-3 rounded-full ${
      onlineUsers.includes(user.id) ? "bg-green-400" : "bg-gray-500"
    }`}
  ></span>
          <span>{user.username}</span>
        </div>
        
      ))}
    </div>
    
  );
}
