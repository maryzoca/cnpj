let dadosGlobais = null;

// Máscara básica para o CNPJ enquanto digita
document.getElementById('cnpjInput').addEventListener('input', (e) => {
    let value = e.target.value.replace(/\D/g, '');
    if (value.length > 14) value = value.slice(0, 14);
    e.target.value = value; // Aqui você pode evoluir para colocar os pontos/barra
});

async function consultarCNPJ() {
    const cnpj = document.getElementById('cnpjInput').value;
    const loader = document.getElementById('loader');
    const resultado = document.getElementById('resultado');

    if (cnpj.length !== 14) {
        alert("Digite os 14 números do CNPJ.");
        return;
    }

    loader.classList.remove('hidden');
    resultado.classList.add('hidden');

    try {
        const response = await fetch(`https://brasilapi.com.br/api/cnpj/v1/${cnpj}`);
        const data = await response.json();

        if (!response.ok) throw new Error();

        dadosGlobais = data;
        exibir(data);
    } catch (err) {
        alert("Erro ao buscar CNPJ. Verifique o número e tente novamente.");
    } finally {
        loader.classList.add('hidden');
    }
}

function exibir(d) {
    const container = document.getElementById('dadosConteudo');
    document.getElementById('resultado').classList.remove('hidden');

    container.innerHTML = `
        <p><strong>Razão Social:</strong> ${d.razao_social}</p>
        <p><strong>Nome Fantasia:</strong> ${d.nome_fantasia || 'Não informado'}</p>
        <p><strong>Situação:</strong> ${d.descricao_situacao_cadastral}</p>
        <p><strong>Capital Social:</strong> R$ ${d.capital_social.toLocaleString('pt-BR')}</p>
        <p><strong>Cidade:</strong> ${d.municipio} - ${d.uf}</p>
    `;
}

function gerarPDF() {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();

    doc.setFontSize(18);
    doc.text("Ficha Cadastral de Empresa", 15, 20);
    
    const corpoTabela = [
        ["CNPJ", dadosGlobais.cnpj],
        ["Razão Social", dadosGlobais.razao_social],
        ["Nome Fantasia", dadosGlobais.nome_fantasia || "-"],
        ["Situação", dadosGlobais.descricao_situacao_cadastral],
        ["Abertura", dadosGlobais.data_inicio_atividade],
        ["Capital Social", `R$ ${dadosGlobais.capital_social}`],
        ["Endereço", `${dadosGlobais.logradouro}, ${dadosGlobais.numero}`]
    ];

    doc.autoTable({
        startY: 30,
        head: [['Campo', 'Valor']],
        body: corpoTabela,
        theme: 'striped'
    });

    doc.save(`empresa_${dadosGlobais.cnpj}.pdf`);
}