import React from 'react';

const SpaceBackground: React.FC = () => {
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none z-0 overflow-hidden bg-[#050810]"
    >
      {/* Supplied deep-space body background image, naturally layered */}
      <div
        className="absolute inset-0 bg-cover bg-top bg-no-repeat opacity-75"
        style={{
          backgroundImage: "url('/images/space-body-bg.jpg')",
        }}
      />

      {/* Atmospheric vignette for seamless section continuity and text contrast */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(5, 8, 16, 0.45) 0%, rgba(5, 8, 16, 0.28) 38%, rgba(5, 8, 16, 0.82) 82%, #050810 100%)',
        }}
      />
    </div>
  );
};

export default SpaceBackground;
