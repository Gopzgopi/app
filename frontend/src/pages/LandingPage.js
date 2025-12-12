import { Link } from 'react-router-dom';
import { BookOpen, Zap, Brain, Headphones, Image, MessageCircle } from 'lucide-react';
import { motion } from 'framer-motion';

export default function LandingPage() {
  const features = [
    { icon: BookOpen, title: 'AI Summaries', description: 'Instant content summaries tailored to your learning style' },
    { icon: Zap, title: 'Smart Flashcards', description: 'Auto-generated flashcards for effective memorization' },
    { icon: Headphones, title: 'Audio Lessons', description: 'Convert any content to audio for learning on-the-go' },
    { icon: Image, title: 'Visual Doodles', description: 'AI-generated illustrations to enhance understanding' },
    { icon: MessageCircle, title: 'AI Tutor Chat', description: 'Ask questions and get instant clarifications' },
    { icon: Brain, title: 'Study Planner', description: 'Personalized study schedules powered by AI' }
  ];

  return (
    <div className="min-h-screen bg-[#F9F7F2] paper-texture">
      {/* Hero Section */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-20 left-10 w-64 h-64 bg-[#E65100] rounded-full blur-3xl"></div>
          <div className="absolute bottom-20 right-10 w-96 h-96 bg-[#4A6C6F] rounded-full blur-3xl"></div>
        </div>
        
        <div className="relative max-w-7xl mx-auto px-6 py-20 md:py-32">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center"
          >
            <h1 data-testid="landing-hero-title" className="font-heading text-5xl sm:text-6xl lg:text-7xl font-bold text-[#1A1D1E] tracking-tight mb-6">
              Learn Smarter with
              <span className="block mt-2 text-[#E65100]">AI-Powered Kits</span>
            </h1>
            <p data-testid="landing-hero-subtitle" className="text-lg sm:text-xl text-[#2D3133] max-w-2xl mx-auto mb-8">
              Transform any content into personalized learning materials: summaries, flashcards, audio lessons, illustrations, and more.
            </p>
            <Link
              to="/auth"
              data-testid="get-started-btn"
              className="inline-block bg-[#E65100] text-white px-8 py-4 text-lg font-semibold rounded-md hard-shadow hover:translate-y-[-2px] hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] active:translate-y-[2px] active:shadow-none transition-all"
            >
              Get Started Free
            </Link>
          </motion.div>
          
          <motion.div 
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="mt-16 relative"
          >
            <div className="bg-white border-2 border-[#1A1D1E] rounded-lg hard-shadow p-4 max-w-4xl mx-auto">
              <img 
                src="https://images.unsplash.com/photo-1763811938846-0de457436794?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTY2NzR8MHwxfHNlYXJjaHwxfHxzdHVkZW50JTIwc3R1ZHlpbmclMjBtb2Rlcm4lMjBsaWJyYXJ5fGVufDB8fHx8MTc2NTU1MDcwMHww&ixlib=rb-4.1.0&q=85"
                alt="Student studying"
                className="w-full h-[400px] object-cover rounded-md"
              />
            </div>
          </motion.div>
        </div>
      </div>

      {/* Features Section */}
      <div className="max-w-7xl mx-auto px-6 py-20">
        <h2 className="font-heading text-4xl md:text-5xl font-bold text-center text-[#1A1D1E] mb-16">
          Everything You Need to Learn
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              viewport={{ once: true }}
              className="bg-white border-2 border-[#1A1D1E] rounded-lg p-6 hover:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] transition-all"
            >
              <feature.icon className="w-12 h-12 text-[#E65100] mb-4" />
              <h3 className="font-heading text-2xl font-semibold mb-2">{feature.title}</h3>
              <p className="text-[#2D3133]">{feature.description}</p>
            </motion.div>
          ))}
        </div>
      </div>

      {/* CTA Section */}
      <div className="bg-[#E65100] py-20">
        <div className="max-w-4xl mx-auto text-center px-6">
          <h2 className="font-heading text-4xl md:text-5xl font-bold text-white mb-6">
            Start Your Learning Journey Today
          </h2>
          <p className="text-xl text-white/90 mb-8">
            Join thousands of students creating personalized learning kits with AI
          </p>
          <Link
            to="/auth"
            data-testid="cta-signup-btn"
            className="inline-block bg-white text-[#E65100] px-8 py-4 text-lg font-semibold rounded-md hard-shadow hover:translate-y-[-2px] active:translate-y-[2px] active:shadow-none transition-all"
          >
            Create Your First Kit
          </Link>
        </div>
      </div>

      {/* Footer */}
      <div className="bg-[#1A1D1E] text-white py-8">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <p className="text-sm">© 2024 EduCrate. Powered by AI. Built for learners.</p>
        </div>
      </div>
    </div>
  );
}