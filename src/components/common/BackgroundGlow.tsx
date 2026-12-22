import React from 'react';

export const BackgroundGlow: React.FC = () => {
  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0 select-none">
      <div className="absolute inset-0 bg-[#080811]" />

      <div 
        className="absolute -top-[25%] -left-[10%] w-[55vw] h-[55vw] rounded-full opacity-20 blur-[130px]"
        style={{
          background: 'radial-gradient(circle, rgba(147, 51, 234, 0.45) 0%, rgba(88, 28, 135, 0.2) 60%, transparent 100%)',
        }}
      />

      <div 
        className="absolute top-[20%] -right-[15%] w-[50vw] h-[50vw] rounded-full opacity-20 blur-[140px]"
        style={{
          background: 'radial-gradient(circle, rgba(59, 130, 246, 0.35) 0%, rgba(30, 58, 138, 0.2) 60%, transparent 100%)',
        }}
      />

      <div 
        className="absolute -bottom-[20%] left-[20%] w-[45vw] h-[45vw] rounded-full opacity-15 blur-[120px]"
        style={{
          background: 'radial-gradient(circle, rgba(124, 58, 237, 0.35) 0%, rgba(15, 23, 42, 0.1) 70%, transparent 100%)',
        }}
      />

      <div 
        className="absolute inset-0 opacity-[0.02]"
        style={{
          backgroundImage: 'radial-gradient(rgba(255, 255, 255, 0.3) 1px, transparent 1px)',
          backgroundSize: '36px 36px',
        }}
      />
    </div>
  );
};
