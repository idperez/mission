import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Drawer } from 'vaul';
import './mobile-chat-drawer.css';

interface ChatSheetProps {
  host: HTMLElement;
  panel: HTMLElement;
  launcher: HTMLElement;
  layer: HTMLElement;
  open: boolean;
  close: () => void;
}

const restingFraction = .95;
const dragSlop = 8;

// Keep the provider's original DOM, including its draft, transcript and event listeners.
function WidgetSlot({ host, panel }: Pick<ChatSheetProps, 'host' | 'panel'>) {
  const slot = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const parent = host.parentNode!;
    slot.current!.append(host);
    panel.removeAttribute('role');
    // The modal scroll lock sees only the shadow host. Keep transcript gestures
    // inside its scroll container, where CSS contains scroll at either edge.
    const messages = panel.querySelector<HTMLElement>('[part="messages"]');
    let readingHistory = false;
    const showLatest = () => {
      if (messages && !readingHistory) messages.scrollTop = messages.scrollHeight;
    };
    const keepScrollLocal = (event: Event) => {
      event.stopPropagation();
      readingHistory = true;
    };
    const trackScroll = () => {
      if (messages && messages.scrollHeight - messages.clientHeight - messages.scrollTop <= 2) {
        readingHistory = false;
      }
    };
    // Measure after moving the widget. The provider scrolls as text arrives;
    // the observer keeps the same end in view while the keyboard changes size.
    const transcriptResize = new ResizeObserver(showLatest);
    if (messages) {
      transcriptResize.observe(messages);
      messages.addEventListener('scroll', trackScroll, { passive: true });
      showLatest();
    }
    const resumeOnSend = () => { readingHistory = false; };
    panel.addEventListener('submit', resumeOnSend, true);
    messages?.addEventListener('touchmove', keepScrollLocal, { passive: true });
    messages?.addEventListener('wheel', keepScrollLocal, { passive: true });
    return () => {
      transcriptResize.disconnect();
      panel.removeEventListener('submit', resumeOnSend, true);
      messages?.removeEventListener('scroll', trackScroll);
      messages?.removeEventListener('touchmove', keepScrollLocal);
      messages?.removeEventListener('wheel', keepScrollLocal);
      parent.appendChild(host);
      panel.setAttribute('role', 'dialog');
    };
  }, [host, panel]);
  return <div ref={slot} className="chat-drawer-slot" />;
}

function ChatSheet({ host, panel, launcher, layer, open, close }: ChatSheetProps) {
  const [height, setHeight] = useState(layer.clientHeight);
  const [expanded, setExpanded] = useState(false);
  const [typing, setTyping] = useState(false);
  const pressY = useRef(0);
  const moved = useRef(false);
  const handle = useRef<HTMLDivElement>(null);
  const sheet = useRef<HTMLDivElement>(null);
  // Vaul measures its portal container when the snap points change. Use the
  // visible viewport so the composer stays above the phone keyboard.
  const stops = useMemo(() => [Math.round(height * restingFraction) + 'px', height + 'px'], [height]);
  useLayoutEffect(() => {
    const observer = new ResizeObserver(() => setHeight(layer.clientHeight));
    observer.observe(layer);
    return () => observer.disconnect();
  }, [layer]);
  useLayoutEffect(() => {
    setExpanded(false);
    setTyping(false);
    if (!open) return;
    const input = panel.querySelector<HTMLInputElement>('[part="input"]');
    if (!input) return;
    const form = input.form;
    const send = form?.querySelector<HTMLButtonElement>('[part="send"]');
    let dismissAfterSend = false;
    const viewport = window.visualViewport;
    const visibleHeight = () => viewport?.height ?? window.innerHeight;
    let editing = false;
    let keyboardSeen = false;
    let restingHeight = visibleHeight();
    let width = window.innerWidth;
    const start = () => {
      if (editing) return;
      editing = true;
      keyboardSeen = false;
      setTyping(true);
      setExpanded(false);
    };
    const finish = () => {
      editing = false;
      keyboardSeen = false;
      setTyping(false);
      if (host.shadowRoot?.activeElement === input) input.blur();
    };
    const resize = () => {
      if (viewport && viewport.scale !== 1) return;
      if (window.innerWidth !== width) {
        width = window.innerWidth;
        restingHeight = layer.parentElement!.clientHeight;
      }
      const lostHeight = restingHeight - visibleHeight();
      if (!editing) {
        if (host.shadowRoot?.activeElement !== input) {
          restingHeight = visibleHeight();
          return;
        }
        if (lostHeight <= 120) return;
        start();
      }
      // The keyboard's native dismiss control can restore the viewport without
      // blurring the input. Allow for the address bar settling at a new height.
      if (lostHeight > 120) keyboardSeen = true;
      if (keyboardSeen && lostHeight < 80) finish();
    };
    const blur = () => {
      if (editing && !keyboardSeen) finish();
    };
    // The provider also calls focus() when a streamed reply finishes. Only a
    // tap, text entry, or an opening keyboard should start a typing session.
    const rememberHeight = () => {
      if (dismissAfterSend && send && !send.disabled) {
        // The provider re-enables Send and calls focus() as a reply finishes.
        // Consume that focus before it can bring the software keyboard back.
        dismissAfterSend = false;
        input.blur();
        return;
      }
      if (!editing) restingHeight = visibleHeight();
    };
    const submit = () => {
      // Capture before the provider clears the submitted text.
      if (!input.value.trim() || send?.disabled) return;
      dismissAfterSend = true;
      input.blur();
    };
    const allowEditing = () => { dismissAfterSend = false; };
    form?.addEventListener('submit', submit, true);
    input.addEventListener('pointerdown', allowEditing);
    input.addEventListener('focus', rememberHeight);
    input.addEventListener('click', start);
    input.addEventListener('beforeinput', start);
    input.addEventListener('blur', blur);
    const resizeTarget = viewport ?? window;
    resizeTarget.addEventListener('resize', resize);
    return () => {
      form?.removeEventListener('submit', submit, true);
      input.removeEventListener('pointerdown', allowEditing);
      input.removeEventListener('focus', rememberHeight);
      input.removeEventListener('click', start);
      input.removeEventListener('beforeinput', start);
      input.removeEventListener('blur', blur);
      resizeTarget.removeEventListener('resize', resize);
    };
  }, [open, panel, host, layer]);

  return <Drawer.Root open={open} onOpenChange={next => { if (!next) close(); }}
    container={layer} snapPoints={stops} activeSnapPoint={stops[expanded ? 1 : 0]}
    setActiveSnapPoint={point => { if (point !== null) setExpanded(point === stops[1]); }}
    snapToSequentialPoint handleOnly repositionInputs={false} fadeFromIndex={0}>
    <Drawer.Portal>
      <Drawer.Overlay className="chat-drawer-overlay" />
      <Drawer.Content ref={sheet} className="chat-drawer-sheet" data-typing={open && typing || undefined} aria-describedby={undefined}
        onKeyDownCapture={event => {
          // Radix cannot see tabbable elements inside the provider's shadow root.
          if (event.key !== 'Tab') return;
          const controls = Array.from(panel.querySelectorAll<HTMLElement>('button:enabled, input:enabled, a[href]'))
            .filter(el => !el.inert && el.getClientRects().length);
          const edge = event.shiftKey ? controls.at(-1) : controls[0];
          const exit = event.shiftKey ? controls[0] : controls.at(-1);
          const topControl = handle.current ?? sheet.current?.querySelector<HTMLButtonElement>('.chat-drawer-done');
          if (document.activeElement === topControl && edge) {
            event.preventDefault();
            edge.focus();
          } else if (exit && host.shadowRoot?.activeElement === exit) {
            event.preventDefault();
            topControl?.focus();
          }
        }}
        onOpenAutoFocus={event => { event.preventDefault(); sheet.current?.focus({ preventScroll: true }); }}
        onCloseAutoFocus={event => {
          event.preventDefault();
          if (!launcher.hidden) launcher.focus({ preventScroll: true });
        }}>
        <Drawer.Title className="sr-only">Ask MISSION</Drawer.Title>
        <div className="chat-drawer-interior"
          onPointerMove={() => {
            const el = sheet.current;
            if (el?.classList.contains('vaul-dragging')) {
              el.style.setProperty('--drag-height', (layer.getBoundingClientRect().bottom - el.getBoundingClientRect().top) + 'px');
            }
          }}
          onPointerUp={() => sheet.current?.style.removeProperty('--drag-height')}
          onPointerCancel={() => sheet.current?.style.removeProperty('--drag-height')}>
          {typing ? <button type="button" className="chat-drawer-done"
            onClick={() => {
              const input = panel.querySelector<HTMLInputElement>('[part="input"]');
              input?.blur();
            }}>Done typing</button> : <Drawer.Handle ref={handle} className="chat-drawer-handle" preventCycle
            role="button" aria-hidden={false} tabIndex={0} aria-expanded={expanded}
            aria-label={expanded ? 'Collapse chat' : 'Expand chat'}
            onPointerDownCapture={event => { pressY.current = event.clientY; moved.current = false; }}
            onPointerMoveCapture={event => {
              if (Math.abs(event.clientY - pressY.current) > dragSlop) moved.current = true;
            }}
            onPointerUpCapture={event => {
              const distanceToRest = expanded ? height - Math.round(height * restingFraction) : 0;
              if (event.clientY - pressY.current > distanceToRest + dragSlop) close();
            }}
            onClick={() => { if (!moved.current) setExpanded(!expanded); }}
            onKeyDown={event => {
              if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                setExpanded(!expanded);
              }
            }} />}
          <WidgetSlot host={host} panel={panel} />
        </div>
      </Drawer.Content>
    </Drawer.Portal>
  </Drawer.Root>;
}

export function createChatDrawer(host: HTMLElement, panel: HTMLElement, launcher: HTMLElement, close: () => void) {
  const frame = document.createElement('div');
  frame.className = 'chat-drawer-frame';
  const layer = document.createElement('div');
  layer.className = 'chat-drawer-layer';
  frame.append(layer);
  document.body.append(frame);
  const root = createRoot(layer);
  return {
    setOpen(open: boolean) { root.render(<ChatSheet {...{ host, panel, launcher, close, layer, open }} />); },
    destroy() { root.unmount(); frame.remove(); },
  };
}
