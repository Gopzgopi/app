import { useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'sonner';
import { ArrowLeft, User, Heart, Brain } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Label } from '../components/ui/label';
import { RadioGroup, RadioGroupItem } from '../components/ui/radio-group';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function Profile({ user, setUser }) {
  const [learningStyle, setLearningStyle] = useState(user.learning_style);
  const [mood, setMood] = useState(user.mood);

  const updateLearningStyle = async (style) => {
    setLearningStyle(style);
    try {
      const token = localStorage.getItem('token');
      await axios.put(
        `${API}/user/learning-style`,
        { learning_style: style },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setUser({ ...user, learning_style: style });
      toast.success('Learning style updated!');
    } catch (error) {
      toast.error('Failed to update learning style');
    }
  };

  const updateMood = async (newMood) => {
    setMood(newMood);
    try {
      const token = localStorage.getItem('token');
      await axios.put(
        `${API}/user/mood`,
        { mood: newMood },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setUser({ ...user, mood: newMood });
      toast.success('Mood updated!');
    } catch (error) {
      toast.error('Failed to update mood');
    }
  };

  return (
    <div className="min-h-screen bg-[#F9F7F2] paper-texture">
      {/* Header */}
      <div className="bg-white border-b-2 border-[#1A1D1E]">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <Link to="/dashboard" className="font-heading text-3xl font-bold text-[#E65100]">
            EduCrate
          </Link>
          <Link to="/dashboard" data-testid="back-to-dashboard">
            <Button variant="ghost" className="gap-2">
              <ArrowLeft className="w-5 h-5" />
              Back to Dashboard
            </Button>
          </Link>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-6 py-12">
        <div className="mb-8">
          <h1 className="font-heading text-5xl font-bold text-[#1A1D1E] mb-4">
            Profile Settings
          </h1>
          <p className="text-xl text-[#2D3133]">
            Customize your learning experience
          </p>
        </div>

        <div className="space-y-6">
          {/* User Info */}
          <div className="bg-white border-2 border-[#1A1D1E] rounded-lg hard-shadow p-8">
            <div className="flex items-center gap-4 mb-6">
              <div className="w-16 h-16 bg-[#E65100] rounded-full flex items-center justify-center">
                <User className="w-8 h-8 text-white" />
              </div>
              <div>
                <h2 className="font-heading text-3xl font-bold">{user.name}</h2>
                <p className="text-[#2D3133]">{user.email}</p>
              </div>
            </div>
          </div>

          {/* Learning Style */}
          <div className="bg-white border-2 border-[#1A1D1E] rounded-lg hard-shadow p-8">
            <div className="flex items-center gap-3 mb-6">
              <Brain className="w-8 h-8 text-[#E65100]" />
              <h2 className="font-heading text-3xl font-bold">Learning Style</h2>
            </div>
            <p className="text-[#2D3133] mb-6">
              Choose your preferred learning style to get personalized content
            </p>
            <RadioGroup value={learningStyle} onValueChange={updateLearningStyle}>
              <div className="space-y-3">
                <div className="flex items-center space-x-2 p-4 border-2 border-[#E6E4DC] rounded-md hover:border-[#E65100] transition-colors">
                  <RadioGroupItem value="visual" id="visual" data-testid="learning-style-visual" />
                  <Label htmlFor="visual" className="flex-1 cursor-pointer">
                    <div className="font-semibold">Visual</div>
                    <div className="text-sm text-[#2D3133]">Learn best with images, diagrams, and videos</div>
                  </Label>
                </div>
                <div className="flex items-center space-x-2 p-4 border-2 border-[#E6E4DC] rounded-md hover:border-[#E65100] transition-colors">
                  <RadioGroupItem value="auditory" id="auditory" data-testid="learning-style-auditory" />
                  <Label htmlFor="auditory" className="flex-1 cursor-pointer">
                    <div className="font-semibold">Auditory</div>
                    <div className="text-sm text-[#2D3133]">Prefer listening to lectures and audio content</div>
                  </Label>
                </div>
                <div className="flex items-center space-x-2 p-4 border-2 border-[#E6E4DC] rounded-md hover:border-[#E65100] transition-colors">
                  <RadioGroupItem value="reading" id="reading" data-testid="learning-style-reading" />
                  <Label htmlFor="reading" className="flex-1 cursor-pointer">
                    <div className="font-semibold">Reading/Writing</div>
                    <div className="text-sm text-[#2D3133]">Learn through reading texts and taking notes</div>
                  </Label>
                </div>
                <div className="flex items-center space-x-2 p-4 border-2 border-[#E6E4DC] rounded-md hover:border-[#E65100] transition-colors">
                  <RadioGroupItem value="kinesthetic" id="kinesthetic" data-testid="learning-style-kinesthetic" />
                  <Label htmlFor="kinesthetic" className="flex-1 cursor-pointer">
                    <div className="font-semibold">Kinesthetic</div>
                    <div className="text-sm text-[#2D3133]">Learn by doing and hands-on activities</div>
                  </Label>
                </div>
              </div>
            </RadioGroup>
          </div>

          {/* Mood Tracker */}
          <div className="bg-white border-2 border-[#1A1D1E] rounded-lg hard-shadow p-8">
            <div className="flex items-center gap-3 mb-6">
              <Heart className="w-8 h-8 text-[#E65100]" />
              <h2 className="font-heading text-3xl font-bold">Current Mood</h2>
            </div>
            <p className="text-[#2D3133] mb-6">
              How are you feeling today?
            </p>
            <RadioGroup value={mood} onValueChange={updateMood}>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <div className="flex items-center space-x-2 p-4 border-2 border-[#E6E4DC] rounded-md hover:border-[#E65100] transition-colors">
                  <RadioGroupItem value="motivated" id="motivated" data-testid="mood-motivated" />
                  <Label htmlFor="motivated" className="cursor-pointer">
                    <div className="text-2xl mb-1">🚀</div>
                    <div className="text-sm font-semibold">Motivated</div>
                  </Label>
                </div>
                <div className="flex items-center space-x-2 p-4 border-2 border-[#E6E4DC] rounded-md hover:border-[#E65100] transition-colors">
                  <RadioGroupItem value="focused" id="focused" data-testid="mood-focused" />
                  <Label htmlFor="focused" className="cursor-pointer">
                    <div className="text-2xl mb-1">🎯</div>
                    <div className="text-sm font-semibold">Focused</div>
                  </Label>
                </div>
                <div className="flex items-center space-x-2 p-4 border-2 border-[#E6E4DC] rounded-md hover:border-[#E65100] transition-colors">
                  <RadioGroupItem value="neutral" id="neutral" data-testid="mood-neutral" />
                  <Label htmlFor="neutral" className="cursor-pointer">
                    <div className="text-2xl mb-1">😐</div>
                    <div className="text-sm font-semibold">Neutral</div>
                  </Label>
                </div>
                <div className="flex items-center space-x-2 p-4 border-2 border-[#E6E4DC] rounded-md hover:border-[#E65100] transition-colors">
                  <RadioGroupItem value="tired" id="tired" data-testid="mood-tired" />
                  <Label htmlFor="tired" className="cursor-pointer">
                    <div className="text-2xl mb-1">😴</div>
                    <div className="text-sm font-semibold">Tired</div>
                  </Label>
                </div>
              </div>
            </RadioGroup>
          </div>
        </div>
      </div>
    </div>
  );
}