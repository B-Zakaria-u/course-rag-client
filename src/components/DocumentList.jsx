import React, { useState, useEffect } from 'react';
import { FileText, Clock, Database, Trash2, RefreshCw } from 'lucide-react';
import { getDocuments, deleteDocument } from '../services/api';

const DocumentList = ({ refreshTrigger, onRefresh, chatId }) => {
    const [documents, setDocuments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [deletingId, setDeletingId] = useState(null);
    const [confirmDelete, setConfirmDelete] = useState(null);
    const [recovering, setRecovering] = useState(false);

    const fetchDocuments = async () => {
        try {
            setLoading(true);
            const docs = await getDocuments(chatId);
            setDocuments(docs);
            setError(null);
        } catch (err) {
            console.error('Failed to fetch documents:', err);
            setError('Failed to load documents');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDocuments();
    }, [refreshTrigger, chatId]);

    const handleDeleteClick = (doc) => {
        setConfirmDelete(doc);
    };

    const handleConfirmDelete = async () => {
        if (!confirmDelete) return;

        try {
            setDeletingId(confirmDelete.id);
            await deleteDocument(confirmDelete.id);
            setConfirmDelete(null);
            await fetchDocuments(); // Refresh the list
        } catch (err) {
            console.error('Failed to delete document:', err);
            setError('Failed to delete document');
        } finally {
            setDeletingId(null);
        }
    };

    const handleCancelDelete = () => {
        setConfirmDelete(null);
    };

    const handleRecoverDocuments = async () => {
        setRecovering(true);
        try {
            const response = await fetch('http://localhost:8080/api/documents/recover', {
                method: 'POST',
            });

            if (response.ok) {
                await fetchDocuments();
                if (onRefresh) {
                    onRefresh();
                }
            } else {
                setError('Failed to recover documents');
            }
        } catch (err) {
            console.error('Failed to recover documents:', err);
            setError('Failed to recover documents from ChromaDB');
        } finally {
            setRecovering(false);
        }
    };

    const formatFileSize = (bytes) => {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
    };

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    };

    if (loading && documents.length === 0) {
        return (
            <div className="glass-panel rounded-xl p-6">
                <h3 className="text-lg font-semibold text-blue-100 mb-4 flex items-center gap-2">
                    <FileText className="text-blue-400" />
                    Uploaded Documents
                </h3>
                <div className="text-center py-8 text-blue-200/50">
                    <div className="animate-pulse">Loading documents...</div>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="glass-panel rounded-xl p-6">
                <h3 className="text-lg font-semibold text-blue-100 mb-4 flex items-center gap-2">
                    <FileText className="text-blue-400" />
                    Uploaded Documents
                </h3>
                <div className="text-center py-8 text-red-400">
                    {error}
                </div>
            </div>
        );
    }

    return (
        <>
            <h3 className="text-lg font-semibold text-blue-100 mb-4 flex items-center gap-2">
                <FileText className="text-blue-400" />
                Uploaded Documents
                <span className="ml-auto text-sm font-normal text-blue-200/50">
                    {documents.length} {documents.length === 1 ? 'file' : 'files'}
                </span>
            </h3>

            {documents.length === 0 ? (
                <div className="text-center py-8 text-blue-200/30">
                    <FileText className="w-12 h-12 mx-auto mb-2 opacity-50" />
                    <p className="text-sm">No documents uploaded yet</p>
                    <p className="text-xs mt-2 text-blue-200/50">
                        Upload documents to start tracking them
                    </p>
                </div>
            ) : (
                <div className="space-y-3 max-h-96 overflow-y-auto pr-2">
                    {documents.map((doc) => (
                        <div
                            key={doc.id}
                            className="bg-white/5 border border-white/10 rounded-lg p-4 hover:bg-white/10 transition-colors group"
                        >
                            <div className="flex items-start gap-3">
                                <div className="bg-blue-500/20 text-blue-400 p-2 rounded-lg">
                                    <FileText size={20} />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <h4 className="font-medium text-blue-100 truncate" title={doc.filename}>
                                        {doc.filename}
                                    </h4>
                                    <div className="flex flex-wrap gap-3 mt-2 text-xs text-blue-200/60">
                                        <span className="flex items-center gap-1">
                                            <Database size={12} />
                                            {formatFileSize(doc.fileSize)}
                                        </span>
                                        <span className="flex items-center gap-1">
                                            <Clock size={12} />
                                            {formatDate(doc.uploadedAt)}
                                        </span>
                                        <span className="text-blue-400 font-medium">
                                            {doc.totalChunks} chunks
                                        </span>
                                    </div>
                                </div>
                                <button
                                    onClick={() => handleDeleteClick(doc)}
                                    disabled={deletingId === doc.id}
                                    className="opacity-0 group-hover:opacity-100 transition-opacity p-2 hover:bg-white/10 rounded-lg text-gray-400 hover:text-red-400 disabled:opacity-50"
                                    title="Delete document"
                                >
                                    <Trash2 size={18} />
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Confirmation Dialog */}
            {confirmDelete && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="glass-panel border-white/20 rounded-xl shadow-2xl max-w-md w-full p-6 animate-in fade-in zoom-in duration-200">
                        <div className="flex items-start gap-4">
                            <div className="bg-red-500/20 text-red-500 p-3 rounded-full">
                                <Trash2 size={24} />
                            </div>
                            <div className="flex-1">
                                <h3 className="text-lg font-semibold text-white mb-2">
                                    Delete Document?
                                </h3>
                                <p className="text-sm text-gray-300 mb-1">
                                    Are you sure you want to delete:
                                </p>
                                <p className="text-sm font-medium text-blue-200 mb-4">
                                    "{confirmDelete.filename}"
                                </p>
                                <p className="text-xs text-gray-400">
                                    This action cannot be undone. The document will be removed from the list, but embeddings in the vector store will remain.
                                </p>
                            </div>
                        </div>
                        <div className="flex gap-3 mt-6">
                            <button
                                onClick={handleCancelDelete}
                                className="flex-1 px-4 py-2 border border-white/20 rounded-lg text-gray-300 hover:bg-white/10 transition-colors font-medium"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleConfirmDelete}
                                disabled={deletingId === confirmDelete.id}
                                className="flex-1 px-4 py-2 bg-gradient-to-r from-red-600 to-red-500 text-white rounded-lg hover:from-red-700 hover:to-red-600 transition-colors font-medium disabled:opacity-50"
                            >
                                {deletingId === confirmDelete.id ? 'Deleting...' : 'Delete'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};

export default DocumentList;
