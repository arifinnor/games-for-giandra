import { useEffect, useState } from 'react';

const readIsPortrait = (): boolean => window.innerHeight > window.innerWidth;

export function useIsPortrait(): boolean {
  const [isPortrait, setIsPortrait] = useState<boolean>(readIsPortrait);
  useEffect(() => {
    const onResize = () => setIsPortrait(readIsPortrait());
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);
  return isPortrait;
}
