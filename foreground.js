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
    root.appendChild(container);

    // Send parent URL to iframe (onload + limited retries)
    const send = () => {
      const to = new URL(iframe.src).origin; // 必须是 http/https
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


