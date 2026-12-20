import { spring } from 'motion';
import { animate } from 'motion/mini';

const profiles = document.querySelectorAll<HTMLDetailsElement>('[data-staff-profile]');
const compactLayout = window.matchMedia('(width < 48rem)');
const supportsHover = window.matchMedia('(hover: hover) and (pointer: fine)');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const closeCallbacks: (() => void)[] = [];

for (const profile of profiles) {
  const trigger = profile.querySelector('summary');
  const panel = profile.querySelector<HTMLElement>('.profile-panel');
  const disclosure = profile.querySelector<HTMLElement>('.profile-disclosure');
  if (!trigger || !panel || !disclosure) continue;

  let pinned = false;
  let openDelay: number | undefined;
  let closeDelay: number | undefined;
  let reveal: ReturnType<typeof animate> | undefined;
  let accordion: ReturnType<typeof animate> | undefined;

  const clearDelays = () => {
    window.clearTimeout(openDelay);
    window.clearTimeout(closeDelay);
  };

  function settleAccordion(expanded: boolean) {
    profile.open = expanded;
    delete profile.dataset.collapsing;
    delete disclosure.dataset.animating;
    disclosure.inert = false;
    disclosure.style.removeProperty('height');
    disclosure.style.removeProperty('opacity');
  }

  function animateAccordion(expanded: boolean) {
    const height = profile.open ? disclosure.getBoundingClientRect().height : 0;
    const opacity = profile.open ? Number(getComputedStyle(disclosure).opacity) : 0;
    accordion?.cancel();
    accordion = undefined;

    if (reducedMotion.matches) {
      settleAccordion(expanded);
      return;
    }

    profile.open = true;
    profile.toggleAttribute('data-collapsing', !expanded);
    disclosure.inert = !expanded;
    disclosure.dataset.animating = '';
    const targetHeight = expanded ? disclosure.scrollHeight : 0;
    const animation = animate(disclosure, {
      height: [`${height}px`, `${targetHeight}px`],
      opacity: [opacity, Number(expanded)],
    }, {
      type: spring,
      duration: expanded ? 0.24 : 0.17,
      bounce: 0,
    });
    accordion = animation;

    void animation.then(() => {
      if (accordion !== animation) return;
      accordion = undefined;
      settleAccordion(expanded);
    });
  }

  function finishAccordion() {
    if (!accordion) return;
    accordion.cancel();
    accordion = undefined;
    settleAccordion(!profile.hasAttribute('data-collapsing'));
  }

  compactLayout.addEventListener('change', finishAccordion);
  reducedMotion.addEventListener('change', finishAccordion);

  const close = () => {
    clearDelays();
    reveal?.cancel();
    reveal = undefined;
    pinned = false;
    delete profile.dataset.pointerOpen;
    if (compactLayout.matches) {
      if (profile.open && !profile.hasAttribute('data-collapsing')) animateAccordion(false);
    } else {
      profile.open = false;
    }
  };

  const open = (fromPointer: boolean) => {
    const wasOpen = profile.open;
    for (const closeOther of closeCallbacks) {
      if (closeOther !== close) closeOther();
    }
    if (compactLayout.matches) {
      animateAccordion(true);
      return;
    }
    profile.toggleAttribute('data-pointer-open', fromPointer);
    profile.open = true;
    if (wasOpen || !fromPointer || reducedMotion.matches) return;

    reveal = animate(panel, {
      opacity: [0, 1],
      transform: ['translateY(-5px) scale(0.98)', 'translateY(0) scale(1)'],
    }, {
      duration: 0.2,
      ease: [0.32, 0.72, 0, 1],
    });
  };

  closeCallbacks.push(close);

  trigger.addEventListener('pointerenter', (event) => {
    if (compactLayout.matches || !supportsHover.matches || event.pointerType !== 'mouse') return;
    clearDelays();
    if (!profile.open) openDelay = window.setTimeout(() => open(true), 500);
  });

  profile.addEventListener('pointerenter', () => window.clearTimeout(closeDelay));
  profile.addEventListener('pointerleave', () => {
    clearDelays();
    if (!pinned) closeDelay = window.setTimeout(close, 220);
  });

  trigger.addEventListener('click', (event) => {
    event.preventDefault();
    clearDelays();
    if (pinned) {
      close();
    } else {
      pinned = true;
      open(event.detail > 0);
    }
  });

  profile.addEventListener('focusout', (event) => {
    if (!compactLayout.matches && (!(event.relatedTarget instanceof Node) || !profile.contains(event.relatedTarget))) close();
  });

  document.addEventListener('pointerdown', (event) => {
    if (!compactLayout.matches && event.target instanceof Node && !profile.contains(event.target)) close();
  });

  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || !profile.open) return;
    const note = profile.closest('article');
    const restoreFocus = compactLayout.matches && note?.contains(document.activeElement);
    close();
    if (restoreFocus) trigger.focus();
  });
}
