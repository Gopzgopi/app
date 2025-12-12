import { useState } from 'react';
import { ChevronLeft, ChevronRight, RotateCw } from 'lucide-react';
import { Button } from './ui/button';
import { motion, AnimatePresence } from 'framer-motion';

export default function FlashcardViewer({ flashcards }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const handleNext = () => {
    setFlipped(false);
    setCurrentIndex((prev) => (prev + 1) % flashcards.length);
  };

  const handlePrev = () => {
    setFlipped(false);
    setCurrentIndex((prev) => (prev - 1 + flashcards.length) % flashcards.length);
  };

  const handleFlip = () => {
    setFlipped(!flipped);
  };

  if (!flashcards || flashcards.length === 0) {
    return <div>No flashcards available</div>;
  }

  const currentCard = flashcards[currentIndex];

  return (
    <div className="max-w-3xl mx-auto">
      <div className="mb-6 text-center">
        <p className="text-lg text-[#2D3133]">
          Card {currentIndex + 1} of {flashcards.length}
        </p>
      </div>

      <div className="perspective-container mb-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentIndex}
            initial={{ rotateY: 90, opacity: 0 }}
            animate={{ rotateY: 0, opacity: 1 }}
            exit={{ rotateY: -90, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="relative"
          >
            <div
              onClick={handleFlip}
              data-testid="flashcard"
              className={`relative w-full h-96 cursor-pointer transition-transform duration-500 transform-gpu ${flipped ? '[transform:rotateY(180deg)]' : ''}`}
              style={{ transformStyle: 'preserve-3d' }}
            >
              {/* Front */}
              <div
                className="absolute inset-0 bg-white border-2 border-[#1A1D1E] rounded-lg hard-shadow p-8 flex flex-col items-center justify-center"
                style={{ backfaceVisibility: 'hidden' }}
              >
                <p className="text-sm uppercase tracking-widest text-[#4A6C6F] mb-4">Question</p>
                <p className="font-heading text-3xl font-bold text-[#1A1D1E] text-center">
                  {currentCard.question}
                </p>
                <p className="text-sm text-[#2D3133] mt-8">Click to reveal answer</p>
              </div>

              {/* Back */}
              <div
                className="absolute inset-0 bg-[#E65100] border-2 border-[#1A1D1E] rounded-lg hard-shadow p-8 flex flex-col items-center justify-center"
                style={{
                  backfaceVisibility: 'hidden',
                  transform: 'rotateY(180deg)'
                }}
              >
                <p className="text-sm uppercase tracking-widest text-white/80 mb-4">Answer</p>
                <p className="text-2xl font-semibold text-white text-center">
                  {currentCard.answer}
                </p>
                <p className="text-sm text-white/80 mt-8">Click to see question</p>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="flex justify-center items-center gap-4">
        <Button
          onClick={handlePrev}
          data-testid="prev-flashcard-btn"
          variant="outline"
          className="border-2 border-[#1A1D1E] gap-2"
        >
          <ChevronLeft className="w-5 h-5" />
          Previous
        </Button>
        
        <Button
          onClick={handleFlip}
          data-testid="flip-flashcard-btn"
          className="bg-[#4A6C6F] hover:bg-[#3a5c5f] text-white gap-2"
        >
          <RotateCw className="w-5 h-5" />
          Flip Card
        </Button>
        
        <Button
          onClick={handleNext}
          data-testid="next-flashcard-btn"
          variant="outline"
          className="border-2 border-[#1A1D1E] gap-2"
        >
          Next
          <ChevronRight className="w-5 h-5" />
        </Button>
      </div>
    </div>
  );
}