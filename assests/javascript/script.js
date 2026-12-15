function cadastrarPessoa(){
    var dados = {
            'nome' : document.querySelector('#nome').value.trim(),
            'email': document.querySelector('#email').value.trim(),
            'senha' : document.querySelector('#senha').value.trim(),
        };  
    console.log(dados);

    var nome = document.querySelector('#nome').value.trim();
    var email = document.querySelector('#email').value.trim();
    var senha = document.querySelector('#senha').value.trim();

    const verif = document.querySelector('#confirmar').value.trim();
    const pass = document.querySelector('#senha').value.trim();

        if(nome === "" || email === "" || senha === "" || verif === ""){
            alert(`Preencha todos os campos de login`);
            return
        };

    if(pass.length < 8){
        alert(`Sua senha precisa de no minimo 8 caracteres`)
        return
    };
    if(verif !== pass){
        alert(`Senha incorreta`);
        return
    }else{
    const dadoSalvo = JSON.parse(localStorage.getItem('Clientes')) || [];
    dadoSalvo.push(dados);
    localStorage.setItem('Clientes',JSON.stringify(dadoSalvo));
    }

  dado = document.querySelectorAll('input');
  dado.forEach(campo => {
    campo.value = "";
  });  

   window.location.href = "index.html";
};