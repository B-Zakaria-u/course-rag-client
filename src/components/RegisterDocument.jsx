import React, { useState } from 'react';
import { Plus, X } from 'lucide-react';

const RegisterDocument = ({ onRegisterSuccess }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [filename, setFilename] = useState('');
    const [fileSize, setFileSize] = useState('');
    const [totalChunks, setTotalChunks] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const response = await fetch('http://localhost:8080/api/documents/register', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                },
                body: new URLSearchParams({
                    filename,
                    fileSize: fileSize.toString(),
                    totalChunks: totalChunks.toString(),
                }),
            });

            if (!response.ok) {
                throw new Error('Failed to register document');
            }

            // Reset form and close
            setFilename('');
            setFileSize('');
            setTotalChunks('');
            setIsOpen(false);

            if (onRegisterSuccess) {
                onRegisterSuccess();
            }
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen) {
        return (
            <button
                onClick={() => setIsOpen(true)}
                className="w-full mt-3 px-4 py-2 border-2 border-dashed border-gray-300 rounded-lg text-sm text-gray-600 hover:border-blue-400 hover:text-blue-600 transition-colors flex items-center justify-center gap-2"
            >
                <Plus size={16} />
                Register Existing Document
            </button>
        );
    }

    return (
        <div className="mt-3 border border-gray-200 rounded-lg p-4 bg-gray-50">
            <div className="flex items-center justify-between mb-3">
                <h4 className="font-medium text-gray-800 text-sm">Register Existing Document</h4>
                <button
                    onClick={() => setIsOpen(false)}
                    className="text-gray-400 hover:text-gray-600"
                >
                    <X size={18} />
                </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3">
                <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">
                        Filename
                    </label>
                    <input
                        type="text"
                        value={filename}
                        onChange={(e) => setFilename(e.target.value)}
                        placeholder="e.g., course-notes.pdf"
                        required
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                </div>

                <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">
                        File Size (bytes)
                    </label>
                    <input
                        type="number"
                        value={fileSize}
                        onChange={(e) => setFileSize(e.target.value)}
                        placeholder="e.g., 1048576"
                        required
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                </div>

                <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">
                        Total Chunks
                    </label>
                    <input
                        type="number"
                        value={totalChunks}
                        onChange={(e) => setTotalChunks(e.target.value)}
                        placeholder="e.g., 50"
                        required
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                </div>

                {error && (
                    <div className="text-xs text-red-600 bg-red-50 p-2 rounded">
                        {error}
                    </div>
                )}

                <div className="flex gap-2">
                    <button
                        type="button"
                        onClick={() => setIsOpen(false)}
                        className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-700 hover:bg-gray-100 transition-colors"
                    >
                        Cancel
                    </button>
                    <button
                        type="submit"
                        disabled={loading}
                        className="flex-1 px-3 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700 transition-colors disabled:opacity-50"
                    >
                        {loading ? 'Registering...' : 'Register'}
                    </button>
                </div>
            </form>

            <p className="mt-3 text-xs text-gray-500">
                Use this to add documents that were uploaded before the tracking system was implemented.
            </p>
        </div>
    );
};

export default RegisterDocument;
