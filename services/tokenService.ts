import { ApiToken } from '../types';

const TOKENS_KEY = 'nexus_api_tokens';

export const getTokens = (): ApiToken[] => {
    try {
        const stored = localStorage.getItem(TOKENS_KEY);
        return stored ? JSON.parse(stored) : [];
    } catch (error) {
        console.error("Failed to load tokens", error);
        return [];
    }
};

export const generateToken = (name: string): ApiToken => {
    const tokens = getTokens();

    // Create a randomized key-like string
    const key = 'nx_' + Math.random().toString(36).substr(2, 9) +
        Math.random().toString(36).substr(2, 9);

    const newToken: ApiToken = {
        id: Date.now().toString(),
        name,
        key,
        createdAt: Date.now()
    };

    tokens.push(newToken);
    localStorage.setItem(TOKENS_KEY, JSON.stringify(tokens));
    return newToken;
};

export const revokeToken = (id: string): void => {
    const tokens = getTokens().filter(t => t.id !== id);
    localStorage.setItem(TOKENS_KEY, JSON.stringify(tokens));
};

export const validateToken = (key: string): boolean => {
    const tokens = getTokens();
    const token = tokens.find(t => t.key === key);

    if (token) {
        // Update lastUsedAt
        token.lastUsedAt = Date.now();
        localStorage.setItem(TOKENS_KEY, JSON.stringify(tokens));
        return true;
    }

    return false;
};
