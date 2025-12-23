import React, { useState, useRef, useEffect } from 'react';
import { Send, Sparkles, StopCircle, Edit2, Save, X, Globe, Database } from 'lucide-react';
import { sendQuery, getChatHistory, updateChatTitle } from '../services/api';
import MessageBubble from './MessageBubble';

const ChatInterface = ({ chatId, initialTitle, onTitleChange }) => {
    const [query, setQuery] = useState('');
    const [messages, setMessages] = useState([]);
    const [loading, setLoading] = useState(false);
    const [historyLoading, setHistoryLoading] = useState(false);
    const [isEditing, setIsEditing] = useState(false);

    // Title editing state
    const [title, setTitle] = useState(initialTitle || 'Course Chat');
    const [isEditingTitle, setIsEditingTitle] = useState(false);
    const [newTitle, setNewTitle] = useState('');

    // Search Mode: 'LOCAL' | 'WEB'
    const [searchMode, setSearchMode] = useState('LOCAL');

    const bottomRef = useRef(null);
    const abortControllerRef = useRef(null);

    // Update title when prop changes
    useEffect(() => {
        if (initialTitle) {
            setTitle(initialTitle);
        } else {
            setTitle('Course Chat');
        }
    }, [initialTitle]);

    // load history when chatId changes
    useEffect(() => {
        if (chatId) {
            loadHistory(chatId);
            setIsEditingTitle(false); // Reset editing state on chat switch
        } else {
            setMessages([
                { role: 'assistant', text: 'Hello! I am your course assistant. Select a chat or create a new one to start.' }
            ]);
            setTitle('Course Chat');
        }
    }, [chatId]);

    const loadHistory = async (id) => {
        setHistoryLoading(true);
        try {
            const history = await getChatHistory(id);
            // Convert DB messages to UI format
            const uiMessages = history.map(msg => ({
                role: msg.type === 'USER' ? 'user' : 'assistant',
                text: msg.content,
                sources: [] // History typically doesn't store sources in this simple model yet, or we need to fetch them
            }));

            if (uiMessages.length === 0) {
                setMessages([{ role: 'assistant', text: 'Hello! Ask me anything about your course materials.' }]);
            } else {
                setMessages(uiMessages);
            }
        } catch (error) {
            console.error("Failed to load history", error);
            setMessages([{ role: 'assistant', text: 'Failed to load chat history.' }]);
        } finally {
            setHistoryLoading(false);
        }
    };

    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const handleStop = () => {
        if (abortControllerRef.current) {
            abortControllerRef.current.abort();
            abortControllerRef.current = null;
            setLoading(false);
            setMessages(prev => [...prev, {
                role: 'assistant',
                text: 'Response generation stopped.',
                sources: []
            }]);
        }
    };

    const handleModify = () => {
        // Find the last user message
        const lastUserMessageIndex = messages.findLastIndex(msg => msg.role === 'user');
        if (lastUserMessageIndex !== -1) {
            const lastUserMessage = messages[lastUserMessageIndex];
            setQuery(lastUserMessage.text);
            setIsEditing(true);
            setMessages(prev => prev.slice(0, lastUserMessageIndex));
        }
    };

    const handleStartTitleEdit = () => {
        setNewTitle(title);
        setIsEditingTitle(true);
    };

    const handleSaveTitle = async () => {
        if (!newTitle.trim() || newTitle === title) {
            setIsEditingTitle(false);
            return;
        }

        try {
            await updateChatTitle(chatId, newTitle);
            setTitle(newTitle);
            setIsEditingTitle(false);
            if (onTitleChange) {
                onTitleChange(chatId, newTitle);
            }
        } catch (error) {
            console.error("Failed to update title", error);
            // Optionally show error toast
        }
    };

    const handleCancelTitleEdit = () => {
        setIsEditingTitle(false);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!query.trim() || loading || !chatId) return;

        const userText = query;
        setQuery('');
        setIsEditing(false);
        setMessages(prev => [...prev, { role: 'user', text: userText }]);
        setLoading(true);

        // Create abort controller for this request
        abortControllerRef.current = new AbortController();

        try {
            // Updated to pass chatId and searchMode
            const response = await sendQuery(chatId, userText, searchMode, abortControllerRef.current.signal);
            // Response now contains { answer, sources }
            setMessages(prev => [...prev, {
                role: 'assistant',
                text: response.answer,
                sources: response.sources || []
            }]);
        } catch (error) {
            if (error.name === 'AbortError') {
                console.log('Request was cancelled');
            } else {
                console.error('Chat error:', error);
                setMessages(prev => [...prev, { role: 'assistant', text: 'Sorry, I encountered an error connecting to the server.' }]);
            }
        } finally {
            setLoading(false);
            abortControllerRef.current = null;
        }
    };

    // Check if there's a user message to modify
    const hasUserMessage = messages.some(msg => msg.role === 'user');

    if (!chatId) {
        return (
            <div className="flex flex-col h-full items-center justify-center text-blue-200/50 glass-panel rounded-xl">
                <Sparkles size={48} className="mb-4 text-purple-400" />
                <p>Select a chat or start a new conversation</p>
            </div>
        );
    }

    return (
        <div className="flex flex-col h-full glass-panel rounded-xl overflow-hidden text-white">
            {/* Header */}
            <div className="p-4 border-b border-white/10 flex items-center justify-between backdrop-blur-md">
                <div className="flex items-center gap-2 flex-1 min-w-0 mr-4">
                    <Sparkles className="text-purple-400 shrink-0" size={20} />

                    {isEditingTitle ? (
                        <div className="flex items-center gap-2 flex-1">
                            <input
                                type="text"
                                value={newTitle}
                                onChange={(e) => setNewTitle(e.target.value)}
                                className="flex-1 px-2 py-1 text-sm bg-white/10 border border-blue-400/30 rounded focus:outline-none focus:ring-1 focus:ring-blue-500 text-white"
                                autoFocus
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') handleSaveTitle();
                                    if (e.key === 'Escape') handleCancelTitleEdit();
                                }}
                            />
                            <button onClick={handleSaveTitle} className="p-1 text-green-400 hover:bg-green-500/20 rounded transition-colors">
                                <Save size={16} />
                            </button>
                            <button onClick={handleCancelTitleEdit} className="p-1 text-red-400 hover:bg-red-500/20 rounded transition-colors">
                                <X size={16} />
                            </button>
                        </div>
                    ) : (
                        <div className="flex items-center gap-2 group cursor-pointer" onClick={handleStartTitleEdit}>
                            <h2 className="font-semibold text-white truncate" title="Click to rename">
                                {title}
                            </h2>
                            <Edit2 size={12} className="text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                        </div>
                    )}
                </div>

                <div className="flex gap-2 shrink-0">
                    {loading && (
                        <button
                            onClick={handleStop}
                            className="flex items-center gap-1 px-3 py-1.5 text-sm bg-red-500/10 text-red-400 border border-red-500/20 rounded-lg hover:bg-red-500/20 transition-colors"
                        >
                            <StopCircle size={16} />
                            Stop
                        </button>
                    )}
                    {!loading && hasUserMessage && (
                        <button
                            onClick={handleModify}
                            className="flex items-center gap-1 px-3 py-1.5 text-sm bg-blue-500/10 text-blue-400 border border-blue-500/20 rounded-lg hover:bg-blue-500/20 transition-colors"
                        >
                            <Edit2 size={16} />
                            Modify
                        </button>
                    )}
                </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto min-h-0 bg-transparent">
                {historyLoading ? (
                    <div className="flex items-center justify-center h-full text-blue-200/50">Loading history...</div>
                ) : (
                    <>
                        <div className="p-4 space-y-4">
                            {messages.map((msg, idx) => (
                                <MessageBubble key={idx} role={msg.role} text={msg.text} sources={msg.sources} />
                            ))}
                            {loading && (
                                <div className="flex p-4 rounded-xl bg-white/5 border border-white/10 w-fit">
                                    <div className="flex gap-2 items-center text-blue-200 text-sm">
                                        <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" />
                                        <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce [animation-delay:0.2s]" />
                                        <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce [animation-delay:0.4s]" />
                                        Thinking...
                                    </div>
                                </div>
                            )}
                        </div>
                        <div ref={bottomRef} />
                    </>
                )}
            </div>

            {/* Input */}
            <div className="p-4 border-t border-white/10 bg-black/20 backdrop-blur-sm">
                {isEditing && (
                    <div className="mb-2 text-xs text-blue-400 flex items-center gap-1">
                        <Edit2 size={12} />
                        Editing your last message
                    </div>
                )}

                {/* Search Mode Toggle */}
                <div className="flex justify-center mb-2">
                    <div className="bg-black/40 p-1 rounded-lg flex items-center gap-1">
                        <button
                            onClick={() => setSearchMode('LOCAL')}
                            className={`flex items-center gap-1 px-3 py-1 rounded-md text-xs font-medium transition-all ${searchMode === 'LOCAL' ? 'bg-blue-600 text-white shadow-lg' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}
                        >
                            <Database size={12} />
                            Documents
                        </button>
                        <button
                            onClick={() => setSearchMode('WEB')}
                            className={`flex items-center gap-1 px-3 py-1 rounded-md text-xs font-medium transition-all ${searchMode === 'WEB' ? 'bg-purple-600 text-white shadow-lg' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}
                        >
                            <Globe size={12} />
                            Web Search
                        </button>
                    </div>
                </div>

                <form onSubmit={handleSubmit} className="relative group">
                    <input
                        type="text"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder={searchMode === 'WEB' ? "Search the web..." : "Ask your documents..."}
                        className="w-full pl-4 pr-12 py-3 glass-input rounded-xl focus:outline-none transition-all shadow-lg placeholder-white/30"
                    />
                    <button
                        type="submit"
                        disabled={!query.trim() || loading}
                        className={`absolute right-2 top-2 p-1.5 text-white rounded-lg hover:scale-105 disabled:opacity-50 disabled:hover:scale-100 transition-all shadow-lg ${searchMode === 'WEB' ? 'bg-gradient-to-tr from-purple-600 to-pink-600' : 'bg-gradient-to-tr from-blue-600 to-purple-600'}`}
                    >
                        <Send size={18} />
                    </button>
                </form>
            </div>
        </div>
    );
};

export default ChatInterface;
