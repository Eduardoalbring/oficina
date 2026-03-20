// ============ DASHBOARD PAGE ============
const Dashboard = {
  async render() {
    const main = document.getElementById('main-content');
    main.innerHTML = '<div class="loading-spinner"><div class="spinner"></div></div>';

    try {
      const [metricas, atividades, mensais] = await Promise.all([
        electronAPI.dashboard.metricas(),
        electronAPI.dashboard.atividadesRecentes(),
        electronAPI.dashboard.metricasMensais(),
      ]);

      main.innerHTML = `
        <div class="fade-in">
          <div class="page-header">
            <div>
              <h1 class="page-title">Dashboard</h1>
              <p class="page-subtitle">Visão geral da oficina</p>
            </div>
          </div>

          <!-- Metric Cards -->
          <div class="cards-grid">
            <div class="metric-card">
              <div class="metric-icon blue">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/></svg>
              </div>
              <div class="metric-info">
                <h3>${metricas.totalClientes}</h3>
                <p>Clientes</p>
              </div>
            </div>

            <div class="metric-card">
              <div class="metric-icon cyan">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2"/><circle cx="7" cy="17" r="2"/><path d="M9 17h6"/><circle cx="17" cy="17" r="2"/></svg>
              </div>
              <div class="metric-info">
                <h3>${metricas.totalVeiculos}</h3>
                <p>Veículos</p>
              </div>
            </div>

            <div class="metric-card">
              <div class="metric-icon orange">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
              </div>
              <div class="metric-info">
                <h3>${metricas.orcamentosPendentes}</h3>
                <p>Orçamentos Pendentes</p>
              </div>
            </div>

            <div class="metric-card">
              <div class="metric-icon purple">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>
              </div>
              <div class="metric-info">
                <h3>${metricas.servicosAndamento}</h3>
                <p>OS em Andamento</p>
              </div>
            </div>

            <div class="metric-card">
              <div class="metric-icon green">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
              </div>
              <div class="metric-info">
                <h3>${Helpers.formatMoney(metricas.faturamentoMes)}</h3>
                <p>Faturamento do Mês</p>
              </div>
            </div>

            <div class="metric-card">
              <div class="metric-icon ${metricas.lucroMes >= 0 ? 'green' : 'red'}">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></svg>
              </div>
              <div class="metric-info">
                <h3>${Helpers.formatMoney(metricas.lucroMes)}</h3>
                <p>Lucro do Mês</p>
              </div>
            </div>
          </div>

          <!-- Charts & Activity -->
          <div class="grid-2" style="margin-bottom:24px">
            <div class="card">
              <div class="card-header">
                <span class="card-title">Faturamento Mensal</span>
              </div>
              <div class="chart-container" id="chart-faturamento"></div>
            </div>

            <div class="card">
              <div class="card-header">
                <span class="card-title">Atividades Recentes</span>
              </div>
              <div class="activity-list" id="activity-list"></div>
            </div>
          </div>
        </div>
      `;

      // Render chart
      this.renderChart(mensais.faturamentoPorMes);

      // Render activities
      this.renderActivities(atividades);

    } catch (err) {
      console.error('Dashboard error:', err);
      main.innerHTML = '<div class="empty-state"><h3>Erro ao carregar dashboard</h3></div>';
    }
  },

  renderChart(data) {
    const container = document.getElementById('chart-faturamento');
    if (!container) return;

    const sortedData = [...(data || [])].sort((a, b) => a.mes.localeCompare(b.mes)).slice(-6);

    if (sortedData.length === 0) {
      container.innerHTML = '<div class="empty-state" style="padding:20px"><p>Sem dados ainda</p></div>';
      return;
    }

    const maxValue = Math.max(...sortedData.map(d => d.total), 1);

    let html = '<div class="chart-bar-group">';
    sortedData.forEach(item => {
      const height = Math.max((item.total / maxValue) * 160, 4);
      html += `
        <div class="chart-bar" style="height:${height}px" title="${Helpers.formatMoney(item.total)}">
          <span class="chart-bar-label">${Helpers.getMonthName(item.mes)}</span>
        </div>
      `;
    });
    html += '</div>';
    container.innerHTML = html;
  },

  renderActivities(atividades) {
    const container = document.getElementById('activity-list');
    if (!container) return;

    if (!atividades || atividades.length === 0) {
      container.innerHTML = '<div class="empty-state" style="padding:20px"><p>Nenhuma atividade recente</p></div>';
      return;
    }

    const icons = {
      orcamento: { icon: '📋', bg: 'rgba(59,130,246,0.15)' },
      servico: { icon: '🔧', bg: 'rgba(168,85,247,0.15)' },
      cliente: { icon: '👤', bg: 'rgba(34,197,94,0.15)' },
    };

    container.innerHTML = atividades.map(a => {
      const info = icons[a.tipo] || icons.cliente;
      return `
        <div class="activity-item">
          <div class="activity-icon" style="background:${info.bg}">${info.icon}</div>
          <div class="activity-info">
            <p>${Helpers.truncate(a.descricao, 40)}</p>
            <span>${a.cliente_nome || ''} · ${Helpers.timeAgo(a.criado_em)}</span>
          </div>
          ${Helpers.getStatusBadge(a.status)}
        </div>
      `;
    }).join('');
  }
};
