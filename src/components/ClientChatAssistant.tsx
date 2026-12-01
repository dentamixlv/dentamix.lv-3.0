'use client';

import React, { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import ChatAssistantSkeleton from './ChatAssistantSkeleton';

const ChatAssistant = dynamic(() => import('./ChatAssistant'), {
  ssr: false,
  loading: () => <ChatAssistantSkeleton />,
});

export default function ClientChatAssistant() {
  const [shouldLoad, setShouldLoad] = useState(false);
  const [openedByClick, setOpenedByClick] = useState(false);

  useEffect(() => {
    if (shouldLoad) return;

    let idleId: number | undefined;
    let timeoutId: ReturnType<typeof setTimeout> | undefined;

    if (typeof window !== 'undefined' && 'requestIdleCallback' in window) {
      idleId = (window as any).requestIdleCallback(
        () => setShouldLoad(true),
        { timeout: 3000 }
      );
    } else {
      timeoutId = setTimeout(() => setShouldLoad(true), 2500);
    }

    return () => {
      if (idleId !== undefined && typeof window !== 'undefined' && 'cancelIdleCallback' in window) {
        (window as any).cancelIdleCallback(idleId);
      }
      if (timeoutId !== undefined) {
        clearTimeout(timeoutId);
      }
    };
  }, [shouldLoad]);

  if (!shouldLoad) {
    return (
      <ChatAssistantSkeleton
        onClick={() => {
          setOpenedByClick(true);
          setShouldLoad(true);
        }}
      />
    );
  }

  return <ChatAssistant initialOpen={openedByClick} />;
}
