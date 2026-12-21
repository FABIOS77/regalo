import { useEffect, useRef } from 'react';
import { ArrowRight, Music } from 'lucide-react';
import gsap from 'gsap';
import { anniversaryContent } from '../../content/anniversary';
import type { MemoryPhoto } from '../../content/types';
import { resolveAssetUrl } from '../../utils/assets';
import styles from './IntroScreen.module.css';

interface IntroScreenProps {
  heroPhoto: MemoryPhoto;
  audioAvailable: boolean;
  reducedMotion: boolean;
  onEnterSilent: () => void;
  onEnterWithMusic: () => void;
}

export function IntroScreen({
  heroPhoto,
  audioAvailable,
  reducedMotion,
  onEnterSilent,
  onEnterWithMusic,
}: IntroScreenProps) {
  const rootRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (reducedMotion || !rootRef.current) return undefined;
    const ctx = gsap.context(() => {
      gsap.from('[data-intro-reveal]', {
        y: 18,
        opacity: 0,
        duration: 0.9,
        ease: 'power3.out',
        stagger: 0.08,
        clearProps: 'transform,opacity',
      });
    }, rootRef);
    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section
      ref={rootRef}
      className={styles.screen}
      aria-labelledby="intro-title"
    >
      <div className={styles.layout}>
        <div className={styles.copy}>
          <p className={styles.eyebrow} data-intro-reveal="">
            {anniversaryContent.intro.eyebrow}
          </p>
          <h1 id="intro-title" tabIndex={-1} className={styles.title} data-intro-reveal="">
            {anniversaryContent.intro.title}
          </h1>
          <div className={styles.rule} aria-hidden="true" data-intro-reveal="" />
          <p className={styles.subtitle} data-intro-reveal="">
            {anniversaryContent.intro.subtitle}
          </p>
          <div className={styles.actions} data-intro-reveal="">
            <button type="button" className={styles.primaryCta} onClick={onEnterSilent}>
              <span>{anniversaryContent.intro.enterSilentLabel}</span>
              <ArrowRight size={17} aria-hidden="true" />
            </button>

            {audioAvailable && (
              <button type="button" className={styles.secondaryCta} onClick={onEnterWithMusic}>
                <Music size={16} aria-hidden="true" />
                <span>{anniversaryContent.intro.enterWithMusicLabel}</span>
              </button>
            )}
          </div>
        </div>

        <div className={styles.figureWrap} data-intro-reveal="">
          <figure className={styles.frame}>
            <img
              className={styles.heroImage}
              src={resolveAssetUrl(heroPhoto.src)}
              alt={heroPhoto.alt}
              width={heroPhoto.width}
              height={heroPhoto.height}
              style={{ aspectRatio: `${heroPhoto.width} / ${heroPhoto.height}` }}
              decoding="async"
              fetchPriority="high"
            />
          </figure>
        </div>
      </div>
    </section>
  );
}
