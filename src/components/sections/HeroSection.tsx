'use client';

import { useEffect, useRef } from 'react';
import { HERO_DATA } from '@/data/portfolio';
import { DockIcon } from '@/components/ui/Icons';
import { $$, awaitFonts, canHoverPointer, getGsap, prefersReducedMotion } from '@/lib/gsap';

export function HeroSection() {
  const heroRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const hero = heroRef.current;
    if (!hero) return;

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
      const dock = hero.querySelector<HTMLElement>('[data-in="dock"]');
      const icons = $$('.dock .ico', hero);
      const featured = hero.querySelector<HTMLElement>('[data-in="featured"]');
      const titleWrap = hero.querySelector<HTMLElement>('[data-parallax="title"]');

      if (!bg || !nameEl || !profile || !h1 || !script || !quote || !dock || !featured || !titleWrap) {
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
          sx: gsap.quickTo(el, 'scaleX', { duration: 0.35, ease: 'power3.out' }),
          sy: gsap.quickTo(el, 'scaleY', { duration: 0.35, ease: 'power3.out' }),
          y: gsap.quickTo(el, 'y', { duration: 0.35, ease: 'power3.out' }),
        }));
        gsap.set(icons, { transformOrigin: '50% 100%' });

        dock.addEventListener(
          'pointermove',
          (e) => {
            setters.forEach(({ el, sx, sy, y }) => {
              const r = el.getBoundingClientRect();
              const d = Math.abs(e.clientX - (r.left + r.width / 2));
              const k = Math.exp(-Math.pow(d / 70, 2));
              const scale = 1 + 0.5 * k;
              sx(scale);
              sy(scale);
              y(-14 * k);
            });
          },
          { signal: ac.signal }
        );
        dock.addEventListener(
          'pointerleave',
          () => setters.forEach(({ sx, sy, y }) => {
            sx(1);
            sy(1);
            y(0);
          }),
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

      const afterIntro = () => {
        floatChips();
        dockMagnify();
        mouseParallax();
        hoverLift();
      };

      const split = SplitText.create(h1, {
        type: 'lines,words',
        linesClass: 'line',
        mask: 'lines',
      });

      gsap.set([h1, script, quote], { autoAlpha: 1 });

      const tl = gsap.timeline({
        defaults: { ease: 'power3.out' },
        onComplete: () => {
          split.revert();
          gsap.set([h1, script], { clearProps: 'clipPath,transform,opacity,visibility' });
          $$('[data-in]', hero).forEach((e) => e.removeAttribute('data-in'));
          ctx.add(afterIntro);
        },
      });

      tl.fromTo(bg, { scale: 1.22 }, { scale: 1, duration: 2.4, ease: 'expo.out' }, 0)
        .fromTo(
          nameEl,
          { autoAlpha: 0, y: -24, letterSpacing: '0.6em' },
          { autoAlpha: 1, y: 0, letterSpacing: '0.22em', duration: 1.4 },
          0.25
        )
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

      // Scroll parallax out + dock active indicator
      const st = { trigger: hero, start: 'top top', end: 'bottom top', scrub: true };
      gsap.to(bg, { yPercent: 14, ease: 'none', scrollTrigger: st });
      gsap.to(titleWrap, { yPercent: -22, opacity: 0.15, ease: 'none', scrollTrigger: st });
      gsap.to([profile, nameEl], {
        yPercent: -60,
        opacity: 0,
        ease: 'none',
        scrollTrigger: { ...st, end: '45% top' },
      });
      gsap.to([quote, featured], {
        opacity: 0,
        y: 40,
        ease: 'none',
        scrollTrigger: { ...st, end: '55% top' },
      });

      const dockLinks = $$('.dock a', hero);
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
          {HERO_DATA.name}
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

        <nav className="dock" aria-label="Quick navigation" data-in="dock">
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

        <a className="glass featured" href={HERO_DATA.featured.href} data-in="featured">
          <div className="thumb" />
          <div>
            <b>{HERO_DATA.featured.title}</b>
            <span>{HERO_DATA.featured.subtitle}</span>
          </div>
        </a>
      </div>
    </header>
  );
}
