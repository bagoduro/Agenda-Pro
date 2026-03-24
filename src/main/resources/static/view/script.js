const API_URL = '/api/compromissos';
let allCompromissos = [];

// Funções de Inicialização
document.addEventListener('DOMContentLoaded', () => {
    listarTodos();
    // Configurar data mínima para hoje no input de data/hora
    const now = new Date();
    const tzOffset = now.getTimezoneOffset() * 60000;
    const localISOTime = (new Date(now - tzOffset)).toISOString().slice(0, 16);
    document.getElementById('dataHora').min = localISOTime;
});

// Listagem e Filtros
async function listarTodos() {
    try {
        const response = await fetch(API_URL);
        allCompromissos = await response.json();
        renderizarCompromissos(allCompromissos);
        document.getElementById('view-title').innerText = "Todos os Compromissos";
        setActiveFilter('btn-all');
    } catch (error) {
        console.error("Erro ao listar:", error);
    }
}

async function filtrarPorPeriodo() {
    const inicio = document.getElementById('filtroInicio').value;
    const fim = document.getElementById('filtroFim').value;
    
    if (!inicio || !fim) {
        alert("Por favor, preencha as datas de início e fim.");
        return;
    }

    try {
        const response = await fetch(`${API_URL}/filtro?inicio=${inicio}T00:00:00&fim=${fim}T23:59:59`);
        const compromissos = await response.json();
        renderizarCompromissos(compromissos);
        document.getElementById('view-title').innerText = `Período: ${new Date(inicio).toLocaleDateString()} - ${new Date(fim).toLocaleDateString()}`;
    } catch (error) {
        console.error("Erro ao filtrar por período:", error);
    }
}

async function filtrarPorCategoria() {
    const categoria = document.getElementById('filtroCategoria').value;
    if (!categoria) {
        listarTodos();
        return;
    }

    try {
        const response = await fetch(`${API_URL}/categoria?categoria=${categoria}`);
        const compromissos = await response.json();
        renderizarCompromissos(compromissos);
        document.getElementById('view-title').innerText = `Categoria: ${categoria}`;
    } catch (error) {
        console.error("Erro ao filtrar por categoria:", error);
    }
}

function buscarLocal() {
    const termo = document.getElementById('search').value.toLowerCase();
    const filtrados = allCompromissos.filter(c => 
        c.descricao.toLowerCase().includes(termo) || 
        c.categoria.toLowerCase().includes(termo)
    );
    renderizarCompromissos(filtrados);
}

// CRUD
async function salvarCompromisso(event) {
    event.preventDefault();
    
    const id = document.getElementById('compromissoId').value;
    const compromisso = {
        descricao: document.getElementById('descricao').value,
        dataHora: document.getElementById('dataHora').value,
        categoria: document.getElementById('categoria').value,
        prioridade: document.getElementById('prioridade').value
    };

    try {
        const url = id ? `${API_URL}/${id}` : API_URL;
        const method = id ? 'PUT' : 'POST';
        
        const response = await fetch(url, {
            method: method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(compromisso)
        });

        if (response.ok) {
            fecharModal();
            listarTodos();
        } else {
            const error = await response.json();
            alert(error?.message || "Erro ao salvar. Verifique se a data não é no passado.");
        }
    } catch (error) {
        console.error("Erro ao salvar:", error);
    }
}

async function deletarCompromisso(id) {
    if (confirm("Deseja realmente excluir este compromisso?")) {
        try {
            await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
            listarTodos();
        } catch (error) {
            console.error("Erro ao deletar:", error);
        }
    }
}

function editarCompromisso(id) {
    const comp = allCompromissos.find(c => c.id === id);
    if (!comp) return;

    document.getElementById('modalTitle').innerText = "Editar Compromisso";
    document.getElementById('compromissoId').value = comp.id;
    document.getElementById('descricao').value = comp.descricao;
    document.getElementById('dataHora').value = comp.dataHora.slice(0, 16);
    document.getElementById('categoria').value = comp.categoria;
    document.getElementById('prioridade').value = comp.prioridade;
    
    document.getElementById('modalCompromisso').style.display = 'block';
}

// UI Helpers
function renderizarCompromissos(compromissos) {
    const lista = document.getElementById('listaCompromissos');
    const countBadge = document.getElementById('count-badge');
    lista.innerHTML = '';
    countBadge.innerText = compromissos.length;

    if (compromissos.length === 0) {
        lista.innerHTML = `
            <div class="empty-state">
                <i class="fa-regular fa-calendar-xmark"></i>
                <p>Nenhum compromisso encontrado.</p>
            </div>
        `;
        return;
    }

    compromissos.forEach(c => {
        const dataObj = new Date(c.dataHora);
        const dataStr = dataObj.toLocaleDateString('pt-BR');
        const horaStr = dataObj.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
        
        const card = document.createElement('div');
        card.className = `comp-card priority-${c.prioridade.toLowerCase()}`;
        card.innerHTML = `
            <div class="comp-header">
                <span class="category-tag">${c.categoria}</span>
                <div class="actions">
                    <button onclick="editarCompromisso(${c.id})" title="Editar"><i class="fa-solid fa-pen"></i></button>
                    <button onclick="deletarCompromisso(${c.id})" title="Excluir" class="delete"><i class="fa-solid fa-trash"></i></button>
                </div>
            </div>
            <div class="comp-body">
                <h3>${c.descricao}</h3>
                <div class="comp-info">
                    <span><i class="fa-regular fa-calendar"></i> ${dataStr}</span>
                    <span><i class="fa-regular fa-clock"></i> ${horaStr}</span>
                </div>
            </div>
            <div class="comp-footer">
                <span class="priority-label">Prioridade: <strong>${c.prioridade}</strong></span>
            </div>
        `;
        lista.appendChild(card);
    });
}

function abrirModal() {
    document.getElementById('modalTitle').innerText = "Novo Compromisso";
    document.getElementById('formCompromisso').reset();
    document.getElementById('compromissoId').value = '';
    document.getElementById('modalCompromisso').style.display = 'block';
}

function fecharModal() {
    document.getElementById('modalCompromisso').style.display = 'none';
}

function setActiveFilter(id) {
    document.querySelectorAll('.filter-btn').forEach(btn => btn.classList.remove('active'));
    const btn = document.getElementById(id);
    if (btn) btn.classList.add('active');
}

// Fechar modal ao clicar fora
window.onclick = function(event) {
    const modal = document.getElementById('modalCompromisso');
    if (event.target == modal) fecharModal();
}
