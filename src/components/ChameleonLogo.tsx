import React from 'react';

interface ChameleonLogoProps {
  className?: string;
  size?: number;
}

export const ChameleonLogo: React.FC<ChameleonLogoProps> = ({ className = 'w-7 h-7', size }) => {
  return (
    <img
      src="/logo.png"
      alt="ChameleonSQL Logo"
      className={`object-contain select-none ${className}`}
      style={size ? { width: size, height: size } : undefined}
      loading="eager"
    />
  );
};
