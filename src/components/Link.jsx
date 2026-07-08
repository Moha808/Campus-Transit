import React from 'react';

export const Link = ({ to, children, className, onClick }) => {
  const handleClick = (e) => {
    if (onClick) onClick(e);
    if (!to.startsWith('#')) {
      e.preventDefault();
      window.history.pushState({}, '', to);
      window.dispatchEvent(new PopStateEvent('popstate'));
    }
  };

  return (
    <a href={to} className={className} onClick={handleClick}>
      {children}
    </a>
  );
};
