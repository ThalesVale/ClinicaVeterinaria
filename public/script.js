async function api(url, metodo = 'GET', dados) {
    const r = await fetch(url, {
        method: metodo,
        headers: { 'Content-Type': 'application/json' },
        body: dados ? JSON.stringify(dados) : undefined
    });
    if (r.redirected) location.href = r.url;
    return r.json();
}

function celulas(tr, valores) {
    valores.forEach(v => tr.insertCell().textContent = v);
}

function botao(tr, texto, acao) {
    const b = document.createElement('button');
    b.textContent = texto;
    b.onclick = acao;
    tr.insertCell().append(b);
}
