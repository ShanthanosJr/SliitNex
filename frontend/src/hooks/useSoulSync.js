import { useState, useCallback } from 'react';
import { useSelector } from 'react-redux';

export const useSoulSync = () => {
    const { token } = useSelector((state) => state.auth);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const apiCall = useCallback(async (endpoint, method = 'GET', body = null, isFormData = false) => {
        setLoading(true);
        setError(null);
        try {
            const options = {
                method,
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            };
            if (body) {
                if (isFormData) {
                    options.body = body;
                } else {
                    options.headers['Content-Type'] = 'application/json';
                    options.body = JSON.stringify(body);
                }
            }

            const res = await fetch(`/api/soulsync${endpoint}`, options);
            const data = await res.json();

            if (!res.ok || !data.success) {
                throw new Error(data.message || 'Error executing request');
            }
            return data;
        } catch (err) {
            if (err.name !== 'AbortError') {
                setError(err.message);
            }
            throw err;
        } finally {
            setLoading(false);
        }
    }, [token]);

    return { apiCall, loading, error };
};
