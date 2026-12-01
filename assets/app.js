const brl = (v) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const estado = { busca: '', status: '', ordem: { chave: 'codigo', dir: -1 } };

const corpo = document.querySelector('#tabela tbody');
const vazio = document.getElementById('vazio');

function renderTabela() {
  const termo = estado.busca.toLowerCase();
  const linhas = window.DADOS.pedidos
    .filter((p) => (!estado.status || p.status === estado.status)
      && (!termo || `${p.codigo} ${p.cliente}`.toLowerCase().includes(termo)))
    .sort((a, b) => {
      const { chave, dir } = estado.ordem;
      const va = a[chave]; const vb = b[chave];
      return (typeof va === 'string' ? va.localeCompare(vb) : va - vb) * dir;
    });
  corpo.innerHTML = '';
  vazio.hidden = linhas.length > 0;
  for (const p of linhas) {
    const tr = document.createElement('tr');
    const classe = p.status === 'Atrasado' ? 'tag tag--erro' : p.status === 'Em rota' ? 'tag tag--info' : 'tag tag--ok';
    tr.innerHTML = `<td><code>${p.codigo}</code></td><td>${p.cliente}</td><td>${p.cidade}</td>`
      + `<td><span class="${classe}">${p.status}</span></td><td class="num">${p.dias}</td><td class="num">${brl(p.valor)}</td>`;
    corpo.appendChild(tr);
  }
}

function desenharGrafico() {
  const canvas = document.getElementById('chart');
  const dpr = window.devicePixelRatio || 1;
  const largura = canvas.clientWidth || 800;
  const altura = 220;
  canvas.width = largura * dpr; canvas.height = altura * dpr;
  canvas.style.height = `${altura}px`;
  const ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);
  const dias = window.DADOS.dias;
  const max = Math.max(...dias.map((d) => d.prazo + d.atraso)) * 1.15;
  const pad = 28; const larg = (largura - pad * 2) / dias.length;
  ctx.clearRect(0, 0, largura, altura);
  ctx.strokeStyle = getComputedStyle(document.body).getPropertyValue('--linha');
  ctx.fillStyle = getComputedStyle(document.body).getPropertyValue('--suave');
  ctx.font = '11px system-ui, sans-serif';
  for (let i = 0; i <= 4; i++) {
    const y = pad + ((altura - pad * 2) * i) / 4;
    ctx.beginPath(); ctx.moveTo(pad, y); ctx.lineTo(largura - pad, y); ctx.stroke();
  }
  dias.forEach((d, i) => {
    const x = pad + i * larg + larg * 0.2;
    const barra = (altura - pad * 2) * (d.prazo / max);
    const atraso = (altura - pad * 2) * (d.atraso / max);
    ctx.fillStyle = getComputedStyle(document.body).getPropertyValue('--acento');
    ctx.fillRect(x, altura - pad - barra, larg * 0.6, barra);
    ctx.fillStyle = getComputedStyle(document.body).getPropertyValue('--erro');
    ctx.fillRect(x, altura - pad - barra - atraso, larg * 0.6, atraso);
    if (i % 2 === 0) {
      ctx.fillStyle = getComputedStyle(document.body).getPropertyValue('--suave');
      ctx.fillText(d.dia, x - 4, altura - 8);
    }
  });
}

document.getElementById('busca')?.addEventListener('input', (e) => { estado.busca = e.target.value; renderTabela(); });
document.getElementById('status')?.addEventListener('change', (e) => { estado.status = e.target.value; renderTabela(); });
function ordenarPor(botao) {
  const chave = botao.dataset.chave;
  estado.ordem = { chave, dir: estado.ordem.chave === chave ? -estado.ordem.dir : 1 };
  document.querySelectorAll('th[data-chave]').forEach((th) => {
    th.setAttribute('aria-sort', th.dataset.chave === chave
      ? (estado.ordem.dir === 1 ? 'ascending' : 'descending') : 'none');
  });
  renderTabela();
}
document.querySelectorAll('button.ordenar').forEach((botao) => {
  botao.addEventListener('click', () => ordenarPor(botao));
});
document.querySelectorAll('.lateral nav button[data-status]').forEach((botao) => botao.addEventListener('click', () => {
  document.querySelectorAll('.lateral nav button').forEach((b) => b.classList.remove('ativo'));
  botao.classList.add('ativo');
  estado.status = botao.dataset.status;
  document.getElementById('status').value = estado.status;
  renderTabela();
}));
document.getElementById('relatorios')?.addEventListener('click', () => document.getElementById('exportar')?.click());
function pedidosVisiveis() {
  const termo = estado.busca.toLowerCase();
  return window.DADOS.pedidos.filter((p) => (!estado.status || p.status === estado.status)
    && (!termo || `${p.codigo} ${p.cliente}`.toLowerCase().includes(termo)));
}

function linhaCsv(valores) {
  return valores.map((v) => {
    const texto = String(v ?? '');
    return /[;"\n]/.test(texto) ? `"${texto.replace(/"/g, '""')}"` : texto;
  }).join(';');
}

document.getElementById('exportar')?.addEventListener('click', () => {
  const linhas = [['codigo', 'cliente', 'cidade', 'status', 'dias', 'valor']]
    .concat(pedidosVisiveis().map((p) => [p.codigo, p.cliente, p.cidade, p.status, p.dias, p.valor]));
  const csv = '\ufeff' + linhas.map(linhaCsv).join('\r\n');
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  const a = document.createElement('a'); a.href = url; a.download = 'pedidos.csv'; a.click();
  URL.revokeObjectURL(url);
});
document.getElementById('tema')?.addEventListener('click', (evento) => {
  const escuro = document.body.classList.toggle('escuro');
  evento.currentTarget.setAttribute('aria-pressed', String(escuro));
  desenharGrafico();
});
window.addEventListener('resize', desenharGrafico);
renderTabela(); desenharGrafico();
