import React from 'react';

interface SandboxLogoProps {
  className?: string;
  size?: number;
}

export const SandboxLogo: React.FC<SandboxLogoProps> = ({ className = 'w-7 h-7', size }) => {
  return (
    <img
      src="/logo.png"
      alt="SandboxSQL Logo"
      className={`object-contain select-none rounded-md ${className}`}
      style={size ? { width: size, height: size } : undefined}
      loading="eager"
    />
  );
};

