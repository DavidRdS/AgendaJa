let editando = false;
function ativarEdicao() {
    const tabela = document.querySelector('#tabelaFinanceira tbody');
    const linhas = tabela.querySelectorAll('tr');

    if (!editando) {
    linhas.forEach(linha => {
        const colunas = linha.querySelectorAll('td');

        colunas.forEach(coluna => {
        const valor = coluna.innerText;
        coluna.innerHTML = `<input class="editando" value="${valor}">`;
        });
    });

    editando = true;
    } else {
    linhas.forEach(linha => {
        const inputs = linha.querySelectorAll('input');

        inputs.forEach(input => {
        const valor = input.value;
        input.parentElement.innerHTML = valor;
        });
    });

    editando = false;
    }
}

function ativarEdicao2() {
    const tabela = document.querySelector('#tabelaAgenda tbody');
    const linhas = tabela.querySelectorAll('tr');

    if (!editando) {
    linhas.forEach(linha => {
        const colunas = linha.querySelectorAll('td');

        colunas.forEach(coluna => {
        const valor = coluna.innerText;
        coluna.innerHTML = `<input class="editando" value="${valor}">`;
        });
    });

    editando = true;
    } else {
    linhas.forEach(linha => {
        const inputs = linha.querySelectorAll('input');

        inputs.forEach(input => {
        const valor = input.value;
        input.parentElement.innerHTML = valor;
        });
    });

    editando = false;
    }
}
function filtrarTabela() {
    const filtro = document.getElementById('filtroSituacao').value;
    const ordem = document.getElementById('ordemExame').value;
    const tbody = document.querySelector('#tabelaFinanceira tbody');
    let linhas = Array.from(tbody.querySelectorAll('tr'));

    if (filtro !== '') {
    linhas.sort((a, b) => {
        const situacaoA = a.cells[7].innerText;
        const situacaoB = b.cells[7].innerText;

        if (situacaoA === filtro && situacaoB !== filtro) {
        return -1;
        }

        if (situacaoA !== filtro && situacaoB === filtro) {
        return 1;
        }

        return 0;
    });
    }

    if (ordem !== '') {
    linhas.sort((a, b) => {
        const numeroA = parseInt(a.cells[0].innerText);
        const numeroB = parseInt(b.cells[0].innerText);

        if (filtro !== '') {
        const situacaoA = a.cells[7].innerText;
        const situacaoB = b.cells[7].innerText;

        if (situacaoA === filtro && situacaoB !== filtro) {
            return -1;
        }

        if (situacaoA !== filtro && situacaoB === filtro) {
            return 1;
        }
        }

        return ordem === 'maior'
        ? numeroB - numeroA
        : numeroA - numeroB;
    });
    }

    linhas.forEach(linha => tbody.appendChild(linha));
}