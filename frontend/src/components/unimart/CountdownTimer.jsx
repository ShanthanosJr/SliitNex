import React, { useEffect, useState } from 'react';

const CountdownTimer = ({ expiresAt }) => {
    const [timeRemaining, setTimeRemaining] = useState(null);

    useEffect(() => {
        const calculateTimeRemaining = () => {
            const now = new Date();
            const expiry = new Date(expiresAt);
            const diff = Math.max(0, Math.floor((expiry - now) / 1000));
            return diff;
        };

        setTimeRemaining(calculateTimeRemaining());

        const interval = setInterval(() => {
            setTimeRemaining(calculateTimeRemaining());
        }, 1000);

        return () => clearInterval(interval);
    }, [expiresAt]);

    if (timeRemaining === null) return <div className="text-text-muted">Loading...</div>;

    const minutes = Math.floor(timeRemaining / 60);
    const seconds = timeRemaining % 60;

    const isExpiring = timeRemaining < 120; // Last 2 minutes

    return (
        <div className={`text-center font-bold text-lg ${isExpiring ? 'text-red-500' : 'text-text'}`}>
            ⏱️ {minutes}:{seconds.toString().padStart(2, '0')}
        </div>
    );
};

export default CountdownTimer;
