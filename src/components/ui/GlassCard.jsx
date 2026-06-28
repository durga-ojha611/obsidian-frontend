import React from 'react';

export default function GlassCard({ children, className = '', style = {}, ...props }) {
  return (
    <div 
      className={`glass-card ${className}`} 
      style={{
        padding: '20px',
        ...style
      }}
      {...props}
    >
      {children}
    </div>
  );
}
