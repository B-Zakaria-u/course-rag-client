import React from 'react';
import { User, Bot, FileText } from 'lucide-react';

const MessageBubble = ({ role, text, sources }) => {
    const isUser = role === 'user';

    return (
        <div className={`flex items-start gap-4 p-6 rounded-xl transition-all ${isUser ? 'bg-blue-600/10 border border-blue-500/20' : 'bg-white/5 border border-white/10'}`}>
            <div className={`p-2 rounded-xl text-white shadow-lg ${isUser ? 'bg-gradient-to-br from-blue-500 to-purple-500' : 'bg-gradient-to-br from-cyan-400 to-blue-600'}`}>
                {isUser ? <User size={20} /> : <Bot size={20} />}
            </div>
            <div className="flex-1 space-y-2">
                <p className="font-medium text-xs text-blue-200 uppercase tracking-widest">
                    {isUser ? 'You' : 'Course Assistant'}
                </p>
                <div className="prose prose-invert max-w-none text-gray-100 leading-relaxed whitespace-pre-wrap">
                    {text}
                </div>

                {/* Display sources for assistant messages */}
                {!isUser && sources && sources.length > 0 && (
                    <div className="mt-4 pt-4 border-t border-white/10">
                        <p className="text-xs font-semibold text-blue-300 mb-2 flex items-center gap-1">
                            <FileText size={14} />
                            Sources used:
                        </p>
                        <div className="space-y-2">
                            {sources.map((source, idx) => (
                                <div key={idx} className="bg-white/5 border border-white/10 rounded-lg p-3 text-xs hover:bg-white/10 transition-colors">
                                    <div className="flex items-center gap-2 mb-1">
                                        <FileText size={12} className="text-blue-400" />
                                        <span className="font-medium text-blue-100">{source.filename}</span>
                                        <span className="text-gray-400">• Chunk {source.chunkIndex + 1}</span>
                                    </div>
                                    <p className="text-gray-300 italic line-clamp-2">
                                        "{source.excerpt}"
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default MessageBubble;
