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

// Keep the provider's original DOM, including its draft, transcript and event listeners.
function WidgetSlot({ host, panel }: Pick<ChatSheetProps, 'host' | 'panel'>) {
  const slot = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const parent = host.parentNode!;
    slot.current!.append(host);
    panel.removeAttribute('role');
    // The modal scroll lock sees only the shadow host. Keep transcript gestures
    // inside its scroll container, where CSS contains scroll at either edge.
    const messages = panel.querySelector('[part="messages"]');
    const keepScrollLocal = (event: Event) => event.stopPropagation();
    messages?.addEventListener('touchmove', keepScrollLocal, { passive: true });
    messages?.addEventListener('wheel', keepScrollLocal, { passive: true });
    return () => {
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
  const pressY = useRef(0);
  const moved = useRef(false);
  const handle = useRef<HTMLDivElement>(null);
  const sheet = useRef<HTMLDivElement>(null);
  // Vaul measures its portal container when the snap points change. Use the
  // visible viewport so the composer stays above the phone keyboard.
  const stops = useMemo(() => [Math.round(height * .8) + 'px', Math.round(height * .96) + 'px'], [height]);
  useLayoutEffect(() => {
    const observer = new ResizeObserver(() => {
      setHeight(layer.clientHeight);
      if (host.shadowRoot?.activeElement?.matches('input')) setExpanded(true);
    });
    observer.observe(layer);
    return () => observer.disconnect();
  }, [host, layer]);
  useLayoutEffect(() => {
    if (open) setExpanded(false);
  }, [open]);

  return <Drawer.Root open={open} onOpenChange={next => { if (!next) close(); }}
    container={layer} snapPoints={stops} activeSnapPoint={stops[expanded ? 1 : 0]}
    setActiveSnapPoint={point => { if (point !== null) setExpanded(point === stops[1]); }}
    snapToSequentialPoint handleOnly repositionInputs={false} fadeFromIndex={0}>
    <Drawer.Portal>
      <Drawer.Overlay className="chat-drawer-overlay" />
      <Drawer.Content ref={sheet} className="chat-drawer-sheet" aria-describedby={undefined}
        onKeyDownCapture={event => {
          // Radix cannot see tabbable elements inside the provider's shadow root.
          if (event.key !== 'Tab') return;
          const controls = Array.from(panel.querySelectorAll<HTMLElement>('button:enabled, input:enabled, a[href]'))
            .filter(el => !el.inert && el.getClientRects().length);
          const edge = event.shiftKey ? controls.at(-1) : controls[0];
          const exit = event.shiftKey ? controls[0] : controls.at(-1);
          if (document.activeElement === handle.current && edge) {
            event.preventDefault();
            edge.focus();
          } else if (exit && host.shadowRoot?.activeElement === exit) {
            event.preventDefault();
            handle.current?.focus();
          }
        }}
        onOpenAutoFocus={event => { event.preventDefault(); handle.current?.focus({ preventScroll: true }); }}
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
          <Drawer.Handle ref={handle} className="chat-drawer-handle" preventCycle
            role="button" aria-hidden={false} tabIndex={0} aria-expanded={expanded}
            aria-label={expanded ? 'Collapse chat' : 'Expand chat'}
            onPointerDownCapture={event => { pressY.current = event.clientY; moved.current = false; }}
            onPointerMoveCapture={event => {
              if (Math.abs(event.clientY - pressY.current) > 8) moved.current = true;
            }}
            onPointerUpCapture={event => {
              // Vaul's velocity snap handles flicks; a long, slow pull should also dismiss.
              if (!expanded && event.clientY - pressY.current > height * .28) close();
            }}
            onClick={() => { if (!moved.current) setExpanded(!expanded); }}
            onKeyDown={event => {
              if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                setExpanded(!expanded);
              }
            }} />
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
