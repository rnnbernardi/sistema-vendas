const nameInput = document.getElementById('userNameInput');
const links = document.querySelectorAll('.nav-links li');
const sessaoHome = document.getElementById('sessao-home');
const sessaoCadastro = document.getElementById('tela-cadastro');
const sessaoCatalogo = document.getElementById('tela-catalogos');
const sessaoVendas = document.getElementById('tela-minhas-vendas');
const sessaoComissao = document.getElementById('tela-comissao');
const cardsContainer = document.getElementById('cards-container');
const formCadastro = document.getElementById('form-cadastro');
const tabelaContatosBody = document.getElementById('tabela-contatos-body');
const formProduto = document.getElementById('form-produto');
const tabelaProdutosBody = document.getElementById('tabela-produtos-body');
const modalVenda = document.getElementById('modal-venda');
const modalDetalhes = document.getElementById('modal-detalhes');
const btnAbrirModalVenda = document.getElementById('btn-abrir-modal');
const btnAddItem = document.getElementById('btn-add-item');
const tabelaItensBody = document.querySelector('#tabela-venda tbody');

let itensVendaAtual = [];

// --- AVISO DE SEGURANÇA AO SAIR ---
window.addEventListener('beforeunload', (e) => {
    const msg = "Certifique-se de exportar seus dados em XML para não perdê-los!";
    e.returnValue = msg;
    return msg;
});

// --- NAVEGAÇÃO ---
function esconderTodasSessoes() {
    [sessaoHome, sessaoCadastro, sessaoCatalogo, sessaoVendas, sessaoComissao].forEach(s => {
        if (s) s.style.display = 'none';
    });
    links.forEach(l => l.classList.remove('active'));
}

links[0].onclick = () => { esconderTodasSessoes(); sessaoHome.style.display = 'block'; links[0].classList.add('active'); renderizarVendasHome(); };
links[1].onclick = () => { esconderTodasSessoes(); sessaoCadastro.style.display = 'block'; links[1].classList.add('active'); renderizarContatos(); };
links[2].onclick = () => { esconderTodasSessoes(); sessaoCatalogo.style.display = 'block'; links[2].classList.add('active'); renderizarProdutos(); };
links[3].onclick = () => { 
    esconderTodasSessoes(); sessaoVendas.style.display = 'block'; links[3].classList.add('active');
    document.querySelector('#tela-minhas-vendas h2').innerHTML = '<i class="fa-solid fa-clock-rotate-left"></i> Histórico de Vendas';
    document.getElementById('btn-imprimir').style.display = 'none'; 
    popularFiltroFornecedores(); renderizarRelatorioVendas(true); 
};
links[4].onclick = () => { esconderTodasSessoes(); sessaoComissao.style.display = 'block'; links[4].classList.add('active'); renderizarComissoes(); };
links[5].onclick = () => { 
    esconderTodasSessoes(); sessaoVendas.style.display = 'block'; links[5].classList.add('active');
    document.querySelector('#tela-minhas-vendas h2').innerHTML = '<i class="fa-solid fa-chart-line"></i> Relatório de Vendas';
    document.getElementById('btn-imprimir').style.display = 'block'; 
    popularFiltroFornecedores(); renderizarRelatorioVendas(false); 
};

// --- INICIALIZAÇÃO ---
window.addEventListener('load', () => {
    const savedName = localStorage.getItem('usuario_nome');
    if (savedName) nameInput.value = savedName;
    renderizarVendasHome();

    const inputMes = document.getElementById('filtro-mes');
    const selectForn = document.getElementById('filtro-fornecedor');
    
    if (inputMes) inputMes.addEventListener('input', () => renderizarRelatorioVendas(document.getElementById('btn-imprimir').style.display === 'none'));
    if (selectForn) selectForn.addEventListener('change', () => renderizarRelatorioVendas(document.getElementById('btn-imprimir').style.display === 'none'));
});

nameInput.addEventListener('change', () => localStorage.setItem('usuario_nome', nameInput.value));

// --- CADASTROS E CEP ---
function toggleComissao() {
    const tipo = document.getElementById('tipo-cadastro').value;
    const group = document.getElementById('group-comissao');
    if (group) group.style.display = (tipo === 'fornecedor') ? 'block' : 'none';
}

document.getElementById('btn-buscar-cep')?.addEventListener('click', async () => {
    const cep = document.getElementById('cep').value.replace(/\D/g, '');
    if (cep.length !== 8) return alert("CEP inválido.");
    try {
        const response = await fetch(`https://viacep.com.br/ws/${cep}/json/`);
        const data = await response.json();
        if (data.erro) return alert("CEP não encontrado.");
        document.getElementById('cidade').value = data.localidade || '';
        document.getElementById('uf').value = data.uf || '';
    } catch (e) { alert("Erro na busca."); }
});

formCadastro.onsubmit = (e) => {
    e.preventDefault();
    const tipo = document.getElementById('tipo-cadastro').value;
    const novo = {
        id: Date.now(),
        tipo,
        nome: document.getElementById('nome-parceiro').value,
        email: document.getElementById('email-parceiro').value,
        telefone: document.getElementById('tel-parceiro').value,
        cidade: document.getElementById('cidade').value,
        uf: document.getElementById('uf').value,
        observacao: document.getElementById('obs-parceiro').value,
        comissao: tipo === 'fornecedor' ? parseFloat(document.getElementById('comissao-parceiro').value || 0) : 0
    };
    let cadastros = JSON.parse(localStorage.getItem('cadastros')) || [];
    cadastros.push(novo);
    localStorage.setItem('cadastros', JSON.stringify(cadastros));
    formCadastro.reset();
    toggleComissao();
    renderizarContatos();
    alert("Cadastrado com sucesso!");
};

function renderizarContatos() {
    const cadastros = JSON.parse(localStorage.getItem('cadastros')) || [];
    tabelaContatosBody.innerHTML = "";
    cadastros.forEach(c => {
        tabelaContatosBody.innerHTML += `
            <tr>
                <td><span class="badge ${c.tipo}">${c.tipo.toUpperCase()}</span></td>
                <td>${c.nome}</td>
                <td>${c.telefone}<br><small>${c.email}</small></td>
                <td>${c.tipo === 'fornecedor' ? `<b>${c.comissao}%</b>` : (c.cidade || '---')}</td>
                <td class="no-print">${c.observacao || '---'}</td>
                <td><button onclick="excluirCadastro(${c.id})" class="btn-acao btn-delete"><i class="fa-solid fa-trash"></i></button></td>
            </tr>`;
    });
}

function excluirCadastro(id) {
    if (confirm("Excluir registro?")) {
        let c = JSON.parse(localStorage.getItem('cadastros')).filter(i => i.id !== id);
        localStorage.setItem('cadastros', JSON.stringify(c));
        renderizarContatos();
    }
}

// --- PRODUTOS ---
formProduto.onsubmit = (e) => {
    e.preventDefault();
    const idEdicao = document.getElementById('prod-id').value;
    const nome = document.getElementById('prod-nome').value;
    const preco = parseFloat(document.getElementById('prod-preco').value);
    let produtos = JSON.parse(localStorage.getItem('produtos')) || [];

    if (!idEdicao) produtos.push({ id: Date.now(), nome, preco });
    else {
        const idx = produtos.findIndex(p => p.id == idEdicao);
        if (idx !== -1) produtos[idx] = { id: Number(idEdicao), nome, preco };
    }
    localStorage.setItem('produtos', JSON.stringify(produtos));
    formProduto.reset();
    document.getElementById('prod-id').value = "";
    document.getElementById('btn-salvar-produto').innerText = "Salvar Produto";
    renderizarProdutos();
};

function renderizarProdutos() {
    const produtos = JSON.parse(localStorage.getItem('produtos')) || [];
    tabelaProdutosBody.innerHTML = "";
    produtos.forEach(p => {
        tabelaProdutosBody.innerHTML += `
            <tr>
                <td>${p.nome}</td>
                <td>R$ ${p.preco.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</td>
                <td>
                    <button onclick="prepararEdicao(${p.id})" class="btn-acao btn-edit"><i class="fa-solid fa-edit"></i></button>
                    <button onclick="excluirProduto(${p.id})" class="btn-acao btn-delete"><i class="fa-solid fa-trash"></i></button>
                </td>
            </tr>`;
    });
}

function prepararEdicao(id) {
    const p = JSON.parse(localStorage.getItem('produtos')).find(i => i.id == id);
    document.getElementById('prod-nome').value = p.nome;
    document.getElementById('prod-preco').value = p.preco;
    document.getElementById('prod-id').value = p.id;
    document.getElementById('btn-salvar-produto').innerText = "Atualizar Produto";
}

function excluirProduto(id) {
    let p = JSON.parse(localStorage.getItem('produtos')).filter(i => i.id !== id);
    localStorage.setItem('produtos', JSON.stringify(p));
    renderizarProdutos();
}

// --- VENDAS ---
btnAbrirModalVenda.onclick = () => {
    modalVenda.style.display = "block";
    const cadastros = JSON.parse(localStorage.getItem('cadastros')) || [];
    const produtos = JSON.parse(localStorage.getItem('produtos')) || [];
    const selCli = document.getElementById('select-cliente-modal');
    const selFor = document.getElementById('select-fornecedor-modal');
    const selProd = document.getElementById('select-produto-modal');

    selCli.innerHTML = selFor.innerHTML = selProd.innerHTML = '<option value="">Selecione...</option>';
    cadastros.forEach(c => {
        if (c.tipo === 'cliente') selCli.innerHTML += `<option value="${c.nome}">${c.nome}</option>`;
        if (c.tipo === 'fornecedor') selFor.innerHTML += `<option value="${c.nome}">${c.nome}</option>`;
    });
    produtos.forEach(p => selProd.innerHTML += `<option value="${p.id}">${p.nome} (R$ ${p.preco.toFixed(2)})</option>`);
};

btnAddItem.onclick = () => {
    const id = document.getElementById('select-produto-modal').value;
    const qtd = Number(document.getElementById('qtd-produto').value);
    const p = JSON.parse(localStorage.getItem('produtos')).find(i => i.id == id);
    if (!p || qtd <= 0) return alert("Selecione produto e quantidade.");
    itensVendaAtual.push({ nome: p.nome, qtd, subtotal: p.preco * qtd });
    atualizarTabelaModal();
};

function atualizarTabelaModal() {
    tabelaItensBody.innerHTML = "";
    let total = itensVendaAtual.reduce((acc, it) => acc + it.subtotal, 0);
    itensVendaAtual.forEach((it, idx) => {
        tabelaItensBody.innerHTML += `<tr>
            <td>${it.nome}</td><td>${it.qtd}</td><td>R$ ${it.subtotal.toFixed(2)}</td>
            <td><button onclick="removerItemVenda(${idx})" class="btn-acao btn-delete"><i class="fa-solid fa-xmark"></i></button></td>
        </tr>`;
    });
    document.getElementById('total-venda-valor').innerText = `R$ ${total.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`;
}

function removerItemVenda(idx) { itensVendaAtual.splice(idx, 1); atualizarTabelaModal(); }

document.getElementById('form-venda-rapida').onsubmit = (e) => {
    e.preventDefault();
    const cli = document.getElementById('select-cliente-modal').value;
    const forNome = document.getElementById('select-fornecedor-modal').value;
    if (!cli || !forNome || itensVendaAtual.length === 0) return alert("Venda incompleta!");

    const fornecedor = JSON.parse(localStorage.getItem('cadastros')).find(c => c.nome === forNome);
    const total = itensVendaAtual.reduce((acc, it) => acc + it.subtotal, 0);

    const venda = {
        id: Math.floor(Math.random() * 9000) + 1000,
        cliente: cli, fornecedor: forNome, valor: total,
        comissaoLucro: (total * (fornecedor.comissao / 100)),
        data: new Date().toLocaleDateString(), itens: [...itensVendaAtual]
    };

    let vendas = JSON.parse(localStorage.getItem('vendas')) || [];
    vendas.push(venda);
    localStorage.setItem('vendas', JSON.stringify(vendas));
    fecharModalVenda();
    renderizarVendasHome();
    alert("Venda Finalizada!");
};

function fecharModalVenda() { modalVenda.style.display = "none"; itensVendaAtual = []; atualizarTabelaModal(); }

// --- EXPORTAR/IMPORTAR XML ---
window.exportarXML = () => {
    const data = {
        vendas: JSON.parse(localStorage.getItem('vendas')) || [],
        cadastros: JSON.parse(localStorage.getItem('cadastros')) || [],
        produtos: JSON.parse(localStorage.getItem('produtos')) || []
    };

    let xml = '<?xml version="1.0" encoding="UTF-8"?>\n<backup>\n';
    for (let cat in data) {
        xml += `  <${cat}>\n`;
        data[cat].forEach(item => {
            xml += `    <item>\n`;
            for (let key in item) {
                let val = item[key];
                if (Array.isArray(val)) val = JSON.stringify(val);
                xml += `      <${key}>${val}</${key}>\n`;
            }
            xml += `    </item>\n`;
        });
        xml += `  </${cat}>\n`;
    }
    xml += '</backup>';

    const blob = new Blob([xml], { type: 'text/xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `backup_sistema_${new Date().toLocaleDateString().replace(/\//g, '-')}.xml`;
    a.click();
};

window.importarXML = (event) => {
    const file = event.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
        const parser = new DOMParser();
        const xml = parser.parseFromString(e.target.result, "text/xml");
        const parseCat = (tag) => {
            const nodes = xml.getElementsByTagName(tag)[0]?.getElementsByTagName('item');
            if (!nodes) return [];
            return Array.from(nodes).map(node => {
                const obj = {};
                Array.from(node.children).forEach(child => {
                    let v = child.textContent;
                    if (!isNaN(v) && v !== "") v = Number(v);
                    if (v.toString().startsWith('[')) v = JSON.parse(v);
                    obj[child.tagName] = v;
                });
                return obj;
            });
        };
        if (confirm("Substituir dados atuais pelo backup?")) {
            localStorage.setItem('vendas', JSON.stringify(parseCat('vendas')));
            localStorage.setItem('cadastros', JSON.stringify(parseCat('cadastros')));
            localStorage.setItem('produtos', JSON.stringify(parseCat('produtos')));
            location.reload();
        }
    };
    reader.readAsText(file);
};

// --- RELATÓRIOS ---
function renderizarVendasHome() {
    const vendas = JSON.parse(localStorage.getItem('vendas')) || [];
    cardsContainer.innerHTML = vendas.length === 0 ? "<p>Nenhuma venda recente.</p>" : "";
    vendas.slice(-6).reverse().forEach(v => {
        cardsContainer.innerHTML += `
            <div class="card-venda" onclick="verDetalhesVenda(${v.id})" style="cursor: pointer;">
                <h3>VENDA #${v.id}</h3>
                <p><strong>Cliente:</strong> ${v.cliente}</p>
                <div class="valor">R$ ${v.valor.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</div>
            </div>`;
    });
}

function renderizarRelatorioVendas(mostrarAcoes = true) {
    const vendas = JSON.parse(localStorage.getItem('vendas')) || [];
    const fForn = document.getElementById('filtro-fornecedor').value;
    const fMes = document.getElementById('filtro-mes').value;
    const tbody = document.getElementById('tabela-vendas-detalhada');
    if(!tbody) return;
    tbody.innerHTML = "";
    let totalComissao = 0;

    vendas.filter(v => {
        const mForn = fForn === "" || v.fornecedor === fForn;
        let mMes = true;
        if (fMes) { const [d, m, a] = v.data.split('/'); mMes = `${a}-${m}` === fMes; }
        return mForn && mMes;
    }).reverse().forEach(v => {
        totalComissao += v.comissaoLucro;
        tbody.innerHTML += `
            <tr>
                <td>${v.data}</td><td>${v.cliente}</td><td>${v.fornecedor}</td>
                <td>R$ ${v.valor.toFixed(2)}</td>
                <td style="color:green; font-weight:bold;">R$ ${v.comissaoLucro.toFixed(2)}</td>
                <td class="no-print">
                    <button onclick="verDetalhesVenda(${v.id})" class="btn-acao btn-edit"><i class="fa-solid fa-eye"></i></button>
                    ${mostrarAcoes ? `<button onclick="excluirVenda(${v.id})" class="btn-acao btn-delete"><i class="fa-solid fa-trash-can"></i></button>` : ''}
                </td>
            </tr>`;
    });
    if (document.getElementById('faturamento-total-print')) document.getElementById('faturamento-total-print').innerText = totalComissao.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

function excluirVenda(id) {
    if (confirm("Excluir venda?")) {
        let v = JSON.parse(localStorage.getItem('vendas')).filter(i => i.id !== id);
        localStorage.setItem('vendas', JSON.stringify(v));
        renderizarRelatorioVendas(true); renderizarVendasHome();
    }
}

function renderizarComissoes() {
    const v = JSON.parse(localStorage.getItem('vendas')) || [];
    const total = v.reduce((acc, i) => acc + (i.comissaoLucro || 0), 0);
    if (document.getElementById('valor-total-comissao')) document.getElementById('valor-total-comissao').innerText = `R$ ${total.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`;
}

function popularFiltroFornecedores() {
    const c = JSON.parse(localStorage.getItem('cadastros')) || [];
    const sel = document.getElementById('filtro-fornecedor');
    if (!sel) return;
    const val = sel.value;
    sel.innerHTML = '<option value="">Todos os Fornecedores</option>';
    c.filter(i => i.tipo === 'fornecedor').forEach(f => sel.innerHTML += `<option value="${f.nome}">${f.nome}</option>`);
    sel.value = val;
}

function verDetalhesVenda(id) {
    const v = JSON.parse(localStorage.getItem('vendas')).find(i => i.id == id);
    document.getElementById('conteudo-detalhes').innerHTML = `
        <p><strong>Pedido:</strong> #${v.id} | <strong>Data:</strong> ${v.data}</p>
        <p><strong>Cliente:</strong> ${v.cliente} | <strong>Fornecedor:</strong> ${v.fornecedor}</p>
        <hr>
        <table style="width:100%; border-collapse: collapse;">
            ${v.itens.map(it => `<tr><td>${it.nome}</td><td>${it.qtd}x</td><td>R$ ${it.subtotal.toFixed(2)}</td></tr>`).join('')}
        </table>
        <h4 style="margin-top:10px; color:green;">Total: R$ ${v.valor.toFixed(2)}</h4>
    `;
    modalDetalhes.style.display = "block";
}

function fecharModalDetalhes() { modalDetalhes.style.display = "none"; }

window.onclick = (e) => { if (e.target == modalVenda) fecharModalVenda(); if (e.target == modalDetalhes) fecharModalDetalhes(); };
document.getElementById('btn-imprimir')?.addEventListener('click', () => window.print());