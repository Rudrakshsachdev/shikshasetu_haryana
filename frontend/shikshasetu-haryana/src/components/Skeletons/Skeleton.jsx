import React from 'react';
import styles from './Skeleton.module.css';

export const SkeletonElement = ({ type = 'text', width, height, style, className = '' }) => {
  let elementClass = styles.skeletonBlock;
  if (type === 'circle') elementClass = styles.skeletonCircle;
  if (type === 'text') elementClass = styles.skeletonText;
  if (type === 'heading') elementClass = styles.skeletonHeading;

  const combinedStyles = {
    width: width || undefined,
    height: height || undefined,
    ...style,
  };

  return (
    <div
      className={`${styles.shimmerWrapper} ${elementClass} ${className}`}
      style={combinedStyles}
    />
  );
};

export const SkeletonCard = ({ children, className = '', style }) => {
  return (
    <div className={`${styles.skeletonCard} ${className}`} style={style}>
      {children}
    </div>
  );
};

export default SkeletonElement;
