import React from 'react';

export function PageStaggerWrapper({ children }: { children: React.ReactNode }) {
  return <div>{children}</div>;
}

export function PageStaggerItem({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return <div className={className}>{children}</div>;
}
