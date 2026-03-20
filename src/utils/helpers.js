// ============ HELPER UTILITIES ============
const Helpers = {
  formatMoney(value) {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value || 0);
  },

  formatDate(dateStr) {
    if (!dateStr) return '-';
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString('pt-BR');
    } catch {
      return dateStr;
    }
  },

  formatDateTime(dateStr) {
    if (!dateStr) return '-';
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString('pt-BR') + ' ' + date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    } catch {
      return dateStr;
    }
  },

  timeAgo(dateStr) {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    const now = new Date();
    const diffMs = now - date;
    const diffMin = Math.floor(diffMs / 60000);
    const diffHr = Math.floor(diffMin / 60);
    const diffDay = Math.floor(diffHr / 24);

    if (diffMin < 1) return 'agora';
    if (diffMin < 60) return `${diffMin}min atrás`;
    if (diffHr < 24) return `${diffHr}h atrás`;
    if (diffDay < 7) return `${diffDay}d atrás`;
    return Helpers.formatDate(dateStr);
  },

  getStatusBadge(status) {
    const map = {
      rascunho: { label: 'Rascunho', class: 'badge-gray' },
      enviado: { label: 'Enviado', class: 'badge-blue' },
      aprovado: { label: 'Aprovado', class: 'badge-green' },
      rejeitado: { label: 'Rejeitado', class: 'badge-red' },
      pendente: { label: 'Pendente', class: 'badge-yellow' },
      em_andamento: { label: 'Em Andamento', class: 'badge-blue' },
      concluido: { label: 'Concluído', class: 'badge-green' },
      cancelado: { label: 'Cancelado', class: 'badge-red' },
      pago: { label: 'Pago', class: 'badge-green' },
      previsto: { label: 'Previsto', class: 'badge-yellow' },
      novo: { label: 'Novo', class: 'badge-cyan' },
    };
    const info = map[status] || { label: status || '-', class: 'badge-gray' };
    return `<span class="badge ${info.class}">${info.label}</span>`;
  },

  getPrioridadeBadge(prioridade) {
    const map = {
      baixa: { label: 'Baixa', class: 'badge-gray' },
      normal: { label: 'Normal', class: 'badge-blue' },
      alta: { label: 'Alta', class: 'badge-orange' },
      urgente: { label: 'Urgente', class: 'badge-red' },
    };
    const info = map[prioridade] || { label: prioridade || '-', class: 'badge-gray' };
    return `<span class="badge ${info.class}">${info.label}</span>`;
  },

  debounce(fn, delay = 300) {
    let timer;
    return (...args) => {
      clearTimeout(timer);
      timer = setTimeout(() => fn(...args), delay);
    };
  },

  getMonthName(mesStr) {
    if (!mesStr) return '';
    const [year, month] = mesStr.split('-');
    const months = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
    return months[parseInt(month) - 1] + '/' + year.slice(2);
  },

  truncate(str, len = 30) {
    if (!str) return '';
    return str.length > len ? str.slice(0, len) + '...' : str;
  }
};
