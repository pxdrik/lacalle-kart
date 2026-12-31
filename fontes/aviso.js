// Se o jogo nao abrir, mostra na tela o que aconteceu, para dar para tirar um print
(() => {
  const erros = [];
  const anota = (m) => { if (m && erros.length < 8) erros.push(String(m).slice(0, 240)); };
  let caixa = null;
  const mostra = (titulo, mesmoAberto) => {
    if ((window.lacalleAbriu && !mesmoAberto) || caixa || !document.body) return;
    const aviso = document.getElementById('status-notice');
    anota(aviso && aviso.innerText.trim());
    caixa = document.createElement('div');
    caixa.id = 'lacalle-aviso';
    caixa.style.cssText = 'position:fixed;inset:0;z-index:99;padding:20px;overflow:auto;background:#0a0a0a;color:#fff;font:15px/1.45 monospace';
    const texto = document.createElement('pre');
    texto.style.cssText = 'white-space:pre-wrap;word-break:break-word';
    texto.textContent = titulo + '\n\nTire um print desta tela.\n\n' + (erros.join('\n') || 'sem mensagem de erro')
      + '\n\n' + navigator.userAgent + '\ntela ' + innerWidth + 'x' + innerHeight + ' @' + devicePixelRatio;
    const botao = document.createElement('button');
    botao.textContent = 'Limpar e tentar de novo';
    botao.style.cssText = 'font:16px sans-serif;padding:14px 18px;background:#e3000f;color:#fff;border:0;border-radius:6px';
    botao.onclick = async () => {
      try {
        for (const r of await navigator.serviceWorker.getRegistrations()) await r.unregister();
        for (const k of await caches.keys()) await caches.delete(k);
      } catch (e) { /* sem service worker */ }
      location.reload();
    };
    caixa.append(texto, botao);
    document.body.appendChild(caixa);
  };
  addEventListener('error', (e) => {
    anota(e.message || (e.target && e.target.src && 'não carregou ' + e.target.src));
    setTimeout(() => mostra('O jogo parou ao abrir'), 8000);
  }, true);
  addEventListener('unhandledrejection', (e) => anota(e.reason && (e.reason.message || e.reason)));
  addEventListener('webglcontextlost', () => { anota('WebGL context lost'); setTimeout(() => mostra('O vídeo do jogo parou', true), 3000); }, true);
  const original = console.error;
  console.error = (...a) => { anota(a.join(' ')); original.apply(console, a); };
  let parado = 0;
  const vigia = setInterval(() => {
    if (window.lacalleAbriu) { clearInterval(vigia); return; }
    const barra = document.getElementById('status-progress');
    parado = !barra || barra.value >= barra.max ? parado + 1 : 0;      // so conta depois de baixar tudo
    if (parado >= 40) mostra('O jogo baixou mas não abriu');
  }, 1000);
})();
