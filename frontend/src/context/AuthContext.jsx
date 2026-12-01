import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../lib/api';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(localStorage.getItem('token') || '');
    const [profileId, setProfileId] = useState(localStorage.getItem('profileId') || '');

    useEffect(() => {
        if (token) {
            api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
            const storedUser = localStorage.getItem('user');
            if (storedUser) setUser(JSON.parse(storedUser));
        } else {
            delete api.defaults.headers.common['Authorization'];
        }
    }, [token]);

    const login = async (email, password, role) => {
        try {
            const res = await api.post('/login/', { email, password, role });
            setToken(res.data.token);
            setUser(res.data.user);
            setProfileId(res.data.profile_id);
            localStorage.setItem('token', res.data.token);
            localStorage.setItem('user', JSON.stringify(res.data.user));
            if (res.data.profile_id) localStorage.setItem('profileId', res.data.profile_id);
            return true;
        } catch (err) {
            console.error(err);
            return false;
        }
    };

    const logout = () => {
        setToken('');
        setUser(null);
        setProfileId('');
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        localStorage.removeItem('profileId');
    };

    return (
        <AuthContext.Provider value={{ user, token, profileId, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
};
