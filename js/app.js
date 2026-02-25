
let credenciais = JSON.parse(localStorage.getItem("credenciais")) || [];

function salvarLocal() {
    localStorage.setItem("credenciais", JSON.stringify(credenciais));
}

function mostrarFormulario() {
    document.getElementById("modal").style.display = "flex";
}

function fecharModal() {
    document.getElementById("modal").style.display = "none";
}

function toggleSenhaInput() {
    const input = document.getElementById("senha");
    input.type = input.type === "password" ? "text" : "password";
}

function toggleSenhaTabela(id) {
    const el = document.getElementById("senha-" + id);
    const visivel = el.getAttribute("data-visivel") === "true";
    el.textContent = visivel ? "••••••••" : el.getAttribute("data-senha");
    el.setAttribute("data-visivel", visivel ? "false" : "true");
}

function salvarCredencial() {
    const nova = {
        id: Date.now(),
        nome: document.getElementById("nome").value,
        setor: document.getElementById("setor").value,
        sistema: document.getElementById("sistema").value,
        login: document.getElementById("login").value,
        senha: document.getElementById("senha").value,
        obs: document.getElementById("obs").value
    };

    credenciais.push(nova);
    salvarLocal();
    fecharModal();
    renderizarTabela();
}

function excluir(id) {
    credenciais = credenciais.filter(c => c.id !== id);
    salvarLocal();
    renderizarTabela();
}

function renderizarTabela() {
    const busca = document.getElementById("buscar").value.toLowerCase();
    const tbody = document.getElementById("tabelaBody");
    tbody.innerHTML = "";

    credenciais
        .filter(c => c.nome.toLowerCase().includes(busca))
        .forEach(c => {
            tbody.innerHTML += `
                <tr>
                    <td>${c.nome}</td>
                    <td>${c.setor}</td>
                    <td>${c.sistema}</td>
                    <td>${c.login}</td>
                    <td>
                        <span id="senha-${c.id}" 
                              data-senha="${c.senha}" 
                              data-visivel="false">••••••••</span>
                        <button onclick="toggleSenhaTabela(${c.id})">👁</button>
                    </td>
                    <td>
                        <button onclick="excluir(${c.id})">Excluir</button>
                    </td>
                </tr>
            `;
        });
}

function exportarDados() {
    const dataStr = JSON.stringify(credenciais);
    const blob = new Blob([dataStr], {type: "application/json"});
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "backup_credenciais.json";
    a.click();
}

function importarDados(event) {
    const file = event.target.files[0];
    const reader = new FileReader();
    reader.onload = function(e) {
        credenciais = JSON.parse(e.target.result);
        salvarLocal();
        renderizarTabela();
    };
    reader.readAsText(file);
}

renderizarTabela();

function toggleSenhaInput() {
    const input = document.getElementById("senha");
    const toggle = document.querySelector(".toggle");

    if (input.type === "password") {
        input.type = "text";
        toggle.textContent = "🙈";
    } else {
        input.type = "password";
        toggle.textContent = "👁";
    }
}

function gerarPDF() {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();

    // Título
    doc.setFontSize(16);
    doc.text("Relatório de Credenciais - Acessos Pacu", 14, 20);

    doc.setFontSize(10);
    doc.text("Data: " + new Date().toLocaleDateString(), 14, 28);

    let y = 40;

    // Cabeçalho
    doc.setFont(undefined, "bold");
    doc.text("Nome", 14, y);
    doc.text("Setor", 50, y);
    doc.text("Plataforma", 85, y);
    doc.text("Login", 125, y);
    doc.text("Senha", 165, y);

    y += 8;
    doc.setFont(undefined, "normal");

    credenciais.forEach(c => {
        if (y > 280) {
            doc.addPage();
            y = 20;
        }

        doc.text(c.nome || "", 14, y);
        doc.text(c.setor || "", 50, y);
        doc.text(c.sistema || "", 85, y);
        doc.text(c.login || "", 125, y);
        doc.text(c.senha || "", 165, y);

        y += 8;
    });

    doc.save("relatorio_credenciais.pdf");
}