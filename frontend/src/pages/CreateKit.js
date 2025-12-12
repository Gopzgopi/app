import { useState, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'sonner';
import { ArrowLeft, Upload, Mic, Sparkles } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Textarea } from '../components/ui/textarea';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function CreateKit({ user }) {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(false);
  const [recording, setRecording] = useState(false);
  const navigate = useNavigate();
  const mediaRecorderRef = useRef(null);
  const chunksRef = useRef([]);

  const handleCreate = async () => {
    if (!title.trim() || !content.trim()) {
      toast.error('Please provide both title and content');
      return;
    }

    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      
      const kitRes = await axios.post(
        `${API}/kits`,
        { title, content },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      const kitId = kitRes.data.id;
      toast.success('Learning kit created! Generating materials...');

      const summaryPromise = axios.post(
        `${API}/generate/summary`,
        { content, learning_style: user.learning_style },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      const flashcardsPromise = axios.post(
        `${API}/generate/flashcards`,
        { content, kit_id: kitId },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      await Promise.all([summaryPromise, flashcardsPromise]);

      toast.success('AI materials generated!');
      navigate(`/kit/${kitId}`);
    } catch (error) {
      console.error('Error creating kit:', error);
      toast.error('Failed to create kit. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorderRef.current = new MediaRecorder(stream);
      chunksRef.current = [];

      mediaRecorderRef.current.ondataavailable = (e) => {
        chunksRef.current.push(e.data);
      };

      mediaRecorderRef.current.onstop = async () => {
        const audioBlob = new Blob(chunksRef.current, { type: 'audio/mp3' });
        const formData = new FormData();
        formData.append('file', audioBlob, 'recording.mp3');

        try {
          const token = localStorage.getItem('token');
          const res = await axios.post(`${API}/transcribe`, formData, {
            headers: {
              Authorization: `Bearer ${token}`,
              'Content-Type': 'multipart/form-data'
            }
          });
          setContent(content + ' ' + res.data.text);
          toast.success('Transcription complete!');
        } catch (error) {
          console.error('Transcription error:', error);
          toast.error('Failed to transcribe audio');
        }

        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorderRef.current.start();
      setRecording(true);
      toast.info('Recording started...');
    } catch (error) {
      console.error('Recording error:', error);
      toast.error('Failed to start recording');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && recording) {
      mediaRecorderRef.current.stop();
      setRecording(false);
      toast.info('Processing audio...');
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
            Create Learning Kit
          </h1>
          <p className="text-xl text-[#2D3133]">
            Paste your content or use voice input to get started
          </p>
        </div>

        <div className="bg-white border-2 border-[#1A1D1E] rounded-lg hard-shadow p-8 space-y-6">
          <div>
            <Label htmlFor="title" className="text-lg font-semibold">Kit Title</Label>
            <Input
              id="title"
              data-testid="kit-title-input"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Introduction to Machine Learning"
              className="mt-2 border-2 border-[#E6E4DC] focus:border-[#E65100]"
            />
          </div>

          <div>
            <div className="flex justify-between items-center mb-2">
              <Label htmlFor="content" className="text-lg font-semibold">Content</Label>
              <div className="flex gap-2">
                <Button
                  type="button"
                  onClick={recording ? stopRecording : startRecording}
                  variant="outline"
                  size="sm"
                  data-testid="voice-input-btn"
                  className={`gap-2 ${recording ? 'bg-red-500 text-white' : ''}`}
                >
                  <Mic className="w-4 h-4" />
                  {recording ? 'Stop Recording' : 'Voice Input'}
                </Button>
              </div>
            </div>
            <Textarea
              id="content"
              data-testid="kit-content-input"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Paste your notes, lecture transcripts, articles, or any learning material here..."
              rows={15}
              className="border-2 border-[#E6E4DC] focus:border-[#E65100] font-mono text-sm"
            />
            <p className="text-sm text-[#2D3133] mt-2">
              {content.length} characters
            </p>
          </div>

          <Button
            onClick={handleCreate}
            disabled={loading}
            data-testid="create-kit-submit-btn"
            className="w-full bg-[#E65100] hover:bg-[#BF360C] text-white font-semibold py-6 text-lg hard-shadow hover:translate-y-[-2px] active:translate-y-[2px] active:shadow-none transition-all"
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 animate-spin" />
                Generating AI Materials...
              </span>
            ) : (
              <span className="flex items-center gap-2">
                <Sparkles className="w-5 h-5" />
                Create Kit & Generate Materials
              </span>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}