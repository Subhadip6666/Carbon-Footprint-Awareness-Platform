import { useEffect, useRef, useState } from 'react';

/**
 * Custom hook that applies the Electverse-style scroll-triggered 'in-view' class
 * to elements with anim-* classes. Uses IntersectionObserver like Electverse's
 * Chapter component does with react-intersection-observer.
 *
 * Usage: call useScrollReveal() once in a top-level component (e.g. Dashboard).
 * It will observe all elements with .anim-fadeUp, .anim-slideLeft, etc.
 * and add the .in-view class when they scroll into the viewport.
 */
export function useScrollReveal(containerRef = null) {
  useEffect(() => {
    const root = containerRef?.current || document;
    const animatedElements = root.querySelectorAll(
      '.anim-fadeUp, .anim-slideLeft, .anim-slideRight, .anim-scaleIn, .anim-fadeIn'
    );

    if (animatedElements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in-view');
            observer.unobserve(entry.target); // triggerOnce like Electverse
          }
        });
      },
      {
        threshold: 0.15,
        rootMargin: '0px 0px -50px 0px',
      }
    );

    animatedElements.forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, [containerRef]);
}
