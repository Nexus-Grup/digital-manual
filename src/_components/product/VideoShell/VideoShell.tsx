'use client';

import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from 'react';
import Image from 'next/image';
import styles from './VideoShell.module.css';
import luccaPlay from '@/_assets/image/lucca/lucca-play.png';
import luccaHeadphones from '@/_assets/image/lucca/lucca-headphones.png';
import luccaThinking from '@/_assets/image/lucca/lucca-thinking.png';
import { usePathname } from 'next/navigation';
import { useVideos, type PanelTab } from '@/_components/product/context/VideosContext';
import SoundPanel from '@/_components/product/SoundPanel/SoundPanel';
import ChatPanel from '@/_components/product/ChatPanel/ChatPanel';
import { CameraIcon, ChatIcon, WaveIcon } from '@/_components/product/TabIcons/TabIcons';

export type VideoItem = { url: string; title: string };

type Props = {
  videos: VideoItem[];
  audioUrl?: string | null;
  productName?: string;
  productId: string;
  children: ReactNode;
};

const MOBILE_QUERY = '(max-width: 640px)';

function subscribe(cb: () => void) {
  const m = window.matchMedia(MOBILE_QUERY);
  m.addEventListener('change', cb);
  return () => m.removeEventListener('change', cb);
}

function useIsMobile() {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(MOBILE_QUERY).matches,
    () => false,
  );
}

// Accepts youtube.com/watch?v=, youtu.be/, /shorts/ and /embed/
function getYoutubeId(url: string): string | null {
  try {
    const u = new URL(url);
    if (u.hostname.includes('youtu.be')) return u.pathname.slice(1) || null;
    if (u.searchParams.get('v')) return u.searchParams.get('v');
    const match = u.pathname.match(/\/(shorts|embed)\/([^/?]+)/);
    return match ? match[2] : null;
  } catch {
    return null;
  }
}

const OUTSIDE_IGNORE = '[aria-controls="video-panel"], #vlibras-app-root';

const thumb = (id: string) => `https://img.youtube.com/vi/${id}/hqdefault.jpg`;

function PlayIcon() {
  return (
    <svg viewBox="0 0 24 24" width="40%" height="40%" fill="#fff" aria-hidden="true">
      <path d="M8 5v14l11-7z" />
    </svg>
  );
}

export default function VideoShell({ videos, audioUrl, productName, productId, children }: Props) {
  const { tab, open, close, toggleTab, setAvailable } = useVideos();
  const pathname = usePathname();
  const tabsInline = pathname.endsWith('/manual');
  const isMobile = useIsMobile();
  const [current, setCurrent] = useState(0);
  const [playing, setPlaying] = useState(false);
  const panelWrapRef = useRef<HTMLDivElement>(null);

  const hasVideo = videos.length > 0;
  const hasAudio = Boolean(audioUrl);

  useEffect(() => {
    setAvailable({ video: hasVideo, sound: hasAudio, chat: true });
  }, [hasVideo, hasAudio, setAvailable]);

  const [shown, setShown] = useState<PanelTab>('video');
  if (tab && tab !== shown) setShown(tab);

  const videoActive = tab === 'video';
  const [prevVideoActive, setPrevVideoActive] = useState(videoActive);
  if (prevVideoActive !== videoActive) {
    setPrevVideoActive(videoActive);
    if (!videoActive) setPlaying(false);
  }

  useEffect(() => {
    if (!isMobile || !open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
    };
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [isMobile, open, close]);

  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      const target = e.target as Element | null;
      if (!target || panelWrapRef.current?.contains(target)) return;
      if (target.closest(OUTSIDE_IGNORE)) return;
      close();
    };
    document.addEventListener('pointerdown', onPointer);
    return () => document.removeEventListener('pointerdown', onPointer);
  }, [open, close]);

  const main = videos[current] ?? videos[0];
  const mainId = main ? getYoutubeId(main.url) : null;

  const select = (index: number) => {
    setCurrent(index);
    setPlaying(true);
  };

  const panelTitle = shown === 'sound' ? 'Som' : shown === 'chat' ? 'Pergunte ao Lucca' : 'Vídeos';
  const panelLucca = shown === 'sound' ? luccaHeadphones : shown === 'chat' ? luccaThinking : luccaPlay;

  return (
    <div className={styles.shell} data-open={open} data-tab={shown}>
      <div className={styles.backdrop} onClick={close} aria-hidden="true" />

      <div className={styles.panelWrap} ref={panelWrapRef}>
        <div className={styles.clip}>
          <aside
            id="video-panel"
            className={styles.panel}
            aria-label={panelTitle}
            inert={!open}
          >
            <header className={styles.header}>
              <Image
                className={styles.headerLucca}
                src={panelLucca}
                alt=""
                sizes="48px"
              />
              <h2 className={styles.heading}>{panelTitle}</h2>
              <button
                type="button"
                className={styles.close}
                aria-label={`Fechar ${panelTitle.toLowerCase()}`}
                onClick={close}
              >
                ✕
              </button>
            </header>

            {hasVideo && (
              <div className={`${styles.body} ${shown !== 'video' ? styles.paneHidden : ''}`}>
                <div className={styles.player}>
                  {playing && mainId ? (
                    <iframe
                      src={`https://www.youtube-nocookie.com/embed/${mainId}?autoplay=1&rel=0`}
                      title={main.title}
                      allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                      allowFullScreen
                    />
                  ) : (
                    <button
                      type="button"
                      className={styles.playerCover}
                      onClick={() => setPlaying(true)}
                      aria-label={`Reproduzir: ${main.title}`}
                    >
                      {mainId && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={thumb(mainId)} alt="" />
                      )}
                      <span className={styles.playBtn}><PlayIcon /></span>
                    </button>
                  )}
                </div>

                <h3 className={styles.mainTitle}>{main.title}</h3>

                <p className={styles.label}>
                  <span className={styles.labelDesktop}>TODOS OS VÍDEOS</span>
                  <span className={styles.labelMobile}>MAIS VÍDEOS</span>
                </p>

                <ul className={styles.list}>
                  {videos.map((v, i) => {
                    const id = getYoutubeId(v.url);
                    const active = i === current;
                    return (
                      <li key={i} className={active ? styles.liActive : undefined}>
                        <button
                          type="button"
                          className={`${styles.item} ${active ? styles.itemActive : ''}`}
                          aria-current={active ? 'true' : undefined}
                          onClick={() => select(i)}
                        >
                          <span className={styles.itemThumb}>
                            {id && (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img src={thumb(id)} alt="" />
                            )}
                            <span className={styles.playBtnSmall}><PlayIcon /></span>
                          </span>
                          <span className={styles.itemTitle}>{v.title}</span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}

            {hasAudio && (
              <div className={shown !== 'sound' ? styles.paneHidden : undefined}>
                <SoundPanel
                  src={audioUrl as string}
                  productName={productName}
                  active={tab === 'sound'}
                />
              </div>
            )}

            <div className={shown !== 'chat' ? styles.paneHidden : styles.chatPane}>
              <ChatPanel productId={productId} active={tab === 'chat'} />
            </div>
          </aside>
        </div>

        <div
          className={`${styles.tabs} ${tabsInline ? styles.tabsInline : ''}`}
          role="group"
          aria-label="Painel lateral"
        >
          {hasVideo && (
            <button
              type="button"
              className={styles.tab}
              data-active={tab === 'video'}
              onClick={() => toggleTab('video')}
              aria-expanded={tab === 'video'}
              aria-controls="video-panel"
              aria-label={tab === 'video' ? 'Recolher vídeos' : 'Abrir vídeos'}
            >
              <CameraIcon />
            </button>
          )}
          {hasAudio && (
            <button
              type="button"
              className={styles.tab}
              data-active={tab === 'sound'}
              onClick={() => toggleTab('sound')}
              aria-expanded={tab === 'sound'}
              aria-controls="video-panel"
              aria-label={tab === 'sound' ? 'Recolher som' : 'Abrir som'}
            >
              <WaveIcon />
            </button>
          )}
          <button
            type="button"
            className={styles.tab}
            data-active={tab === 'chat'}
            onClick={() => toggleTab('chat')}
            aria-expanded={tab === 'chat'}
            aria-controls="video-panel"
            aria-label={tab === 'chat' ? 'Recolher perguntas ao Lucca' : 'Perguntar ao Lucca'}
          >
            <ChatIcon />
          </button>
        </div>
      </div>

      <div className={styles.content}>{children}</div>
    </div>
  );
}