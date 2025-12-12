import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { PlusCircle, BookOpen, LogOut, User, Library as LibraryIcon } from 'lucide-react';
import { Button } from '../components/ui/button';
import { motion } from 'framer-motion';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function Dashboard({ user }) {
  const [kits, setKits] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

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

  const handleLogout = () => {
    localStorage.removeItem('token');
    window.location.href = '/';
  };

  return (
    <div data-testid="dashboard" className="min-h-screen bg-[#F9F7F2] paper-texture">
      {/* Header */}
      <div className="bg-white border-b-2 border-[#1A1D1E]">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <Link to="/dashboard" className="font-heading text-3xl font-bold text-[#E65100]">
            EduCrate
          </Link>
          <div className="flex gap-4 items-center">
            <Link to="/library" data-testid="library-link">
              <Button variant="ghost" className="gap-2">
                <LibraryIcon className="w-5 h-5" />
                Library
              </Button>
            </Link>
            <Link to="/profile" data-testid="profile-link">
              <Button variant="ghost" className="gap-2">
                <User className="w-5 h-5" />
                Profile
              </Button>
            </Link>
            <Button onClick={handleLogout} variant="ghost" className="gap-2" data-testid="logout-btn">
              <LogOut className="w-5 h-5" />
              Logout
            </Button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-12">
        <div className="mb-12">
          <h1 className="font-heading text-5xl font-bold text-[#1A1D1E] mb-4">
            Welcome back, {user.name}!
          </h1>
          <p className="text-xl text-[#2D3133]">
            Ready to create your next learning kit?
          </p>
        </div>

        {/* Create New Kit Card */}
        <Link to="/create" data-testid="create-kit-btn">
          <motion.div
            whileHover={{ y: -4 }}
            className="bg-[#E65100] border-2 border-[#1A1D1E] rounded-lg p-8 mb-8 hard-shadow cursor-pointer"
          >
            <div className="flex items-center gap-4">
              <PlusCircle className="w-16 h-16 text-white" />
              <div>
                <h2 className="font-heading text-3xl font-bold text-white mb-2">
                  Create New Learning Kit
                </h2>
                <p className="text-white/90 text-lg">
                  Transform any content into personalized study materials
                </p>
              </div>
            </div>
          </motion.div>
        </Link>

        {/* Recent Kits */}
        <div>
          <h2 className="font-heading text-3xl font-bold text-[#1A1D1E] mb-6">
            Your Learning Kits
          </h2>
          
          {loading ? (
            <div className="text-center py-12">
              <p className="text-xl text-[#2D3133]">Loading your kits...</p>
            </div>
          ) : kits.length === 0 ? (
            <div className="text-center py-12 bg-white border-2 border-[#1A1D1E] rounded-lg">
              <BookOpen className="w-16 h-16 text-[#E65100] mx-auto mb-4" />
              <p className="text-xl text-[#2D3133] mb-4">No learning kits yet</p>
              <p className="text-[#2D3133]">Create your first kit to get started!</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {kits.slice(0, 6).map((kit, index) => (
                <motion.div
                  key={kit.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Link to={`/kit/${kit.id}`} data-testid={`kit-card-${kit.id}`}>
                    <div className="bg-white border-2 border-[#1A1D1E] rounded-lg p-6 hover:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] transition-all cursor-pointer h-full">
                      <h3 className="font-heading text-2xl font-semibold mb-2 line-clamp-2">
                        {kit.title}
                      </h3>
                      <p className="text-[#2D3133] text-sm line-clamp-3">
                        {kit.content.substring(0, 150)}...
                      </p>
                      <div className="mt-4 text-xs text-[#4A6C6F]">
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
    </div>
  );
}