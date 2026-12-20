'use client';

import { useEffect, useRef } from 'react';
import { HERO_DATA } from '@/data/portfolio';
import { DockIcon } from '@/components/ui/Icons';
import { $$, awaitFonts, canHoverPointer, getGsap, prefersReducedMotion } from '@/lib/gsap';

export function HeroSection() {
  const heroRef = useRef<HTMLElement>(null);
  const dockRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const hero = heroRef.current;
    const dock = dockRef.current;
    if (!hero || !dock) return;

    const root = document.documentElement;
    if (prefersReducedMotion()) {
      root.classList.remove('js');
      return;
    }

    const { gsap, ScrollTrigger, SplitText } = getGsap();
    const ac = new AbortController();
    const ctx = gsap.context(() => {}, hero);
    let cancelled = false;

    const canHover = canHoverPointer();

    const run = () => {
      const bg = hero.querySelector<HTMLElement>('.hero__bg');
      const nameEl = hero.querySelector<HTMLElement>('[data-in="name"]');
      const profile = hero.querySelector<HTMLElement>('[data-in="profile"]');
      const h1 = hero.querySelector<HTMLElement>('[data-in="title"]');
      const script = hero.querySelector<HTMLElement>('[data-in="script"]');
      const chips = $$('[data-in="chip"]', hero);
      const quote = hero.querySelector<HTMLElement>('[data-in="quote"]');
      const icons = $$('.ico', dock);
      const featured = hero.querySelector<HTMLElement>('[data-in="featured"]');
      const titleWrap = hero.querySelector<HTMLElement>('[data-parallax="title"]');

      if (!bg || !nameEl || !profile || !h1 || !script || !quote || !featured || !titleWrap) {
        return;
      }

      const floatChips = () => {
        chips.forEach((chip, i) => {
          gsap.to(chip, {
            yPercent: i ? 16 : -16,
            rotate: i ? 2.5 : -2.5,
            duration: 2.6 + i * 0.7,
            ease: 'sine.inOut',
            repeat: -1,
            yoyo: true,
          });
        });
      };

      const dockMagnify = () => {
        if (!canHover) return;
        const setters = icons.map((el) => ({
          el,
          w: gsap.quickTo(el, 'width', { duration: 0.25, ease: 'power3.out' }),
          h: gsap.quickTo(el, 'height', { duration: 0.25, ease: 'power3.out' }),
        }));

        const getBase = () => parseFloat(getComputedStyle(dock).getPropertyValue('--ico')) || 56;
        const getGap = () => parseFloat(getComputedStyle(dock).columnGap || getComputedStyle(dock).gap) || 14;
        const centerIdx = (icons.length - 1) / 2;

        dock.addEventListener(
          'pointermove',
          (e) => {
            const base = getBase();
            const gap = getGap();
            const dockRect = dock.getBoundingClientRect();
            const relX = e.clientX - (dockRect.left + dockRect.width / 2);

            setters.forEach(({ w, h }, i) => {
              const restCenter = (i - centerIdx) * (base + gap);
              const d = Math.abs(relX - restCenter);
              const k = Math.exp(-Math.pow(d / (base * 1.25), 2));
              const size = base + 26 * k;
              w(size);
              h(size);
            });
          },
          { signal: ac.signal }
        );
        dock.addEventListener(
          'pointerleave',
          () => {
            const base = getBase();
            setters.forEach(({ w, h }) => {
              w(base);
              h(base);
            });
          },
          { signal: ac.signal }
        );
      };

      const mouseParallax = () => {
        if (!canHover) return;
        const layers = [
          { el: bg, depth: -22 },
          { el: titleWrap, depth: 14 },
          { el: profile, depth: 8 },
          { el: featured, depth: 8 },
          ...chips.map((el) => ({ el, depth: 12 * parseFloat(el.dataset.depth || '1') })),
        ].map((l) => ({
          ...l,
          x: gsap.quickTo(l.el, 'x', { duration: 0.9, ease: 'power3.out' }),
          y: gsap.quickTo(l.el, 'y', { duration: 0.9, ease: 'power3.out' }),
        }));

        hero.addEventListener(
          'pointermove',
          (e) => {
            const nx = e.clientX / window.innerWidth - 0.5;
            const ny = e.clientY / window.innerHeight - 0.5;
            layers.forEach((l) => {
              l.x(nx * l.depth * 2);
              l.y(ny * l.depth * 2);
            });
          },
          { signal: ac.signal }
        );
        hero.addEventListener(
          'pointerleave',
          () => layers.forEach((l) => {
            l.x(0);
            l.y(0);
          }),
          { signal: ac.signal }
        );
      };

      const hoverLift = () => {
        if (!canHover) return;
        const nameDotHover = nameEl.querySelector<HTMLElement>('[data-dot="true"]');
        if (nameDotHover) {
          nameEl.addEventListener(
            'mouseenter',
            () => {
              gsap.killTweensOf(nameDotHover);
              gsap
                .timeline()
                .to(nameDotHover, { y: -12, scaleX: 0.88, scaleY: 1.18, duration: 0.16, ease: 'power2.out' })
                .to(nameDotHover, { y: 0, scaleX: 1.26, scaleY: 0.74, duration: 0.14, ease: 'power2.in' })
                .to(nameDotHover, { scaleX: 1, scaleY: 1, duration: 0.34, ease: 'elastic.out(1.2, 0.45)' });
            },
            { signal: ac.signal }
          );
        }
        [profile, featured].forEach((card) => {
          card.addEventListener(
            'mouseenter',
            () => gsap.to(card, { scale: 1.03, duration: 0.4, overwrite: 'auto' }),
            { signal: ac.signal }
          );
          card.addEventListener(
            'mouseleave',
            () => gsap.to(card, { scale: 1, duration: 0.5, overwrite: 'auto' }),
            { signal: ac.signal }
          );
        });
      };

      const setupScrollFX = () => {
        const st = { trigger: hero, start: 'top top', end: 'bottom top', scrub: true };
        gsap.fromTo(bg, { yPercent: 0 }, { yPercent: 14, ease: 'none', immediateRender: false, scrollTrigger: st });
        gsap.fromTo(
          titleWrap,
          { yPercent: 0, opacity: 1 },
          { yPercent: -22, opacity: 0.15, ease: 'none', immediateRender: false, scrollTrigger: st }
        );
        gsap.fromTo(
          [profile, nameEl],
          { yPercent: 0, opacity: 1 },
          {
            yPercent: -60,
            opacity: 0,
            ease: 'none',
            immediateRender: false,
            scrollTrigger: { ...st, end: '45% top' },
          }
        );
        gsap.fromTo(
          [quote, featured],
          { yPercent: 0, opacity: 1 },
          {
            yPercent: 45,
            opacity: 0,
            ease: 'none',
            immediateRender: false,
            scrollTrigger: { ...st, end: '55% top' },
          }
        );
      };

      const afterIntro = () => {
        floatChips();
        dockMagnify();
        mouseParallax();
        hoverLift();
        setupScrollFX();
        ScrollTrigger.refresh();
      };

      const split = SplitText.create(h1, {
        type: 'lines,words',
        linesClass: 'line',
        mask: 'lines',
      });

      const nameSegs = $$('[data-seg="true"]', nameEl);
      const nameDot = nameEl.querySelector<HTMLElement>('[data-dot="true"]');
      const nameTrack = nameEl.querySelector<HTMLElement>('.hero__name-track');
      gsap.set([h1, script, quote, nameEl], { autoAlpha: 1 });

      // Exact BestPortfolio.in ballistic dot-bounce wordmark physics (linear X + smooth parabolic Y + spring settle)
      let nameLoopActive = true;
      let nameLoopTimer: number | null = null;
      let nameVisible = true;
      const nameIO =
        typeof IntersectionObserver !== 'undefined'
          ? new IntersectionObserver(([entry]) => {
              nameVisible = entry.isIntersecting;
            })
          : null;
      if (nameIO) nameIO.observe(nameEl);

      const playNameBounce = () => {
        if (!nameLoopActive || !nameDot || !nameTrack || nameSegs.length === 0) return;

        // Lock width once so looping never shifts surrounding layout
        if (!nameTrack.style.width) {
          nameTrack.style.width = `${Math.ceil(nameTrack.offsetWidth)}px`;
        }

        const fs = parseFloat(getComputedStyle(nameTrack).fontSize) || 18;
        const dotLeft = nameDot.offsetLeft;
        // Exact landing spots: trailing right edge of each segment; final segment lands at 0
        const targets = nameSegs.map((seg) => seg.offsetLeft + seg.offsetWidth - dotLeft + 0.04 * fs);
        targets[targets.length - 1] = 0;

        const arcBase = 1.05 * fs;
        const startX = -dotLeft - 0.9 * fs;

        gsap.killTweensOf([...nameSegs, nameDot]);
        gsap.set(nameSegs, { opacity: 0, y: 0.25 * fs });
        gsap.set(nameDot, { x: startX, y: 0, opacity: 1, scaleX: 1, scaleY: 1 });

        const sub = gsap.timeline({
          onComplete: () => {
            if (!nameLoopActive) return;
            nameLoopTimer = window.setTimeout(() => {
              if (!nameLoopActive) return;
              if (document.hidden || !nameVisible) {
                nameLoopTimer = window.setTimeout(playNameBounce, 1200);
                return;
              }
              // Smooth fade-out then replay just like BestPortfolio's wordmark
              gsap.to(nameSegs, {
                opacity: 0,
                y: -6,
                duration: 0.22,
                ease: 'power2.in',
                onComplete: () => {
                  if (nameLoopActive) playNameBounce();
                },
              });
            }, 3000);
          },
        });

        let prevX = startX;
        let t = 0;

        targets.forEach((tx, idx) => {
          const seg = nameSegs[idx];
          const dur = idx === 0 ? 0.42 : 0.36;
          const peak = -arcBase * (idx === 0 ? 1.15 : 0.85);

          // Linear horizontal travel gives silky constant parabolic velocity
          sub.to(nameDot, { x: tx, duration: dur, ease: 'none' }, t);

          // Simultaneous smooth vertical arc + squash/stretch (0 -> peak at 48% -> ground at 100%)
          sub.to(
            nameDot,
            {
              keyframes: [
                { y: peak, scaleY: 1.12, scaleX: 0.9, duration: dur * 0.48, ease: 'sine.out' },
                { y: 0, scaleY: 0.78, scaleX: 1.22, duration: dur * 0.52, ease: 'sine.in' },
              ],
            },
            t
          );

          const landT = t + dur;

          // Snappy spring recovery on impact + smooth syllable rise underneath
          sub.to(
            nameDot,
            { scaleY: 1, scaleX: 1, duration: 0.34, ease: 'elastic.out(1.25, 0.42)' },
            landT
          );
          sub.to(
            seg,
            { opacity: 1, y: 0, duration: 0.32, ease: 'power4.out' },
            landT
          );

          prevX = tx;
          t = landT;
        });

        // Final tiny settle hop at rest (matches BestPortfolio's ending bounce!)
        sub.to(
          nameDot,
          {
            keyframes: [
              { y: -0.22 * arcBase, duration: 0.14, ease: 'power2.out' },
              { y: 0, duration: 0.14, ease: 'power2.in' },
            ],
          },
          t + 0.04
        );
        // Suppress unused lint warning cleanly
        void prevX;
      };

      const tl = gsap.timeline({
        defaults: { ease: 'power3.out' },
        onComplete: () => {
          split.revert();
          gsap.set([h1, script, profile, nameEl, quote, featured], {
            clearProps: 'clipPath,transform,opacity,visibility',
          });
          gsap.set(icons, { clearProps: 'transform,opacity' });
          $$('[data-in]', hero).forEach((e) => e.removeAttribute('data-in'));
          dock.removeAttribute('data-in');
          ctx.add(afterIntro);
        },
      });

      tl.fromTo(bg, { scale: 1.22 }, { scale: 1, duration: 2.4, ease: 'expo.out' }, 0)
        .call(playNameBounce, [], 0.24)
        .fromTo(
          profile,
          { autoAlpha: 0, y: -48, scale: 0.94 },
          { autoAlpha: 1, y: 0, scale: 1, duration: 1.1 },
          0.45
        )
        .from(
          split.words,
          {
            yPercent: 115,
            rotate: 4,
            transformOrigin: '0% 100%',
            duration: 1.15,
            stagger: 0.08,
            ease: 'power4.out',
          },
          0.55
        )
        .fromTo(
          script,
          { clipPath: 'inset(-25% 100% -25% 0%)', y: 24 },
          { clipPath: 'inset(-25% -6% -25% -6%)', y: 0, duration: 1.5, ease: 'power2.inOut' },
          '-=0.55'
        )
        .fromTo(
          chips,
          { autoAlpha: 0, scale: 0, rotate: -22 },
          { autoAlpha: 1, scale: 1, rotate: 0, duration: 1, ease: 'back.out(2.4)', stagger: 0.18 },
          '-=0.7'
        )
        .fromTo(quote, { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 1 }, '-=0.9')
        .fromTo(featured, { autoAlpha: 0, x: 90 }, { autoAlpha: 1, x: 0, duration: 1.1 }, '<0.1')
        .fromTo(dock, { autoAlpha: 0, y: 90 }, { autoAlpha: 1, y: 0, duration: 1 }, '<-0.1')
        .from(
          icons,
          {
            scale: 0.3,
            y: 36,
            opacity: 0,
            duration: 0.9,
            ease: 'back.out(2.6)',
            stagger: 0.09,
          },
          '<0.25'
        );

      // Dock active indicator + contrast theme when scrolled past hero
      const dockLinks = $$('a', dock);
      dockLinks.forEach((a) => {
        const href = a.getAttribute('href');
        const target = href ? document.querySelector(href) : null;
        if (!target) return;
        ScrollTrigger.create({
          trigger: target,
          start: 'top 55%',
          end: 'bottom 55%',
          onToggle: (self) => {
            if (!self.isActive) return;
            dockLinks.forEach((x) => x.classList.toggle('is-active', x === a));
          },
        });
      });

      const syncDockTheme = () => {
        const pastHero = hero.getBoundingClientRect().bottom <= window.innerHeight * 0.9;
        dock.classList.toggle('dock--light', pastHero);
      };
      syncDockTheme();
      ScrollTrigger.create({
        trigger: hero,
        start: 'top top',
        end: 'bottom 90%',
        onLeave: () => dock.classList.add('dock--light'),
        onEnterBack: () => dock.classList.remove('dock--light'),
      });

      ac.signal.addEventListener('abort', () => {
        nameLoopActive = false;
        if (nameLoopTimer) window.clearTimeout(nameLoopTimer);
        nameIO?.disconnect();
      });
    };

    awaitFonts().then(() => {
      if (cancelled) return;
      ctx.add(run);
    });

    window.addEventListener('error', () => root.classList.remove('js'), { signal: ac.signal });

    return () => {
      cancelled = true;
      ac.abort();
      ctx.revert();
    };
  }, []);

  return (
    <>
      <header className="hero" id="home" ref={heroRef}>
        <div className="hero__bg" data-parallax="bg" aria-hidden="true" />
        <div className="hero__top">
          <a
            className="glass profile"
            href={HERO_DATA.profile.href}
            aria-label={HERO_DATA.profile.ariaLabel}
            data-in="profile"
          >
            <img
              src={HERO_DATA.profile.avatarSrc}
              alt={HERO_DATA.profile.avatarAlt}
              width={88}
              height={94}
            />
            <div>
              <div className="profile__row">
                <b>{HERO_DATA.profile.name}</b>
                <span>{HERO_DATA.profile.role}</span>
              </div>
              <p>{HERO_DATA.profile.bio}</p>
            </div>
          </a>
          <div className="hero__name" data-in="name">
            <span className="sr-only">{HERO_DATA.name}</span>
            <span className="hero__name-track" aria-hidden="true">
              <span className="hero__name-seg" data-seg="true">Nu</span>
              <span className="hero__name-seg" data-seg="true">pur</span>
              <span className="hero__name-seg" data-seg="true">{' '}Shah</span>
              <span className="hero__name-dot" data-dot="true" />
            </span>
          </div>
        </div>

        <div className="hero__center">
          <div className="hero__title" data-parallax="title">
            <h1 data-in="title">{HERO_DATA.headline}</h1>
            <span className="script" data-in="script">
              {HERO_DATA.scriptLine}
            </span>
            {HERO_DATA.chips.map((chip) => (
              <div className={chip.className} data-in="chip" data-depth={chip.depth} key={chip.label}>
                <span className="chip__dot">✦</span>
                {chip.label}
              </div>
            ))}
          </div>
        </div>

        <div className="hero__bottom">
          <div className="quote" data-in="quote">
            {HERO_DATA.quote.map((line) => (
              <p key={line}>{line}</p>
            ))}
          </div>

          <a className="glass featured" href={HERO_DATA.featured.href} data-in="featured">
            <div className="thumb" />
            <div>
              <b>{HERO_DATA.featured.title}</b>
              <span>{HERO_DATA.featured.subtitle}</span>
            </div>
          </a>
        </div>
      </header>

      <div className="dock-wrap">
        <nav className="dock" aria-label="Quick navigation" data-in="dock" ref={dockRef}>
          {HERO_DATA.dock.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className={item.defaultActive ? 'is-active' : undefined}
              aria-label={item.label}
            >
              <span className={`ico ${item.gradientClass}`}>
                <DockIcon type={item.icon} />
              </span>
            </a>
          ))}
        </nav>
      </div>
    </>
  );
}
