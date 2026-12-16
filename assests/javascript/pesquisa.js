let todosPersonagens = [];

const campoPesquisa = document.getElementById("campo-pesquisa");
const containerResultados = document.getElementById("lista-resultados");

async function consultarAniList(query, variables = {}) {
  const response = await fetch("https://graphql.anilist.co", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Accept": "application/json"
    },
    body: JSON.stringify({ query, variables })
  });
  const json = await response.json();
  return json.data;
}

async function buscarPartesJoJo() {
  try {
    const data = await consultarAniList(`
      query {
        Page(perPage: 25) {
          media(search: "JoJo no Kimyou na Bouken", sort: START_DATE) {
            id
            type
            title { romaji }
          }
        }
      }
    `);

    return data.Page.media.filter(
      (m) =>
        m.type === "ANIME" ||
        m.title.romaji.includes("Steel Ball Run") ||
        m.title.romaji.includes("JoJolion") ||
        m.title.romaji.includes("JOJOLands")
    );
  } catch (erro) {
    console.error("Erro ao buscar as temporadas:", erro);
  }
}

async function buscarPersonagensPorParte(mediaId) {
  try {
    const data = await consultarAniList(
      `query ($id: Int) {
        Media(id: $id) {
          characters(sort: ROLE, perPage: 50) {
            edges {
              node {
                id
                name { full }
                image { large }
                description(asHtml: false)
              }
            }
          }
        }
      }`,
      { id: mediaId }
    );
    return data.Media.characters.edges;
  } catch (erro) {
    console.error(`Erro ao buscar personagens da parte ${mediaId}:`, erro);
  }
}

function limparMarkdown(texto) {
  if (!texto) return "";
  return texto
    .replace(/~!([\s\S]*?)!~/g, "")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/[_*#]+/g, "")
    .trim();
}

function normalizarTexto(texto) {
  return texto
    .toLowerCase()
    .replace(/ou/g, "o")
    .replace(/uu/g, "u")
    .trim();
}

function exibirResultados(lista) {
  if (!containerResultados) return;

  if (lista.length === 0) {
    containerResultados.innerHTML = "<p>Nenhum personagem encontrado.</p>";
    return;
  }

  containerResultados.innerHTML = lista
    .map((item) => {
      const personagem = item.node;
      const bioLimpa = limparMarkdown(personagem.description);

      return `
        <div class="card-personagem">
          <img src="${personagem.image.large}" alt="${personagem.name.full}" width="150" />
          <h3>${personagem.name.full}</h3>
          ${bioLimpa ? `<p style="white-space: pre-line;">${bioLimpa}</p>` : ""}
        </div>
      `;
    })
    .join("");
}

function filtrarPersonagens(termoDigitado) {
  const termo = normalizarTexto(termoDigitado);

  if (!termo) {
    exibirResultados(todosPersonagens);
    return;
  }

  const resultados = todosPersonagens.filter((item) => {
    const nomePersonagem = normalizarTexto(item.node.name.full);
    return nomePersonagem.includes(termo);
  });

  exibirResultados(resultados);
}

async function carregarWiki() {
  const partes = await buscarPartesJoJo();
  const personagensUnicos = new Map();

  if (partes) {
    for (const parte of partes) {
      const personagens = await buscarPersonagensPorParte(parte.id);
      if (personagens) {
        for (const item of personagens) {
          personagensUnicos.set(item.node.id, item);
        }
      }
    }
  }

  todosPersonagens = Array.from(personagensUnicos.values());

  const params = new URLSearchParams(window.location.search);
  const buscaUrl = params.get("q") || "";

  if (campoPesquisa && buscaUrl) {
    campoPesquisa.value = buscaUrl;
  }

  filtrarPersonagens(buscaUrl);
}

if (campoPesquisa) {
  campoPesquisa.addEventListener("keydown", (evento) => {
    if (evento.key === "Enter") {
      evento.preventDefault();
      filtrarPersonagens(campoPesquisa.value);
    }
  });
}

carregarWiki();
