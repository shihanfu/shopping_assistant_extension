(() => {
  if (window.self !== window.top) return;
  const containerId = 'injected-chatbot-container';
  const iframeId = 'injected-chatbot-iframe';
  const minimizedId = 'injected-chatbot-minimized';

  const createUI = () => {
    if (document.getElementById(containerId) || document.getElementById(minimizedId)) return;
    const root = document.body || document.documentElement;

    // Container
    const container = document.createElement('div');
    container.id = containerId;
    container.style.position = 'fixed';
    container.style.display = 'flex';
    container.style.flexDirection = 'column';

    container.style.left = '16px';
    container.style.bottom = '16px';
    container.style.width = '380px';
    container.style.height = '520px';
    container.style.zIndex = '2147483647';
    container.style.borderRadius = '12px';
    container.style.boxShadow = '0 8px 24px rgba(0,0,0,0.25)';
    container.style.overflow = 'hidden';
    container.style.background = 'transparent';
    container.style.userSelect = 'none';

    // ====== one-axis resizers (right & bottom) ======
    const MIN_W = 280, MAX_W = 720;
    const MIN_H = 360, MAX_H = 900;
    const TOP_GAP = 72;      // Minimum gap from viewport top
    const BOTTOM_GAP = 16;   // Container is pinned 16px from bottom
    const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

    // Viewport safety and explicit bottom anchoring
    container.style.top = 'auto';
    container.style.bottom = `${BOTTOM_GAP}px`;
    container.style.boxSizing = 'border-box';
    container.style.setProperty('max-height', `calc(100vh - ${TOP_GAP + BOTTOM_GAP}px)`, 'important');
    container.style.setProperty('max-width', `min(90vw, 720px)`);

    // Read and apply the last saved size
    try {
      const saved = JSON.parse(localStorage.getItem('chatbot:size') || '{}');
      if (saved.w) container.style.width  = Math.min(MAX_W, Math.max(MIN_W, saved.w)) + 'px';
      if (saved.h) container.style.height = Math.min(MAX_H, Math.max(MIN_H, saved.h)) + 'px';
    } catch {}

    // Header with minimize button
    const header = document.createElement('div');
    header.style.height = '36px';
    header.style.display = 'flex';
    header.style.alignItems = 'center';
    header.style.justifyContent = 'space-between';
    header.style.padding = '0 8px 0 12px';
    header.style.background = 'rgba(255,255,255,0.95)';
    header.style.borderBottom = '1px solid rgba(0,0,0,0.06)';
    header.style.fontFamily = 'ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Ubuntu, Cantarell, Noto Sans, Helvetica Neue, Arial, Apple Color Emoji, Segoe UI Emoji';
    header.style.fontSize = '12px';
    header.style.color = '#111827';

    const title = document.createElement('div');
    title.textContent = 'conversational shopping assistant';

    const btn = document.createElement('button');
    btn.setAttribute('aria-label', 'Minimize conversational shopping assistant');
    btn.textContent = '–';
    btn.style.cursor = 'pointer';
    btn.style.border = 'none';
    btn.style.background = 'transparent';
    btn.style.fontSize = '18px';
    btn.style.lineHeight = '1';
    btn.style.padding = '2px 6px';
    btn.style.borderRadius = '6px';
    btn.onmouseenter = () => { btn.style.background = 'rgba(0,0,0,0.06)'; };
    btn.onmouseleave = () => { btn.style.background = 'transparent'; };

    header.appendChild(title);
    header.appendChild(btn);

    // Iframe
    const iframe = document.createElement('iframe');
    iframe.id = iframeId;
    //iframe.src = 'http://localhost:5173/';
    iframe.src = 'http://52.91.223.130/';
    iframe.style.width = '100%';
    // iframe.style.height = 'calc(100% - 36px)';
    iframe.style.border = 'none';
    iframe.style.flexGrow = '1';
    iframe.setAttribute('allow', 'clipboard-read; clipboard-write; microphone; camera;');

    container.appendChild(header);
    container.appendChild(iframe);

    // Right edge: horizontal resize
    const hHandle = document.createElement('div');
    Object.assign(hHandle.style, {
      position: 'absolute',
      top: '36px',            // Avoid the header
      right: '0',
      width: '6px',
      height: 'calc(100% - 36px)',
      cursor: 'ew-resize',
      background: 'transparent',
      zIndex: '3',            // Keep handle above the iframe
    });
    container.appendChild(hHandle);

    // Top edge: vertical resize
    const vHandle = document.createElement('div');
    Object.assign(vHandle.style, {
      position: 'absolute',
      top: '0',
      left: '0',
      width: '100%',
      height: '6px',
      cursor: 'ns-resize',
      background: 'transparent',
      zIndex: '3',
    });
    container.appendChild(vHandle);

    // Shared drag logic
    let resizing = null;
    let startX = 0, startY = 0, startW = 0, startH = 0;

    function startResize(axis, e) {
      e.preventDefault();
      resizing = axis;
      startX = e.clientX;
      startY = e.clientY;
      const rect = container.getBoundingClientRect();
      startW = rect.width;
      startH = rect.height;
      iframe.style.pointerEvents = 'none';
      document.documentElement.style.cursor = (axis === 'x') ? 'ew-resize' : 'ns-resize';
      document.addEventListener('mousemove', onMouseMove);
      document.addEventListener('mouseup', onMouseUp, { once: true });
    }

    function onMouseMove(e) {
      if (!resizing) return;
      if (resizing === 'x') {
        const w = Math.min(MAX_W, Math.max(MIN_W, startW + (e.clientX - startX)));
        container.style.width = w + 'px';
      } else if (resizing === 'y') {
        // Dragging from the top edge: moving cursor up increases height
        const dy = startY - e.clientY;
        const maxHViewport = Math.max(
          MIN_H,
          Math.min(
            MAX_H,
            window.innerHeight - (TOP_GAP + BOTTOM_GAP)
          )
        );
        const newH = Math.min(Math.max(startH + dy, MIN_H), maxHViewport);
        container.style.height = newH + 'px';
      }
    }

    function onMouseUp() {
      if (!resizing) return;
      resizing = null;
      iframe.style.pointerEvents = 'auto';
      document.documentElement.style.cursor = '';
      document.removeEventListener('mousemove', onMouseMove);
      // Persist size
      localStorage.setItem('chatbot:size', JSON.stringify({
        w: parseInt(container.style.width, 10),
        h: parseInt(container.style.height, 10),
      }));
    }

    // Bind events
    hHandle.addEventListener('mousedown', (e) => startResize('x', e));
    vHandle.addEventListener('mousedown', (e) => startResize('y', e));
    root.appendChild(container);

    // Keep height within viewport bounds on window resize
    window.addEventListener('resize', () => {
      const maxHViewport = Math.max(
        MIN_H,
        Math.min(
          MAX_H,
          window.innerHeight - (TOP_GAP + BOTTOM_GAP)
        )
      );
      const curH = parseInt(container.style.height || '520', 10);
      container.style.height = Math.min(Math.max(curH, MIN_H), maxHViewport) + 'px';
    });

    // Send parent URL to iframe (onload + limited retries)
    const send = () => {
      const to = new URL(iframe.src).origin; // Must be http/https
      iframe.contentWindow?.postMessage({ type:'PARENT_URL', url: location.href }, to);
    };
    iframe.addEventListener('load', send);
    let tries = 0;
    const iv = setInterval(() => { if (tries++ > 10) return clearInterval(iv); send(); }, 800);

    // Minimized pill
    let prevDisplay = '';
    const showMinimized = () => {
      if (document.getElementById(minimizedId)) return;

      const inlineDisplay = container.style.display;
      prevDisplay = inlineDisplay && inlineDisplay !== 'none' ? inlineDisplay : '';

      container.style.display = 'none';
      const pill = document.createElement('button');
      pill.id = minimizedId;
      pill.textContent = 'conversational shopping assistant';
      pill.style.position = 'fixed';
      pill.style.left = '16px';
      pill.style.bottom = '16px';
      pill.style.zIndex = '2147483647';
      pill.style.border = 'none';
      pill.style.borderRadius = '9999px';
      pill.style.padding = '10px 14px';
      pill.style.background = '#111827';
      pill.style.color = 'white';
      pill.style.boxShadow = '0 8px 24px rgba(0,0,0,0.25)';
      pill.style.cursor = 'pointer';
      pill.style.fontFamily = header.style.fontFamily;
      pill.style.fontSize = '13px';
      pill.onclick = () => {
        pill.remove();
        if (prevDisplay) {
          container.style.display = prevDisplay;
        } else {
          container.style.removeProperty('display');
        }
        prevDisplay = '';
      };
      root.appendChild(pill);
    };

    btn.onclick = showMinimized;
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => createUI(), { once: true });
  } else {
    createUI();
  }

/*
  const observer = new MutationObserver(() => {
    if (!document.getElementById(containerId) && !document.getElementById(minimizedId)) createUI();
  });
  observer.observe(document.documentElement, { childList: true, subtree: true });
*/
})();


