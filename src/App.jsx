import React, { useState, useEffect } from 'react';
import { BookOpen, Menu } from 'lucide-react';
import FileUpload from './components/FileUpload';
import ChatInterface from './components/ChatInterface';
import DocumentList from './components/DocumentList';
import ChatSidebar from './components/ChatSidebar';
import Background3D from './components/Background3D';
import { getChats, createChat, deleteChat } from './services/api';

function App() {
    const [refreshTrigger, setRefreshTrigger] = useState(0);
    const [chats, setChats] = useState([]);
    const [currentChatId, setCurrentChatId] = useState(null);
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);

    useEffect(() => {
        loadChats();
    }, []);

    const loadChats = async () => {
        try {
            const fetchedChats = await getChats();
            setChats(fetchedChats);
            if (fetchedChats.length > 0 && !currentChatId) {
                // Determine which chat to select? Maybe none, or the first one.
                // Let's not auto-select for now, users can choose "New Chat" or select existing.
                // Or auto-select the most recent?
                setCurrentChatId(fetchedChats[0].id);
            }
        } catch (error) {
            console.error("Failed to load chats", error);
        }
    };

    const handleNewChat = async () => {
        try {
            const newChat = await createChat();
            setChats([newChat, ...chats]);
            setCurrentChatId(newChat.id);
            setIsSidebarOpen(false); // Close sidebar on mobile
        } catch (error) {
            console.error("Failed to create chat", error);
        }
    };

    const handleDeleteChat = async (chatId) => {
        try {
            await deleteChat(chatId);
            setChats(chats.filter(c => c.id !== chatId));
            if (currentChatId === chatId) {
                setCurrentChatId(null);
            }
        } catch (error) {
            console.error("Failed to delete chat", error);
        }
    };

    const handleUploadSuccess = () => {
        setRefreshTrigger(prev => prev + 1);
    };

    const handleTitleChange = (chatId, newTitle) => {
        setChats(prevChats => prevChats.map(chat =>
            chat.id === chatId ? { ...chat, title: newTitle } : chat
        ));
    };

    // Find current chat title
    const currentChat = chats.find(c => c.id === currentChatId);

    return (
        <div className="relative flex h-screen font-sans overflow-hidden text-white">
            <Background3D />

            <div className="relative z-10 flex w-full h-full">
                {/* Chat Sidebar */}
                <ChatSidebar
                    chats={chats}
                    currentChatId={currentChatId}
                    onSelectChat={setCurrentChatId}
                    onNewChat={handleNewChat}
                    onDeleteChat={handleDeleteChat}
                    isOpen={isSidebarOpen}
                    onClose={() => setIsSidebarOpen(false)}
                />

                {/* Main Content Area */}
                <div className="flex-1 flex flex-col min-w-0 transition-all duration-300">
                    {/* Navbar */}
                    <header className="glass-panel border-b-0 px-6 py-4 flex items-center gap-3 shrink-0 m-4 rounded-xl">
                        <button
                            className="md:hidden mr-2 p-1 text-gray-300 hover:bg-white/10 rounded"
                            onClick={() => setIsSidebarOpen(true)}
                        >
                            <Menu size={24} />
                        </button>
                        <div className="bg-gradient-to-tr from-blue-600 to-purple-600 text-white p-2 rounded-lg shadow-lg">
                            <BookOpen size={24} />
                        </div>
                        <div>
                            <h1 className="text-xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white to-blue-200">Local NoteBook AI</h1>
                            <p className="text-xs text-blue-200 font-medium uppercase tracking-wider">AI Teaching Assistant</p>
                        </div>
                    </header>

                    {/* Dashboard Grid */}
                    <main className="flex-1 overflow-hidden px-6 pb-6 grid grid-cols-1 lg:grid-cols-12 gap-6">

                        {/* Left Column (Uploads & Docs) */}
                        <div className="hidden lg:flex lg:col-span-4 xl:col-span-3 flex-col gap-6 overflow-y-auto">
                            <FileUpload onUploadSuccess={handleUploadSuccess} chatId={currentChatId} />

                            <div className="glass-panel rounded-xl p-6">
                                <DocumentList
                                    refreshTrigger={refreshTrigger}
                                    onRefresh={handleUploadSuccess}
                                    chatId={currentChatId}
                                />
                            </div>

                            <div className="glass-panel rounded-xl p-6">
                                <h3 className="font-semibold text-blue-200 mb-3">About</h3>
                                <p className="text-sm text-gray-300 leading-relaxed">
                                    Upload your course PDFs to get started. The AI indexes the content instantly, allowing you to ask complex questions and get cited answers from your material.
                                </p>
                            </div>
                        </div>

                        {/* Chat Area (Right Column) */}
                        <div className="col-span-1 lg:col-span-8 xl:col-span-9 h-full min-h-0 overflow-hidden flex flex-col">
                            <ChatInterface
                                chatId={currentChatId}
                                initialTitle={currentChat?.title}
                                onTitleChange={handleTitleChange}
                            />
                        </div>

                    </main>
                </div>
            </div>
        </div>
    );
}

export default App;
