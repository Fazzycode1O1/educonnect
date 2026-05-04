import { useState, useEffect, useRef, useCallback } from 'react';
import DashboardLayout from '../layouts/DashboardLayout';
import Loader from '../components/Loader';
import ErrorMessage from '../components/ErrorMessage';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { getSocket } from '../services/socket';

const fmt = (ts) => {
  if (!ts) return '';
  const d = new Date(ts);
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
};

export default function Chat() {
  const { user } = useAuth();
  const [communities, setCommunities] = useState([]);
  const [activeRoom, setActiveRoom] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loadingRooms, setLoadingRooms] = useState(true);
  const [loadingMsgs, setLoadingMsgs] = useState(false);
  const [roomsError, setRoomsError] = useState('');
  const [typingUsers, setTypingUsers] = useState([]);
  const bottomRef = useRef(null);
  const typingTimer = useRef(null);
  const prevRoomRef = useRef(null);

  // Load communities as rooms
  useEffect(() => {
    api.get('/communities')
      .then((r) => {
        setCommunities(r.data.communities);
        if (r.data.communities.length > 0) setActiveRoom(r.data.communities[0]);
      })
      .catch((err) => setRoomsError(err.message || 'Failed to load rooms.'))
      .finally(() => setLoadingRooms(false));
  }, []);

  // Join/leave room + fetch history when active room changes
  useEffect(() => {
    if (!activeRoom) return;
    const socket = getSocket();
    const roomId = activeRoom._id;

    // Leave previous room
    if (prevRoomRef.current && prevRoomRef.current !== roomId) {
      socket?.emit('leaveRoom', prevRoomRef.current);
    }
    prevRoomRef.current = roomId;

    // Fetch message history
    setLoadingMsgs(true);
    setMessages([]);
    setTypingUsers([]);
    api.get(`/messages/${roomId}`)
      .then((r) => setMessages(r.data.messages))
      .catch(() => setMessages([]))
      .finally(() => setLoadingMsgs(false));

    // Join socket room
    socket?.emit('joinRoom', roomId);
  }, [activeRoom]);

  // Register socket event listeners once
  useEffect(() => {
    const socket = getSocket();
    if (!socket) return;

    const onMessage = (msg) => {
      setMessages((prev) => {
        // Avoid duplicates if sender is self (server echoes back)
        if (prev.some((m) => m._id === msg._id)) return prev;
        return [...prev, msg];
      });
      setTypingUsers((prev) => prev.filter((n) => n !== msg.senderId?.name));
    };

    const onTyping = ({ userId }) => {
      if (userId === user?._id) return;
      setTypingUsers((prev) => prev.includes(userId) ? prev : [...prev, userId]);
    };

    const onStopTyping = ({ userId }) => {
      setTypingUsers((prev) => prev.filter((id) => id !== userId));
    };

    socket.on('receiveMessage', onMessage);
    socket.on('typing', onTyping);
    socket.on('stopTyping', onStopTyping);

    return () => {
      socket.off('receiveMessage', onMessage);
      socket.off('typing', onTyping);
      socket.off('stopTyping', onStopTyping);
    };
  }, [user?._id]);

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, typingUsers]);

  const handleInputChange = (e) => {
    setInput(e.target.value);
    const socket = getSocket();
    if (!socket || !activeRoom) return;

    socket.emit('typing', { roomId: activeRoom._id });
    clearTimeout(typingTimer.current);
    typingTimer.current = setTimeout(() => {
      socket.emit('stopTyping', { roomId: activeRoom._id });
    }, 1500);
  };

  const handleSend = (e) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || !activeRoom) return;

    const socket = getSocket();
    if (!socket?.connected) {
      alert('Not connected to chat server. Please refresh.');
      return;
    }

    socket.emit('sendMessage', { roomId: activeRoom._id, content: trimmed });
    socket.emit('stopTyping', { roomId: activeRoom._id });
    clearTimeout(typingTimer.current);
    setInput('');
  };

  const switchRoom = useCallback((community) => {
    if (activeRoom?._id === community._id) return;
    setActiveRoom(community);
  }, [activeRoom]);

  return (
    <DashboardLayout>
      <h1 className="text-2xl font-bold text-gray-800 mb-4">Study Groups</h1>

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden flex h-[calc(100vh-220px)]">

        {/* Rooms sidebar */}
        <aside className="w-56 border-r border-gray-200 flex flex-col shrink-0">
          <div className="p-3 border-b border-gray-100">
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide">Rooms</p>
          </div>
          <div className="overflow-y-auto flex-1">
            {loadingRooms && <div className="p-4 text-xs text-gray-400">Loading…</div>}
            {roomsError && <div className="p-3 text-xs text-red-500">{roomsError}</div>}
            {communities.map((c) => (
              <button key={c._id} onClick={() => switchRoom(c)}
                className={`w-full text-left px-4 py-3 text-sm transition-colors ${activeRoom?._id === c._id ? 'bg-blue-50 text-blue-700 font-medium' : 'text-gray-700 hover:bg-gray-50'}`}>
                <p className="font-medium truncate">{c.name}</p>
                <p className="text-xs text-gray-400">{c.courseCode}</p>
              </button>
            ))}
            {!loadingRooms && communities.length === 0 && (
              <p className="p-4 text-xs text-gray-400">No communities yet.</p>
            )}
          </div>
        </aside>

        {/* Chat area */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Room header */}
          <div className="px-4 py-3 border-b border-gray-200 shrink-0">
            {activeRoom ? (
              <>
                <p className="font-semibold text-gray-800">{activeRoom.name}</p>
                <p className="text-xs text-gray-400">{activeRoom.courseCode} · {activeRoom.members?.length || 0} members</p>
              </>
            ) : (
              <p className="text-sm text-gray-400">Select a room</p>
            )}
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {loadingMsgs && <Loader />}
            {!loadingMsgs && messages.length === 0 && (
              <p className="text-center text-sm text-gray-400 mt-10">No messages yet. Start the conversation!</p>
            )}
            {messages.map((m) => {
              const isOwn = (m.senderId?._id || m.senderId) === user?._id;
              return (
                <div key={m._id} className={`flex items-start gap-3 ${isOwn ? 'flex-row-reverse' : ''}`}>
                  <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white text-xs font-bold shrink-0">
                    {m.senderId?.name?.[0]?.toUpperCase() || '?'}
                  </div>
                  <div className={`max-w-[70%] ${isOwn ? 'items-end' : 'items-start'} flex flex-col`}>
                    <div className="flex items-baseline gap-2 mb-0.5">
                      {!isOwn && <span className="text-xs font-medium text-gray-700">{m.senderId?.name}</span>}
                      <span className="text-xs text-gray-400">{fmt(m.timestamp)}</span>
                    </div>
                    <div className={`px-3 py-2 rounded-xl text-sm ${isOwn ? 'bg-blue-600 text-white rounded-tr-none' : 'bg-gray-100 text-gray-800 rounded-tl-none'}`}>
                      {m.content}
                    </div>
                  </div>
                </div>
              );
            })}

            {/* Typing indicator */}
            {typingUsers.length > 0 && (
              <div className="flex items-center gap-2 text-xs text-gray-400">
                <div className="flex gap-0.5">
                  <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                  <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                  <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
                someone is typing…
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Input */}
          <form onSubmit={handleSend} className="p-3 border-t border-gray-200 flex gap-2 shrink-0">
            <input value={input} onChange={handleInputChange}
              placeholder={activeRoom ? `Message ${activeRoom.name}…` : 'Select a room first'}
              disabled={!activeRoom}
              className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-50" />
            <button type="submit" disabled={!input.trim() || !activeRoom}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-blue-700 disabled:opacity-50">
              Send
            </button>
          </form>
        </div>
      </div>
    </DashboardLayout>
  );
}
