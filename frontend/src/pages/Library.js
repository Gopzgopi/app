import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { ArrowLeft, BookOpen } from 'lucide-react';
import { Button } from '../components/ui/button';
import { motion } from 'framer-motion';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function Library({ user }) {
  const [kits, setKits] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchKits();
  }, []);

  const fetchKits = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get(`${API}/kits`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setKits(res.data);
    } catch (error) {
      console.error('Error fetching kits:', error);
    } finally {
      setLoading(false);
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

      <div className="max-w-7xl mx-auto px-6 py-12">
        <div className="mb-8">
          <h1 className="font-heading text-5xl font-bold text-[#1A1D1E] mb-4">
            Your Library
          </h1>
          <p className="text-xl text-[#2D3133]">
            All your learning kits in one place
          </p>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <p className="text-xl text-[#2D3133]">Loading your library...</p>
          </div>
        ) : kits.length === 0 ? (
          <div className="text-center py-12 bg-white border-2 border-[#1A1D1E] rounded-lg">
            <BookOpen className="w-16 h-16 text-[#E65100] mx-auto mb-4" />
            <p className="text-xl text-[#2D3133] mb-4">Your library is empty</p>
            <Link to="/create">
              <Button className="bg-[#E65100] hover:bg-[#BF360C] text-white">
                Create Your First Kit
              </Button>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {kits.map((kit, index) => (
              <motion.div
                key={kit.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <Link to={`/kit/${kit.id}`} data-testid={`library-kit-${kit.id}`}>
                  <div className="bg-white border-2 border-[#1A1D1E] rounded-lg p-6 hover:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] transition-all cursor-pointer h-full">
                    <h3 className="font-heading text-2xl font-semibold mb-2 line-clamp-2">
                      {kit.title}
                    </h3>
                    <p className="text-[#2D3133] text-sm line-clamp-3 mb-4">
                      {kit.content.substring(0, 150)}...
                    </p>
                    <div className="text-xs text-[#4A6C6F]">
                      {new Date(kit.created_at).toLocaleDateString()}
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}