'use client';
import { useRouter } from 'next/navigation';
import React, { useState, useEffect, useRef } from 'react';
import { authFetch } from '@/lib/auth-client';
import { getSocket } from '@/lib/socket';

// Removed static mock conversations; data is now fetched from /api/messages

export default function Messages() {
  const router = useRouter();
  const [me, setMe] = useState<any>(null);
  const [conversations, setConversations] = useState<any[]>([]);
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);
  const [newMessage, setNewMessage] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  
  // Create a separate state for the filtered list to avoid overwriting the original data
  const [filteredConversations, setFilteredConversations] = useState<any[]>([]);

  // Find the currently active conversation from the filtered list
  const activeConversation = filteredConversations.find((conv) => conv.id === activeConversationId);

  // Load current user and conversations
  useEffect(() => {
    (async () => {
      try {
        const meRes = await authFetch('/api/users/me');
        const meData = meRes.ok ? await meRes.json() : null;
        setMe(meData);

        const convRes = await authFetch('/api/messages');
        const convs = convRes.ok ? await convRes.json() : [];
        const mapped = (convs || []).map((c: any) => {
          const other = meData && c.participantA?.id === meData.id ? c.participantB : c.participantA;
          const avatar = (()=>{ try{ const prefs = other?.preferencesJson ? (typeof other.preferencesJson === 'string' ? JSON.parse(other.preferencesJson) : other.preferencesJson) : null; if (prefs?.avatar) return prefs.avatar }catch{} return `https://placehold.co/40x40/3E92CC/FFFFFF?text=${(other?.fullName || 'U').substring(0,1).toUpperCase()}` })()
          return {
            id: c.id as string,
            otherUserId: other?.id,
            user: {
              name: other?.fullName || 'User',
              avatar,
              status: 'Active Now',
            },
            lastMessage: 'Tap to view',
            lastMessageTime: 'now',
            unread: false,
            messages: [],
          };
        });
        setConversations(mapped);
        setFilteredConversations(mapped);
        if (mapped.length > 0) setActiveConversationId(mapped[0].id);
      } catch {
        setConversations([]);
        setFilteredConversations([]);
      }
    })();
  }, []);

  // Socket.IO realtime hookup
  useEffect(() => {
    if (!me?.id) return;
    const s = getSocket(String(me.id));
    s.emit('join', String(me.id));
    const onNew = ({ conversationId, message }: any) => {
      setConversations((prev) => {
        const updated = prev.map((c) => (
          c.id === conversationId
            ? { ...c, messages: [...c.messages, { id: message.id, text: message.text, time: new Date(message.createdAt).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }), sender: message.senderId === me?.id ? 'You' : 'Other' }] }
            : c
        ))
        return updated
      })
      setFilteredConversations((prev) => prev.map((c) => (
        c.id === conversationId
          ? { ...c, messages: [...c.messages, { id: message.id, text: message.text, time: new Date(message.createdAt).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }), sender: message.senderId === me?.id ? 'You' : 'Other' }] }
          : c
      )))
      setTimeout(scrollToBottom, 50)
    }
    s.on('message:new', onNew)
    return () => { s.off('message:new', onNew) }
  }, [me?.id])

  // Effect to filter conversations whenever searchTerm changes
  useEffect(() => {
    if (searchTerm === '') {
      // If the search term is empty, show all conversations
      setFilteredConversations(conversations);
    } else {
      // Filter the conversations array based on the search term
      const results = conversations.filter((conv) => (conv.user?.name || '').toLowerCase().includes(searchTerm.toLowerCase()));
      // Update the state with the filtered results
      setFilteredConversations(results);
    }
  }, [searchTerm, conversations]);

  // Load messages for active conversation
  useEffect(() => {
    (async () => {
      if (!activeConversationId) return;
      const conv = conversations.find((c) => c.id === activeConversationId);
      if (!conv || !conv.otherUserId) return;
      const res = await authFetch(`/api/messages?withUserId=${encodeURIComponent(conv.otherUserId)}`);
      if (!res.ok) return;
      const data = await res.json();
      const messages = (data?.messages || []).map((m: any) => ({
        id: m.id,
        text: m.text,
        time: new Date(m.createdAt).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
        sender: m.senderId === me?.id ? 'You' : 'Other',
      }));
      const updated = conversations.map((c) => (c.id === activeConversationId ? { ...c, messages } : c));
      setConversations(updated);
      setFilteredConversations((prev) => prev.map((c) => (c.id === activeConversationId ? { ...c, messages } : c)));
    })();
  }, [activeConversationId]);

  const containerRef:any = useRef(null);
  const scrollToBottom = () => {
    if (containerRef.current) {
      containerRef.current.scrollTo({
        top: containerRef.current.scrollHeight,
        behavior: 'smooth',
      });
    }
  };
  const handleSendMessage = async (e:any) => {
    e.preventDefault();
    scrollToBottom();
    if (!activeConversationId || newMessage.trim() === '') return;
    const conv = conversations.find((c) => c.id === activeConversationId);
    if (!conv) return;
    const res = await authFetch('/api/messages/send', {
      method: 'POST',
      body: JSON.stringify({ conversationId: activeConversationId, text: newMessage.trim() }),
    });
    if (!res.ok) return;
    const msg = await res.json();
    const appended = conversations.map((c) =>
      (c.id === activeConversationId)
        ? { ...c, messages: [...c.messages, { id: msg.id, text: msg.text, time: new Date(msg.createdAt).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }), sender: 'You' }] }
        : c
    );
    setConversations(appended);
    setFilteredConversations((prev) => prev.map((c) => (c.id === activeConversationId ? { ...c, messages: appended.find((x)=>x.id===c.id)?.messages || c.messages } : c)));
    setNewMessage('');
    setTimeout(scrollToBottom, 100);
  };
  
  // Handle search input changes
  const handleSearchChange = (event:any) => {
    setSearchTerm(event.target.value);
  };
  
  return (
    <>
      <div className="w-full max-w-6xl mx-auto px-6 mb-4">
        <div className="flex min-h-screen font-sans antialiased">
          <div className="flex-1 max-w-7xl mx-auto flex">
            {/* Left Sidebar - Chat List */}
            <div className="w-1/3 bg-white p-2 flex flex-col" style={{height: '100vh'}}>
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold">Chat</h2>
                {/* <button className="flex items-center gap-1 text-purple-600 font-semibold text-sm rounded-full py-2 px-4 border border-purple-600 hover:bg-purple-50 transition-colors">
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="12" y1="5" x2="12" y2="19"></line>
                    <line x1="5" y1="12" x2="19" y2="12"></line>
                  </svg>
                  Compose
                </button> */}
              </div>
              <div className="relative mb-6">
                <input
                  type="text"
                  placeholder="Search"
                  className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-purple-500"
                  value={searchTerm}
                  onChange={handleSearchChange}
                />
                <svg className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="11" cy="11" r="8"></circle>
                  <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                </svg>
              </div>
              <div className="flex-1 overflow-y-auto space-y-4 pr-2 hide-scrollbar">
                {filteredConversations.map((conv) => (
                  <div
                    key={conv.id}
                    onClick={() => setActiveConversationId(conv.id)}
                    className={`flex items-center gap-4 p-3 rounded-xl cursor-pointer transition-colors ${
                      conv.id === activeConversationId
                        ? 'selected-chat'
                        : 'hover:bg-gray-50'
                    }`}
                  >
                    <div className="relative">
                      <img
                        src={conv.user.avatar}
                        className="w-10 h-10 rounded-full object-cover"
                      />
                      {conv.unread && (
                        <span className="absolute bottom-0 right-0 w-2 h-2 bg-blue-500 rounded-full border-2 border-white"></span>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-gray-800 truncate">
                        {conv.user.name}
                      </p>
                      <p className="lastmsg text-sm truncate">
                        {conv.lastMessage}
                      </p>
                    </div>
                    <div className="flex-shrink-0 text-right">
                      <span className="lastmsg text-xs">
                        {conv.lastMessageTime}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right Content - Chat Window */}
            <div className="w-2/3 bg-white shadow-lg p-6 flex flex-col hide-scrollbar" style={{height: '100vh'}}>
              {activeConversation ? (
                <>
                  {/* Chat Header */}
                  <div className="flex items-center justify-between border-b pb-4 mb-4">
                    <div className="flex items-center gap-4">
                      <img
                        src={activeConversation.user.avatar}
                        alt={activeConversation.user.name}
                        className="w-12 h-12 rounded-full object-cover"
                      />
                      <div>
                        <h3 className="text-lg font-bold">{activeConversation.user.name}</h3>
                        <p className="text-sm text-gray-500">{activeConversation.user.status}</p>
                      </div>
                    </div>
                    <div className="text-gray-400 cursor-pointer">
                      <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <circle cx="12" cy="12" r="1"></circle>
                        <circle cx="19" cy="12" r="1"></circle>
                        <circle cx="5" cy="12" r="1"></circle>
                      </svg>
                    </div>
                  </div>

                  {/* Message List */}
                  <div ref={containerRef} className="flex-1 overflow-y-auto space-y-4 px-2 hide-scrollbar" style={{height: '100vh'}}>
                    {/* Date Separator */}
                    <div className="text-center text-gray-400 text-xs my-4 sticky top-0 bg-white py-2 z-10">Today</div>
                    {activeConversation.messages.map((message) => (
                      <div
                        key={message.id}
                        className={`flex items-end gap-3 ${
                          message.sender === 'You' ? 'justify-end' : 'justify-start'
                        }`}
                      >
                        {message.sender !== 'You' && (
                          <img
                            src={activeConversation.user.avatar}
                            alt={activeConversation.user.name}
                            className="w-8 h-8 rounded-full object-cover"
                          />
                        )}
                        <div
                          className={`max-w-xs p-3 rounded-2xl ${
                            message.sender === 'You'
                              ? 'bg-blue-500 text-white rounded-br-none'
                              : 'bg-purple-100 text-gray-800 rounded-bl-none'
                          }`}
                        >
                          <p className="text-sm">{message.text}</p>
                          <span
                            className={`text-xs block mt-1 ${
                              message.sender === 'You' ? 'text-blue-200' : 'text-gray-500'
                            }`}
                          >
                            {message.time}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Message Input */}
                  <form onSubmit={handleSendMessage} className="mt-4 flex items-center gap-3 border-t pt-4">
                    <div>
                      <img src="/images/chat-pencil.png" alt="" />
                    </div>
                    <input
                      type="text"
                      value={newMessage}
                      onChange={(e) => setNewMessage(e.target.value)}
                      placeholder="Type your message"
                      className="chat-send-input"
                    />
                    <button
                      type="submit"
                      className="chat-send-btn flex items-center justify-center transition-colors"
                    >
                      <span className="font-bold mr-2 hidden sm:inline">Send</span>
                      <img src="/images/send.png" alt="" />
                    </button>
                  </form>
                </>
              ) : (
                <div className="flex-1 flex items-center justify-center text-gray-500">
                  Select a conversation to start chatting.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
