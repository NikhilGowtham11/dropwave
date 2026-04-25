const superheroes = [
  'Iron Man', 'Spider-Man', 'Thor', 'Hulk', 'Black Widow', 'Captain America', 'Doctor Strange', 
  'Black Panther', 'Scarlet Witch', 'Ant-Man', 'Captain Marvel', 'Deadpool', 'Wolverine', 
  'Batman', 'Superman', 'Wonder Woman', 'The Flash', 'Aquaman', 'Cyborg', 'Shazam',
  'Green Lantern', 'Nightwing', 'Starfire', 'Raven', 'Beast Boy', 'Thanos', 'Loki', 'Joker'
];

export const generateDeviceName = () => {
  return superheroes[Math.floor(Math.random() * superheroes.length)];
};

export const detectDevice = () => {
  const ua = navigator.userAgent;
  let deviceType = 'desktop';
  if (/Mobile|Android|iP(hone|od|ad)/.test(ua)) {
    deviceType = 'mobile';
  }
  
  let browser = 'unknown';
  if (ua.includes('Firefox')) browser = 'Firefox';
  else if (ua.includes('Chrome')) browser = 'Chrome';
  else if (ua.includes('Safari')) browser = 'Safari';
  else if (ua.includes('Edge')) browser = 'Edge';

  return { deviceType, browser };
};
