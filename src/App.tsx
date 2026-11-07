import { useState } from 'react';
import { SnailPathGame } from './components/SnailPathGame';
import { StartMenu } from './components/StartMenu';
import {
  loadGameProgress,
  resetGameProgress,
  saveGameProgress,
  type SavedGameProgress,
} from './utils/gameStorage';

export function App() {
  const [screen, setScreen] = useState<'menu' | 'game'>('menu');
  const [progress, setProgress] = useState<SavedGameProgress>(() =>
    loadGameProgress()
  );
  const [sessionKey, setSessionKey] = useState<number>(0);

  const handleContinue = () => {
    saveGameProgress(progress);
    setScreen('game');
  };

  const handleNewGame = () => {
    const fresh = resetGameProgress();
    setProgress(fresh);
    setSessionKey((prev) => prev + 1);
    setScreen('game');
  };

  if (screen === 'menu') {
    return (
      <StartMenu
        savedLevel={progress.level}
        onContinue={handleContinue}
        onNewGame={handleNewGame}
      />
    );
  }

  return (
    <SnailPathGame
      key={sessionKey}
      initialLevel={progress.level}
      initialIsReversed={progress.isReversed}
      onProgressChange={(level, isReversed) => setProgress({ level, isReversed })}
      onReturnToMenu={() => setScreen('menu')}
    />
  );
}

export default App;
