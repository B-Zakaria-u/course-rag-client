import React from 'react';
import { MessageSquare, Plus, Trash2, X } from 'lucide-react';

const ChatSidebar = ({ chats, currentChatId, onSelectChat, onNewChat, onDeleteChat, isOpen, onClose }) => {
    // Format date helper
    const formatDate = (dateString) => {
        if (!dateString) return '';
        const date = new Date(dateString);
        return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
    };

    return (
        <>
            {/* Mobile Overlay */}
            {isOpen && (
                <div
                    className="fixed inset-0 bg-black/50 backdrop-blur-sm z-20 md:hidden"
                    onClick={onClose}
                />
            )}

            {/* Sidebar Container */}
            <div className={`
                fixed md:relative inset-y-0 left-0 w-64 glass-panel border-r border-white/10 text-white transform transition-transform duration-300 ease-in-out z-30 flex flex-col
                ${isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
            `}>
                {/* Header */}
                <div className="p-4 border-b border-white/10 flex items-center justify-between">
                    <h2 className="font-semibold text-lg bg-clip-text text-transparent bg-gradient-to-r from-blue-200 to-white">Your Chats</h2>
                    <button onClick={onClose} className="md:hidden p-1 hover:bg-white/10 rounded">
                        <X size={20} />
                    </button>
                </div>

                {/* New Chat Button */}
                <div className="p-4">
                    <button
                        onClick={onNewChat}
                        className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-blue-600 to-purple-600 hover:scale-105 text-white py-2 px-4 rounded-lg transition-all shadow-lg"
                    >
                        <Plus size={20} />
                        New Chat
                    </button>
                </div>

                {/* Chat List */}
                <div className="flex-1 overflow-y-auto px-2">
                    {chats.length === 0 ? (
                        <div className="text-gray-400 text-center py-8 text-sm">
                            No chats yet
                        </div>
                    ) : (
                        <div className="space-y-1">
                            {chats.map(chat => (
                                <div
                                    key={chat.id}
                                    className={`
                                        group flex items-center justify-between p-3 rounded-lg cursor-pointer transition-all border border-transparent
                                        ${currentChatId === chat.id
                                            ? 'bg-white/10 border-white/10 shadow-lg'
                                            : 'hover:bg-white/5 hover:border-white/5'}
                                    `}
                                    onClick={() => {
                                        onSelectChat(chat.id);
                                        onClose(); // Close sidebar on mobile select
                                    }}
                                >
                                    <div className="flex items-center gap-3 min-w-0">
                                        <MessageSquare size={18} className={`shrink-0 ${currentChatId === chat.id ? 'text-blue-300' : 'text-gray-400'}`} />
                                        <div className="truncate text-sm">
                                            <div className="font-medium truncate text-gray-100">{chat.title || 'New Chat'}</div>
                                            <div className="text-xs text-gray-400">{formatDate(chat.createdAt)}</div>
                                        </div>
                                    </div>

                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            onDeleteChat(chat.id);
                                        }}
                                        className="opacity-0 group-hover:opacity-100 p-1.5 text-gray-400 hover:text-red-400 hover:bg-white/10 rounded transition-all"
                                    >
                                        <Trash2 size={14} />
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* User/Footer info */}
                <div className="p-4 border-t border-white/10 text-xs text-blue-200/50 text-center">
                    AI Course Assistant
                </div>
            </div>
        </>
    );
};

export default ChatSidebar;
