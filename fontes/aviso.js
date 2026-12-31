// Mostra a etapa do carregamento; se o jogo nao abrir, mostra o que aconteceu, para dar para tirar um print
(() => {
  const VERSAO = '__VERSAO__', CHAVE = 'lacalle-etapa';
  const erros = [], etapas = [];
  const anota = (m) => { if (m && erros.length < 8) erros.push(String(m).slice(0, 240)); };
  const guardar = (v) => { try { v ? localStorage.setItem(CHAVE, v) : localStorage.removeItem(CHAVE); } catch (e) { /* aba anônima */ } };
  let anterior = null;            // só sobra guardado se da última vez o jogo não abriu
  try { anterior = localStorage.getItem(CHAVE); } catch (e) { /* aba anônima */ }
  const dentroDeApp = /GSA\/|FBAN|FBAV|Instagram|Line\/|MicroMsg/.test(navigator.userAgent);
  let caixa = null, linha = null, parado = 0;

  const desenha = () => {
    const status = document.getElementById('status');
    const barra = document.getElementById('status-progress');
    if (!status || !barra) return;
    if (!linha) {
      linha = document.createElement('div');
      linha.id = 'lacalle-etapa';
      linha.style.cssText = 'position:absolute;left:12px;right:12px;bottom:1.5%;text-align:center;white-space:pre-line;color:#cfcfcf;font:12px/1.45 sans-serif';
      status.appendChild(linha);
    }
    const baixou = barra.value >= barra.max;
    const linhas = [etapas.length ? etapas.join(' · ') : baixou ? 'ligando o motor…' : 'baixando… ' + Math.floor(100 * barra.value / barra.max) + '%'];
    if (parado >= 12 || (dentroDeApp && baixou)) linhas.push('Travou? Copie o link e abra no Safari ou no Chrome.');
    if (anterior) linhas.push('Da última vez parou em: ' + anterior);
    linhas.push('versão ' + VERSAO);
    linha.textContent = linhas.join('\n');
  };
  window.lacalleEtapa = (nome) => { etapas.push(nome); guardar(etapas.join(' · ')); desenha(); };
  // a última parte pesada trava a página: dá tempo de escrever a etapa na tela antes
  window.lacalleMotor = (engine) => {
    const ligar = engine.start;
    engine.start = function (...a) {
      window.lacalleEtapa('montando o jogo…');
      return new Promise((r) => requestAnimationFrame(() => setTimeout(r, 50))).then(() => ligar.apply(this, a));
    };
  };
  for (const nome of ['instantiate', 'instantiateStreaming']) {
    const f = window.WebAssembly && WebAssembly[nome];
    if (f) WebAssembly[nome] = (...a) => f.apply(WebAssembly, a).then((r) => { window.lacalleEtapa('motor ok'); return r; });
  }

  const mostra = (titulo, mesmoAberto) => {
    if ((window.lacalleAbriu && !mesmoAberto) || caixa || !document.body) return;
    const aviso = document.getElementById('status-notice');
    anota(aviso && aviso.innerText.trim());
    caixa = document.createElement('div');
    caixa.id = 'lacalle-aviso';
    caixa.dataset.parou = mesmoAberto ? '' : '1';
    caixa.style.cssText = 'position:fixed;inset:0;z-index:99;padding:20px;overflow:auto;background:#0a0a0a;color:#fff;font:15px/1.45 monospace';
    const texto = document.createElement('pre');
    texto.style.cssText = 'white-space:pre-wrap;word-break:break-word';
    texto.textContent = titulo + '\n\nTire um print desta tela.\n\netapas: ' + (etapas.join(' · ') || 'nenhuma') + '\n'
      + (erros.join('\n') || 'sem mensagem de erro') + (anterior ? '\nda última vez: ' + anterior : '')
      + '\n\n' + navigator.userAgent + '\ntela ' + innerWidth + 'x' + innerHeight + ' @' + devicePixelRatio + '\nversão ' + VERSAO
      + (dentroDeApp ? '\n\nEste é o navegador de dentro de um app. Tente no Safari ou no Chrome.' : '');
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
  const falhou = (m, depois) => { anota(m); setTimeout(() => mostra('O jogo parou ao abrir'), depois); };
  addEventListener('error', (e) => falhou(e.message || (e.target && e.target.src && 'não carregou ' + e.target.src), 8000), true);
  addEventListener('unhandledrejection', (e) => falhou(e.reason && (e.reason.message || e.reason), 8000));
  addEventListener('webglcontextlost', () => { anota('WebGL context lost'); setTimeout(() => mostra('O vídeo do jogo parou', true), 3000); }, true);
  const original = console.error;
  console.error = (...a) => { anota(a.join(' ')); original.apply(console, a); };

  const vigia = setInterval(() => {
    if (window.lacalleAbriu) {
      clearInterval(vigia);
      guardar(null);
      if (caixa && caixa.dataset.parou) { caixa.remove(); caixa = null; }     // abriu atrasado: sai da frente
      return;
    }
    const barra = document.getElementById('status-progress');
    parado = barra && barra.value >= barra.max ? parado + 1 : 0;      // só conta depois de baixar tudo
    if (parado === 3 && !etapas.length) guardar('ligando o motor');
    desenha();
    if (parado >= 40) mostra('O jogo baixou mas não abriu');
  }, 1000);
})();
