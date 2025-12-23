import React, { useState } from 'react';
import { Upload, FileText, CheckCircle, AlertCircle } from 'lucide-react';
import { uploadDocument } from '../services/api';

const FileUpload = ({ onUploadSuccess, chatId }) => {
    const [status, setStatus] = useState('idle'); // idle, uploading, success, error
    const [message, setMessage] = useState('');

    const handleFileChange = async (e) => {
        const file = e.target.files[0];
        if (!file) return;
        if (!chatId) return; // Should be handled by disabled state, but safety check

        setStatus('uploading');
        try {
            await uploadDocument(file, chatId);
            setStatus('success');
            setMessage(`Successfully uploaded ${file.name}`);
            if (onUploadSuccess) {
                onUploadSuccess();
            }
            setTimeout(() => setStatus('idle'), 3000);
        } catch (error) {
            console.error(error);
            setStatus('error');
            setMessage('Failed to upload document.');
        }
    };

    return (
        <div className="glass-panel rounded-xl p-6">
            <h2 className="text-lg font-semibold text-blue-100 mb-4 flex items-center gap-2">
                <FileText className="text-blue-400" />
                Source Material
            </h2>

            <div className={`relative group ${!chatId ? 'opacity-50 cursor-not-allowed' : ''}`}>
                <input
                    type="file"
                    onChange={handleFileChange}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                    disabled={status === 'uploading' || !chatId}
                />
                <div className={`
          border-2 border-dashed rounded-lg p-8 text-center transition-all duration-200
          ${status === 'error' ? 'border-red-400/50 bg-red-500/10' : 'border-white/20 hover:border-blue-400 hover:bg-white/5'}
        `}>
                    {status === 'uploading' ? (
                        <div className="flex flex-col items-center animate-pulse">
                            <Upload className="w-8 h-8 text-blue-400 mb-2" />
                            <p className="text-sm text-blue-200">Uploading...</p>
                        </div>
                    ) : status === 'success' ? (
                        <div className="flex flex-col items-center">
                            <CheckCircle className="w-8 h-8 text-green-400 mb-2" />
                            <p className="text-sm text-green-200">{message}</p>
                        </div>
                    ) : (
                        <div className="flex flex-col items-center">
                            <Upload className="w-8 h-8 text-gray-400 mb-2 group-hover:text-blue-400" />
                            <p className="text-sm text-blue-200 font-medium">{!chatId ? 'Select a chat to upload' : 'Click to upload file'}</p>
                            <p className="text-xs text-gray-400 mt-1">Any document format (PDF, DOCX, TXT...)</p>
                        </div>
                    )}
                </div>
            </div>

            {status === 'error' && (
                <div className="mt-3 flex items-center gap-2 text-sm text-red-200 bg-red-500/20 p-2 rounded border border-red-500/30">
                    <AlertCircle size={16} />
                    {message}
                </div>
            )}
        </div>
    );
};

export default FileUpload;
