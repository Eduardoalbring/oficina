// ============ PDF EXPORT UTILITIES ============
const PDFExport = {
  async exportOrcamento(orcamento) {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();

    // Header
    doc.setFontSize(20);
    doc.setTextColor(40, 40, 40);
    doc.text('Sistema Oficina', 14, 22);

    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text('Orçamento', 14, 30);

    // Info
    doc.setFontSize(12);
    doc.setTextColor(40);
    doc.text(`Orçamento: ${orcamento.titulo || 'Sem Título'}`, 14, 42);
    doc.setFontSize(10);
    doc.text(`Cliente: ${orcamento.cliente_nome || '-'}`, 14, 50);
    if (orcamento.veiculo_placa) {
      doc.text(`Veículo: ${orcamento.veiculo_marca || ''} ${orcamento.veiculo_modelo || ''} - ${orcamento.veiculo_placa}`, 14, 56);
    }
    doc.text(`Data: ${Helpers.formatDate(orcamento.criado_em)}`, 14, orcamento.veiculo_placa ? 62 : 56);
    doc.text(`Status: ${orcamento.status}`, 14, orcamento.veiculo_placa ? 68 : 62);

    // Items table
    const itens = orcamento.itens || [];
    const tableData = itens.map(item => [
      item.descricao || '-',
      item.categoria || '-',
      item.quantidade?.toString() || '1',
      Helpers.formatMoney(item.valor_unitario),
      Helpers.formatMoney((item.quantidade || 1) * (item.valor_unitario || 0)),
    ]);

    const startY = orcamento.veiculo_placa ? 76 : 70;

    doc.autoTable({
      startY,
      head: [['Descrição', 'Categoria', 'Qtd', 'Valor Unit.', 'Subtotal']],
      body: tableData,
      theme: 'striped',
      headStyles: { fillColor: [59, 130, 246] },
      styles: { fontSize: 9 },
    });

    // Totals
    const totalItens = itens.reduce((sum, i) => sum + (i.quantidade || 1) * (i.valor_unitario || 0), 0);
    const maoDeObra = orcamento.mao_de_obra || 0;
    const desconto = orcamento.desconto || 0;
    const total = totalItens + maoDeObra - desconto;

    const finalY = doc.lastAutoTable.finalY + 10;
    doc.setFontSize(10);
    doc.text(`Subtotal Peças: ${Helpers.formatMoney(totalItens)}`, 130, finalY);
    doc.text(`Mão de Obra: ${Helpers.formatMoney(maoDeObra)}`, 130, finalY + 6);
    doc.text(`Desconto: ${Helpers.formatMoney(desconto)}`, 130, finalY + 12);
    doc.setFontSize(12);
    doc.setFont(undefined, 'bold');
    doc.text(`TOTAL: ${Helpers.formatMoney(total)}`, 130, finalY + 22);

    // Save
    doc.save(`orcamento_${orcamento.id}_${Date.now()}.pdf`);
  },

  async exportOS(servico) {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();

    doc.setFontSize(20);
    doc.setTextColor(40, 40, 40);
    doc.text('Sistema Oficina', 14, 22);

    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text('Ordem de Serviço', 14, 30);

    doc.setFontSize(12);
    doc.setTextColor(40);
    doc.text(`OS #${servico.id} - ${servico.titulo || 'Sem Título'}`, 14, 42);
    doc.setFontSize(10);
    doc.text(`Cliente: ${servico.cliente_nome || '-'}`, 14, 50);
    if (servico.veiculo_placa) {
      doc.text(`Veículo: ${servico.veiculo_marca || ''} ${servico.veiculo_modelo || ''} - ${servico.veiculo_placa}`, 14, 56);
    }
    doc.text(`Status: ${servico.status}`, 14, servico.veiculo_placa ? 62 : 56);
    doc.text(`Prioridade: ${servico.prioridade}`, 14, servico.veiculo_placa ? 68 : 62);

    if (servico.descricao) {
      const startDescY = servico.veiculo_placa ? 78 : 72;
      doc.text('Descrição:', 14, startDescY);
      doc.setFontSize(9);
      const splitDesc = doc.splitTextToSize(servico.descricao, 180);
      doc.text(splitDesc, 14, startDescY + 6);
    }

    doc.save(`os_${servico.id}_${Date.now()}.pdf`);
  }
};
