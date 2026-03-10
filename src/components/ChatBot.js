'use client';
import { useState, useRef, useEffect } from 'react';
import { useLanguage } from '../context/LanguageContext';

export default function ChatBot() {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState([
        { type: 'bot', text: 'Namaste! 👋 Welcome to NepaBazar. How can I help you today?' }
    ]);
    const [input, setInput] = useState('');
    const messagesEndRef = useRef(null);
    const { t } = useLanguage();

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages, isOpen]);

    const handleSend = (e) => {
        e.preventDefault();
        if (!input.trim()) return;

        const userMsg = input.trim();
        setMessages(prev => [...prev, { type: 'user', text: userMsg }]);
        setInput('');

        // Simulate AI response
        setTimeout(async () => {
            let botResponse = "I'm sorry, I didn't quite catch that. Could you ask about products, orders, or delivery?";
            const lowerInput = userMsg.toLowerCase();

            if (lowerInput.includes('hello') || lowerInput.includes('hi') || lowerInput.includes('hey')) {
                botResponse = "Hello there! Looking for anything specific today?";
            } else if (lowerInput.includes('order') || lowerInput.includes('track') || lowerInput.includes('status')) {
                botResponse = "To track an order, please go to your Dashboard > My Orders.";
            } else if (lowerInput.includes('shipping') || lowerInput.includes('delivery')) {
                botResponse = "We offer free delivery all over Nepal for orders above NPR 5k! Standard delivery takes 3-5 business days.";
            } else if (lowerInput.includes('payment') || lowerInput.includes('esewa') || lowerInput.includes('khalti') || lowerInput.includes('card')) {
                botResponse = "We accept eSewa, Khalti, Debit/Credit Cards, and Cash on Delivery (COD).";
            } else if (lowerInput.includes('return') || lowerInput.includes('refund')) {
                botResponse = "We have a 7-day easy return policy for damaged or incorrect items. Please visit our Returns page for details.";
            } else {
                // Try to search for product if not a standard FAQ
                try {
                    const searchTerm = lowerInput.replace(/price of|do you have|find|search for|how much is|looking for|\ba\b|\ban\b|\bthe\b/g, '').trim();
                    if (searchTerm.length >= 2) {
                        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/search/autocomplete?q=${encodeURIComponent(searchTerm)}`);
                        if (res.ok) {
                            const data = await res.json();
                            if (data.length > 0) {
                                const p = data[0];
                                botResponse = `Yes, we have "${p.name}"! It costs NPR ${p.price.toLocaleString()}. You can tap the Search bar to find it!`;
                            } else {
                                botResponse = `I couldn't find exactly "${searchTerm}" in our store. Try browsing our categories or using the search bar!`;
                            }
                        }
                    } else {
                        botResponse = "I'm still learning! Could you please try asking about orders, delivery, payments, or search for a specific product?";
                    }
                } catch (e) {
                    botResponse = "I am having trouble connecting to the database right now, please try again later!";
                }
            }

            setMessages(prev => [...prev, { type: 'bot', text: botResponse }]);
        }, 500);
    };

    if (!isOpen) {
        return (
            <button className="chatbot-toggle" onClick={() => setIsOpen(true)}>
                💬
            </button>
        );
    }

    return (
        <div className="chatbot-window">
            <div className="chatbot-header">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                        <h3>NepaBot</h3>
                        <p>24/7 AI Support</p>
                    </div>
                    <button onClick={() => setIsOpen(false)} style={{ color: 'white', fontSize: '1.2rem' }}>
                        ✕
                    </button>
                </div>
            </div>

            <div className="chatbot-messages">
                {messages.map((msg, idx) => (
                    <div key={idx} className={`chat-msg ${msg.type}`}>
                        {msg.text}
                    </div>
                ))}
                <div ref={messagesEndRef} />
            </div>

            <form className="chatbot-input" onSubmit={handleSend}>
                <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Type your message..."
                />
                <button type="submit">➤</button>
            </form>
        </div>
    );
}
