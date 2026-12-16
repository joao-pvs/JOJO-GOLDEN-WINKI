const campoPesquisa = document.getElementById("campo-pesquisa");

campoPesquisa.addEventListener("keydown", (evento) => {
  if (evento.key === "Enter") {
    evento.preventDefault();
    const termo = campoPesquisa.value.trim();

    if (termo) {
      window.location.href = `pesquisa.html?q=${encodeURIComponent(termo)}`;
    }
  }
});