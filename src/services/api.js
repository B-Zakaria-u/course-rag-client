const BASE_URL = 'http://localhost:8080/api';

export const uploadDocument = async (file, chatId) => {
    const formData = new FormData();
    formData.append('file', file);
    if (chatId) {
        formData.append('chatId', chatId);
    }

    const response = await fetch(`${BASE_URL}/documents`, {
        method: 'POST',
        body: formData,
    });

    if (!response.ok) {
        throw new Error(`Upload failed: ${response.statusText}`);
    }

    return response.text();
};

export const getDocuments = async (chatId) => {
    let url = `${BASE_URL}/documents`;
    if (chatId) {
        url += `?chatId=${chatId}`;
    }
    const response = await fetch(url, {
        method: 'GET',
    });

    if (!response.ok) {
        throw new Error(`Failed to fetch documents: ${response.statusText}`);
    }

    return response.json();
};

export const deleteDocument = async (id) => {
    const response = await fetch(`${BASE_URL}/documents/${id}`, {
        method: 'DELETE',
    });

    if (!response.ok) {
        throw new Error(`Failed to delete document: ${response.statusText}`);
    }

    return response.text();
};

export const sendQuery = async (chatId, query, mode = 'LOCAL', signal = null) => {
    const fetchOptions = {
        method: 'POST',
        headers: {
            'Content-Type': 'text/plain',
        },
        body: query,
    };

    if (signal) {
        fetchOptions.signal = signal;
    }

    const response = await fetch(`${BASE_URL}/chat?chatId=${chatId}&mode=${mode}`, fetchOptions);

    if (!response.ok) {
        throw new Error(`Chat failed: ${response.statusText}`);
    }

    return response.json();
};

export const createChat = async () => {
    const response = await fetch(`${BASE_URL}/chat/new`, { method: 'POST' });
    if (!response.ok) throw new Error('Failed to create chat');
    return response.json();
};

export const getChats = async () => {
    const response = await fetch(`${BASE_URL}/chat`, { method: 'GET' });
    if (!response.ok) throw new Error('Failed to fetch chats');
    return response.json();
};

export const getChatHistory = async (chatId) => {
    const response = await fetch(`${BASE_URL}/chat/${chatId}/history`, { method: 'GET' });
    if (!response.ok) throw new Error('Failed to fetch chat history');
    return response.json();
};

export const deleteChat = async (chatId) => {
    const response = await fetch(`${BASE_URL}/chat/${chatId}`, { method: 'DELETE' });
    if (!response.ok) throw new Error('Failed to delete chat');
};

export const updateChatTitle = async (chatId, title) => {
    const response = await fetch(`${BASE_URL}/chat/${chatId}/title`, {
        method: 'PUT',
        headers: { 'Content-Type': 'text/plain' },
        body: title
    });
    if (!response.ok) throw new Error('Failed to update chat title');
    return response.json();
};
