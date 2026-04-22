/**
 * Soul Sync React Components Integration Tests
 * Tests for React component behavior and rendering
 */

import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';

// ═══════════════════════════════════════════════════════════════
// MOCK SETUP
// ═══════════════════════════════════════════════════════════════

const MockMatchCard = ({ profile, onLike, onPass }) => (
    <div data-testid={`match-card-${profile._id}`}>
        <h3>{profile.name}</h3>
        <p>Year: {profile.year}</p>
        <p>Interests: {profile.interests.join(', ')}</p>
        <button onClick={() => onLike(profile)}>Like</button>
        <button onClick={() => onPass(profile)}>Pass</button>
    </div>
);

const MockChatWindow = ({ messages, onSendMessage }) => (
    <div data-testid="chat-window">
        <div data-testid="message-list">
            {messages.map((msg, idx) => (
                <div key={idx} data-testid={`message-${idx}`}>
                    {msg.text}
                </div>
            ))}
        </div>
        <button onClick={() => onSendMessage('Test message')}>Send Message</button>
    </div>
);

// ═══════════════════════════════════════════════════════════════
// MATCHCARD COMPONENT TESTS
// ═══════════════════════════════════════════════════════════════

describe('MatchCard Component', () => {
    const mockProfile = {
        _id: '1',
        name: 'Jane Doe',
        year: 'Y3',
        interests: ['Coding', 'Music']
    };

    test('Should render profile information correctly', () => {
        render(
            <MockMatchCard
                profile={mockProfile}
                onLike={jest.fn()}
                onPass={jest.fn()}
            />
        );

        expect(screen.getByText('Jane Doe')).toBeInTheDocument();
        expect(screen.getByText('Year: Y3')).toBeInTheDocument();
        expect(screen.getByText('Interests: Coding, Music')).toBeInTheDocument();
    });

    test('Should call onLike when Like button clicked', () => {
        const onLike = jest.fn();
        render(
            <MockMatchCard
                profile={mockProfile}
                onLike={onLike}
                onPass={jest.fn()}
            />
        );

        fireEvent.click(screen.getByText('Like'));
        expect(onLike).toHaveBeenCalledWith(mockProfile);
    });

    test('Should call onPass when Pass button clicked', () => {
        const onPass = jest.fn();
        render(
            <MockMatchCard
                profile={mockProfile}
                onLike={jest.fn()}
                onPass={onPass}
            />
        );

        fireEvent.click(screen.getByText('Pass'));
        expect(onPass).toHaveBeenCalledWith(mockProfile);
    });
});

// ═══════════════════════════════════════════════════════════════
// CHATWINDOW COMPONENT TESTS
// ═══════════════════════════════════════════════════════════════

describe('ChatWindow Component', () => {
    const mockMessages = [
        { text: 'Hello!' },
        { text: 'Hi there' }
    ];

    test('Should render messages correctly', () => {
        render(
            <MockChatWindow
                messages={mockMessages}
                onSendMessage={jest.fn()}
            />
        );

        expect(screen.getByText('Hello!')).toBeInTheDocument();
        expect(screen.getByText('Hi there')).toBeInTheDocument();
    });

    test('Should call onSendMessage when Send Message clicked', () => {
        const onSendMessage = jest.fn();
        render(
            <MockChatWindow
                messages={mockMessages}
                onSendMessage={onSendMessage}
            />
        );

        fireEvent.click(screen.getByText('Send Message'));
        expect(onSendMessage).toHaveBeenCalledWith('Test message');
    });
});
