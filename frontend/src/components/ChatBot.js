import { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { toast } from 'sonner';
import { Send, Bot, User } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { ScrollArea } from './ui/scroll-area';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function ChatBot({ kitId }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef(null);

  useEffect(() => {
    fetchChatHistory();
  }, [kitId]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const fetchChatHistory = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get(`${API}/chat/history/${kitId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMessages(res.data);
    } catch (error) {
      console.error('Error fetching chat history:', error);
    }
  };

  const sendMessage = async () => {
    if (!input.trim()) return;

    const userMessage = input;
    setInput('');
    setLoading(true);

    setMessages([...messages, { role: 'user', content: userMessage }]);

    try {
      const token = localStorage.getItem('token');
      const res = await axios.post(
        `${API}/chat/message`,
        { kit_id: kitId, message: userMessage },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setMessages(prev => [...prev, { role: 'assistant', content: res.data.response }]);
    } catch (error) {
      console.error('Error sending message:', error);
      toast.error('Failed to send message');
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div className="bg-white border-2 border-[#1A1D1E] rounded-lg hard-shadow overflow-hidden">
      <div className="bg-[#E65100] p-6 border-b-2 border-[#1A1D1E]">
        <div className="flex items-center gap-3">
          <Bot className="w-8 h-8 text-white" />
          <div>
            <h2 className="font-heading text-2xl font-bold text-white">AI Tutor</h2>
            <p className="text-white/80 text-sm">Ask me anything about this topic</p>
          </div>
        </div>
      </div>

      <div
        ref={scrollRef}
        className="h-[500px] overflow-y-auto p-6 space-y-4 bg-[#F9F7F2]"
        data-testid="chat-messages"
      >
        {messages.length === 0 ? (
          <div className="text-center py-12">
            <Bot className="w-16 h-16 text-[#E65100] mx-auto mb-4" />
            <p className="text-[#2D3133]">Start a conversation! Ask me anything about this topic.</p>
          </div>
        ) : (
          messages.map((msg, index) => (
            <div
              key={index}
              className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {msg.role === 'assistant' && (
                <div className="w-8 h-8 bg-[#E65100] rounded-full flex items-center justify-center flex-shrink-0">
                  <Bot className="w-5 h-5 text-white" />
                </div>
              )}
              <div
                className={`max-w-[70%] p-4 rounded-lg border-2 ${
                  msg.role === 'user'
                    ? 'bg-[#E65100] text-white border-[#1A1D1E]'
                    : 'bg-white border-[#E6E4DC]'
                }`}
              >
                <p className="whitespace-pre-wrap">{msg.content}</p>
              </div>
              {msg.role === 'user' && (
                <div className="w-8 h-8 bg-[#4A6C6F] rounded-full flex items-center justify-center flex-shrink-0">
                  <User className="w-5 h-5 text-white" />
                </div>
              )}
            </div>
          ))
        )}
        {loading && (
          <div className="flex gap-3">
            <div className="w-8 h-8 bg-[#E65100] rounded-full flex items-center justify-center flex-shrink-0">
              <Bot className="w-5 h-5 text-white" />
            </div>
            <div className="bg-white border-2 border-[#E6E4DC] p-4 rounded-lg">
              <div className="flex gap-2">
                <div className="w-2 h-2 bg-[#E65100] rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-[#E65100] rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                <div className="w-2 h-2 bg-[#E65100] rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></div>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="p-4 bg-white border-t-2 border-[#1A1D1E]">
        <div className="flex gap-2">
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Ask a question..."
            disabled={loading}
            data-testid="chat-input"
            className="flex-1 border-2 border-[#E6E4DC] focus:border-[#E65100]"
          />
          <Button
            onClick={sendMessage}
            disabled={loading || !input.trim()}
            data-testid="chat-send-btn"
            className="bg-[#E65100] hover:bg-[#BF360C] text-white"
          >
            <Send className="w-5 h-5" />
          </Button>
        </div>
      </div>
    </div>
  );
}