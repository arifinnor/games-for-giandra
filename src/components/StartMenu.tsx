import React from 'react';
import { calmAudio } from '../audio';
import { PondScene } from './PondScene';
import { Snail } from './Snail';

export interface StartMenuProps {
  savedLevel: number;
  onContinue: () => void;
  onNewGame: () => void;
}

const DECORATIVE_STONE_X = [12, 27, 42, 57, 72, 88];

export const StartMenu: React.FC<StartMenuProps> = ({
  onContinue,
  onNewGame,
}) => {
  const handleContinueClick = () => {
    calmAudio.playStepNote(2);
    onContinue();
  };

  const handleNewGameClick = () => {
    calmAudio.playStepNote(0);
    onNewGame();
  };

  return (
    <div
      data-testid="start-menu"
      className="relative w-screen h-screen overflow-hidden select-none touch-none bg-[#CFDDBF] flex flex-col items-center justify-center"
    >
      {/* Background Calm Atmosphere: Soft meadow gradient */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#DCE6CF] to-[#C5D6B3] pointer-events-none" />

      {/* Rounded pond scene in the meadow */}
      <PondScene />

      {/* Gentle water surface light reflections */}
      <div
        className="absolute top-[32%] left-[30%] w-64 h-32 rounded-full pointer-events-none animate-cloud-drift-a will-change-transform"
        style={{ background: 'radial-gradient(ellipse at center, rgba(255, 255, 255, 0.22) 0%, rgba(255, 255, 255, 0) 70%)' }}
      />
      <div
        className="absolute top-[48%] right-[30%] w-80 h-40 rounded-full pointer-events-none animate-cloud-drift-b will-change-transform"
        style={{ background: 'radial-gradient(ellipse at center, rgba(232, 242, 240, 0.55) 0%, rgba(232, 242, 240, 0) 70%)' }}
      />

      {/* Reed and cattail clusters at the water's edge */}
      <div className="absolute bottom-4 left-6 pointer-events-none opacity-40">
        <svg viewBox="0 0 60 60" className="w-16 h-16">
          <path d="M 12 58 Q 16 35 18 10" stroke="#7FA88C" strokeWidth="3" strokeLinecap="round" fill="none" />
          <path d="M 24 58 Q 28 32 34 16" stroke="#7FA88C" strokeWidth="3" strokeLinecap="round" fill="none" />
          <path d="M 36 58 Q 38 40 42 24" stroke="#7FA88C" strokeWidth="2.5" strokeLinecap="round" fill="none" />
          <rect x="15" y="16" width="6" height="18" rx="3" fill="#A67B5B" />
          <rect x="31" y="22" width="5.5" height="15" rx="2.5" fill="#A67B5B" />
        </svg>
      </div>

      <div className="absolute bottom-6 right-8 pointer-events-none opacity-30">
        <svg viewBox="0 0 60 60" className="w-16 h-16">
          <path d="M 48 58 Q 44 35 40 12" stroke="#7FA88C" strokeWidth="3" strokeLinecap="round" fill="none" />
          <path d="M 36 58 Q 30 32 26 18" stroke="#7FA88C" strokeWidth="3" strokeLinecap="round" fill="none" />
          <path d="M 22 58 Q 20 40 18 26" stroke="#7FA88C" strokeWidth="2.5" strokeLinecap="round" fill="none" />
          <rect x="37" y="18" width="6" height="17" rx="3" fill="#A67B5B" />
          <rect x="23" y="24" width="5.5" height="14" rx="2.5" fill="#A67B5B" />
        </svg>
      </div>

      {/* Decorative horizontal stepping stones along the background snail path */}
      <div className="absolute inset-0 pointer-events-none">
        {DECORATIVE_STONE_X.map((xPos, idx) => (
          <div
            key={idx}
            className="absolute w-20 h-16 -translate-x-1/2 -translate-y-1/2 flex items-center justify-center opacity-85"
            style={{ left: `${xPos}%`, top: '68%' }}
          >
            <svg viewBox="0 0 100 80" className="w-full h-full overflow-visible">
              <ellipse cx="50" cy="46" rx="46" ry="30" fill="#6E9B98" opacity="0.2" />
              <ellipse
                cx="50"
                cy="62"
                rx="47"
                ry="13"
                fill="none"
                stroke="#EAF4F1"
                strokeWidth="2.5"
                opacity="0.5"
              />
              <path
                d="M 12 40 C 10 24 26 12 50 12 C 78 12 92 24 90 40 C 88 56 74 68 50 68 C 24 68 14 56 12 40 Z"
                fill="#D1CFC7"
                stroke="#B8B5AC"
                strokeWidth="2.5"
              />
            </svg>
          </div>
        ))}
      </div>

      {/* Infinite Horizontally Moving Background Snail */}
      <div
        data-testid="menu-background-snail"
        className="absolute left-0 top-[68%] -translate-y-full pointer-events-none z-10 animate-menu-snail-loop"
        style={{ marginTop: '-12px' }}
      >
        <Snail
          orientation="right"
          isMoving={true}
          isWiggling={false}
          isEating={false}
        />
      </div>

      {/* Foreground Menu Content */}
      <div className="relative z-20 flex flex-col items-center gap-6 px-6 -mt-16">
        <h1
          data-testid="menu-title"
          className="text-[#4A453E] bg-[#FAF0E6]/90 border-2 border-[#E4D5C5] rounded-full px-8 py-3 text-3xl sm:text-4xl font-bold tracking-wide shadow-sm"
        >
          Jalur Siput
        </h1>

        <div className="flex flex-col sm:flex-row items-center gap-5 mt-2">
          <button
            type="button"
            data-testid="continue-button"
            onClick={handleContinueClick}
            className="min-h-[84px] min-w-[230px] px-8 py-4 rounded-3xl bg-[#A67B5B] text-[#FAF0E6] border-4 border-[#8B5A3C] shadow-md hover:bg-[#976D4E] active:scale-95 transition-all cursor-pointer flex items-center justify-center gap-4 text-2xl font-semibold"
            style={{ WebkitTapHighlightColor: 'transparent' }}
          >
            <svg
              viewBox="0 0 24 24"
              className="w-7 h-7 shrink-0"
              fill="currentColor"
              aria-hidden="true"
            >
              <path d="M8 5.5v13l11-6.5-11-6.5z" />
            </svg>
            <span>Continue</span>
          </button>

          <button
            type="button"
            data-testid="new-game-button"
            onClick={handleNewGameClick}
            className="min-h-[84px] min-w-[230px] px-8 py-4 rounded-3xl bg-[#FAF0E6] text-[#5C4033] border-4 border-[#D1CFC7] shadow-md hover:bg-[#F2E4D5] active:scale-95 transition-all cursor-pointer flex items-center justify-center gap-4 text-2xl font-semibold"
            style={{ WebkitTapHighlightColor: 'transparent' }}
          >
            <svg
              viewBox="0 0 24 24"
              className="w-7 h-7 shrink-0"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M12 20V10" />
              <path d="M12 14C8 14 5 11 5 7C9 7 12 10 12 14Z" fill="#88B04B" stroke="#6B8E23" />
              <path d="M12 11C16 11 19 8 19 4C15 4 12 7 12 11Z" fill="#9BC53D" stroke="#6B8E23" />
            </svg>
            <span>New Game</span>
          </button>
        </div>
      </div>
    </div>
  );
};
