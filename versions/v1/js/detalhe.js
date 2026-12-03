const detalhe = document.querySelector("#detalhe");
const btnAnterior = document.querySelector("#btn-anterior");
const btnProximo = document.querySelector("#btn-proximo");
const el = (id) => document.querySelector(`#${id}`);

const API_URL = "https://digi-api.com/api/v1/digimon";

let idAtual =
    Number(new URLSearchParams(window.location.search).get("id")) || 1;

async function buscarDigimon(id) {
    const resposta = await fetch(`${API_URL}/${id}`);

    if (!resposta.ok) {
        throw new Error(`Digimon ${id} não encontrado`);
    }

    return resposta.json();
}

function renderizarDetalhe(digimon) {
    el("nome").textContent = digimon.name;
    el("numero").textContent = `#${String(digimon.id).padStart(3, "0")}`;
    el("id-atual").textContent = `ID ${digimon.id}`;
    el("imagem").src = digimon.images?.[0]?.href ?? "";
    el("imagem").alt = digimon.name;

    el("tipo").textContent = digimon.types?.[0]?.type ?? "-";
    el("nivel").textContent = digimon.levels?.[0]?.level ?? "-";
    el("atributo").textContent = digimon.attributes?.[0]?.attribute ?? "-";
    el("area").textContent =
        (digimon.fields ?? []).map((f) => f.field).join(", ") || "-";

    el("descricao").textContent =
        digimon.descriptions?.find((d) => d.language === "en_us")
            ?.description ?? "Sem descrição.";

    const habilidades = el("habilidades");
    habilidades.innerHTML = "";

    const listaHabilidades = digimon.skills ?? [];

    if (listaHabilidades.length === 0) {
        const vazio = document.createElement("li");
        const textoVazio = document.createElement("p");

        textoVazio.textContent = "Sem habilidades.";

        vazio.appendChild(textoVazio);
        habilidades.appendChild(vazio);
        return;
    }

    listaHabilidades.forEach((s) => {
        const item = document.createElement("li");
        const titulo = document.createElement("strong");
        const texto = document.createElement("p");

        titulo.textContent = s.skill;
        texto.textContent = s.description;

        item.append(titulo, texto);
        habilidades.appendChild(item);
    });
}

async function mostrar(id) {
    el("nome").textContent = "Carregando...";

    try {
        const digimon = await buscarDigimon(id);

        idAtual = digimon.id;
        renderizarDetalhe(digimon);
        history.replaceState(null, "", `?id=${idAtual}`);
        return true;
    } catch (erro) {
        console.error(erro);
        el("nome").textContent = "Não foi possível carregar este Digimon.";
        return false;
    }
}

let totalDigimons = 1000; // valor reserva, igual ao do index

async function carregarTotal() {
    try {
        const resposta = await fetch(`${API_URL}?pageSize=1`);
        const dados = await resposta.json();
        totalDigimons = dados.pageable.totalElements ?? totalDigimons;
    } catch (erro) {
        console.error(erro);
    }
}

function vizinho(id, passo) {
    const novo = id + passo;

    if (novo > totalDigimons) return 1;
    if (novo < 1) return totalDigimons;
    return novo;
}

async function navegar(passo) {
    let id = idAtual;

    for (let tentativa = 0; tentativa < 5; tentativa++) {
        id = vizinho(id, passo);

        if (await mostrar(id)) return;
    }
}

btnProximo.addEventListener("click", () => navegar(1));
btnAnterior.addEventListener("click", () => navegar(-1));

carregarTotal();
mostrar(idAtual);
