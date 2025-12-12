import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'sonner';
import { ArrowLeft, BookOpen, CreditCard, Headphones, Image as ImageIcon, MessageCircle, Calendar, Sparkles } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import FlashcardViewer from '../components/FlashcardViewer';
import AudioPlayer from '../components/AudioPlayer';
import ChatBot from '../components/ChatBot';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function KitView({ user }) {
  const { id } = useParams();
  const [kit, setKit] = useState(null);
  const [summary, setSummary] = useState('');
  const [flashcards, setFlashcards] = useState([]);
  const [audio, setAudio] = useState(null);
  const [images, setImages] = useState([]);
  const [studyPlan, setStudyPlan] = useState([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState({});

  useEffect(() => {
    fetchKitData();
  }, [id]);

  const fetchKitData = async () => {
    try {
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };

      const kitRes = await axios.get(`${API}/kits/${id}`, { headers });
      setKit(kitRes.data);

      if (kitRes.data.summary) {
        setSummary(kitRes.data.summary);
      }

      const flashcardsRes = await axios.get(`${API}/flashcards/${id}`, { headers });
      setFlashcards(flashcardsRes.data);

      const audioRes = await axios.get(`${API}/audio/${id}`, { headers });
      if (audioRes.data) {
        setAudio(audioRes.data);
      }

      const imagesRes = await axios.get(`${API}/images/${id}`, { headers });
      setImages(imagesRes.data);

      const studyRes = await axios.get(`${API}/study-sessions/${id}`, { headers });
      setStudyPlan(studyRes.data);

      setLoading(false);
    } catch (error) {
      console.error('Error fetching kit data:', error);
      toast.error('Failed to load kit');
      setLoading(false);
    }
  };

  const generateAudio = async () => {
    setGenerating({ ...generating, audio: true });
    try {
      const token = localStorage.getItem('token');
      const text = summary || kit.content.substring(0, 4000);
      
      const res = await axios.post(
        `${API}/generate/audio`,
        { text, kit_id: id },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      setAudio(res.data.audio);
      toast.success('Audio lesson generated!');
    } catch (error) {
      console.error('Error generating audio:', error);
      toast.error('Failed to generate audio');
    } finally {
      setGenerating({ ...generating, audio: false });
    }
  };

  const generateImages = async () => {
    setGenerating({ ...generating, images: true });
    try {
      const token = localStorage.getItem('token');
      
      const res = await axios.post(
        `${API}/generate/images`,
        { content: kit.content, kit_id: id },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      setImages(res.data.images);
      toast.success('Doodle images generated!');
    } catch (error) {
      console.error('Error generating images:', error);
      toast.error('Failed to generate images');
    } finally {
      setGenerating({ ...generating, images: false });
    }
  };

  const generateStudyPlan = async () => {
    setGenerating({ ...generating, study: true });
    try {
      const token = localStorage.getItem('token');
      
      const res = await axios.post(
        `${API}/generate/study-plan`,
        { content: kit.content, kit_id: id },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      setStudyPlan(res.data.study_plan);
      toast.success('Study plan created!');
    } catch (error) {
      console.error('Error generating study plan:', error);
      toast.error('Failed to generate study plan');
    } finally {
      setGenerating({ ...generating, study: false });
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F9F7F2] flex items-center justify-center">
        <p className="text-2xl font-heading">Loading kit...</p>
      </div>
    );
  }

  if (!kit) {
    return (
      <div className="min-h-screen bg-[#F9F7F2] flex items-center justify-center">
        <p className="text-2xl font-heading">Kit not found</p>
      </div>
    );
  }

  return (
    <div data-testid="kit-view" className="min-h-screen bg-[#F9F7F2] paper-texture">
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

      <div className="max-w-7xl mx-auto px-6 py-12">
        <div className="mb-8">
          <h1 className="font-heading text-5xl font-bold text-[#1A1D1E] mb-4">
            {kit.title}
          </h1>
          <p className="text-lg text-[#2D3133]">
            Created on {new Date(kit.created_at).toLocaleDateString()}
          </p>
        </div>

        <Tabs defaultValue="summary" className="w-full">
          <TabsList className="grid w-full grid-cols-6 h-auto bg-white border-2 border-[#1A1D1E] rounded-lg p-2">
            <TabsTrigger data-testid="summary-tab" value="summary" className="gap-2 data-[state=active]:bg-[#E65100] data-[state=active]:text-white">
              <BookOpen className="w-4 h-4" />
              Summary
            </TabsTrigger>
            <TabsTrigger data-testid="flashcards-tab" value="flashcards" className="gap-2 data-[state=active]:bg-[#E65100] data-[state=active]:text-white">
              <CreditCard className="w-4 h-4" />
              Flashcards
            </TabsTrigger>
            <TabsTrigger data-testid="audio-tab" value="audio" className="gap-2 data-[state=active]:bg-[#E65100] data-[state=active]:text-white">
              <Headphones className="w-4 h-4" />
              Audio
            </TabsTrigger>
            <TabsTrigger data-testid="images-tab" value="images" className="gap-2 data-[state=active]:bg-[#E65100] data-[state=active]:text-white">
              <ImageIcon className="w-4 h-4" />
              Doodles
            </TabsTrigger>
            <TabsTrigger data-testid="chat-tab" value="chat" className="gap-2 data-[state=active]:bg-[#E65100] data-[state=active]:text-white">
              <MessageCircle className="w-4 h-4" />
              Chat
            </TabsTrigger>
            <TabsTrigger data-testid="planner-tab" value="planner" className="gap-2 data-[state=active]:bg-[#E65100] data-[state=active]:text-white">
              <Calendar className="w-4 h-4" />
              Planner
            </TabsTrigger>
          </TabsList>

          <TabsContent value="summary" className="mt-6">
            <div className="bg-white border-2 border-[#1A1D1E] rounded-lg hard-shadow p-8">
              <h2 className="font-heading text-3xl font-bold mb-6">AI-Generated Summary</h2>
              {summary ? (
                <div className="prose max-w-none">
                  <p className="whitespace-pre-wrap text-lg leading-relaxed">{summary}</p>
                </div>
              ) : (
                <div className="text-center py-8">
                  <p className="text-[#2D3133] mb-4">Summary will be generated automatically</p>
                </div>
              )}
            </div>
          </TabsContent>

          <TabsContent value="flashcards" className="mt-6">
            {flashcards.length > 0 ? (
              <FlashcardViewer flashcards={flashcards} />
            ) : (
              <div className="bg-white border-2 border-[#1A1D1E] rounded-lg hard-shadow p-8 text-center">
                <p className="text-xl text-[#2D3133]">No flashcards generated yet</p>
              </div>
            )}
          </TabsContent>

          <TabsContent value="audio" className="mt-6">
            {audio ? (
              <AudioPlayer audio={audio} />
            ) : (
              <div className="bg-white border-2 border-[#1A1D1E] rounded-lg hard-shadow p-8 text-center">
                <p className="text-xl text-[#2D3133] mb-4">No audio lesson yet</p>
                <Button
                  onClick={generateAudio}
                  disabled={generating.audio}
                  data-testid="generate-audio-btn"
                  className="bg-[#E65100] hover:bg-[#BF360C] text-white gap-2"
                >
                  {generating.audio ? (
                    <>
                      <Sparkles className="w-5 h-5 animate-spin" />
                      Generating Audio...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-5 h-5" />
                      Generate Audio Lesson
                    </>
                  )}
                </Button>
              </div>
            )}
          </TabsContent>

          <TabsContent value="images" className="mt-6">
            {images.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {images.map((img, index) => (
                  <div key={img.id} className="bg-white border-2 border-[#1A1D1E] rounded-lg hard-shadow p-4">
                    <img
                      src={`data:image/png;base64,${img.image_base64}`}
                      alt={img.prompt}
                      className="w-full h-64 object-cover rounded-md mb-3"
                    />
                    <p className="text-sm text-[#2D3133]">{img.prompt}</p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="bg-white border-2 border-[#1A1D1E] rounded-lg hard-shadow p-8 text-center">
                <p className="text-xl text-[#2D3133] mb-4">No doodle images yet</p>
                <Button
                  onClick={generateImages}
                  disabled={generating.images}
                  data-testid="generate-images-btn"
                  className="bg-[#E65100] hover:bg-[#BF360C] text-white gap-2"
                >
                  {generating.images ? (
                    <>
                      <Sparkles className="w-5 h-5 animate-spin" />
                      Generating Images...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-5 h-5" />
                      Generate Doodle Images
                    </>
                  )}
                </Button>
              </div>
            )}
          </TabsContent>

          <TabsContent value="chat" className="mt-6">
            <ChatBot kitId={id} />
          </TabsContent>

          <TabsContent value="planner" className="mt-6">
            {studyPlan.length > 0 ? (
              <div className="space-y-4">
                {studyPlan.map((session, index) => (
                  <div key={session.id} className="bg-white border-2 border-[#1A1D1E] rounded-lg hard-shadow p-6">
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <h3 className="font-heading text-2xl font-bold">{session.scheduled_date}</h3>
                        <p className="text-lg text-[#E65100] font-semibold">{session.topic}</p>
                      </div>
                    </div>
                    <ul className="space-y-2">
                      {session.suggestions.map((suggestion, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <span className="text-[#E65100] font-bold">•</span>
                          <span>{suggestion}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            ) : (
              <div className="bg-white border-2 border-[#1A1D1E] rounded-lg hard-shadow p-8 text-center">
                <p className="text-xl text-[#2D3133] mb-4">No study plan yet</p>
                <Button
                  onClick={generateStudyPlan}
                  disabled={generating.study}
                  data-testid="generate-study-plan-btn"
                  className="bg-[#E65100] hover:bg-[#BF360C] text-white gap-2"
                >
                  {generating.study ? (
                    <>
                      <Sparkles className="w-5 h-5 animate-spin" />
                      Creating Study Plan...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-5 h-5" />
                      Generate Study Plan
                    </>
                  )}
                </Button>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
