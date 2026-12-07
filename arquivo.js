
const formulario = document.getElementById('form');
const mensagemSucesso = document.getElementById('mensagem-sucesso');
const mensagemTexto = document.getElementById('mensagem-texto');
const okBtn = document.getElementById('ok-btn');

const nomeInput = document.getElementById('nome');
const nascimentoInput = document.getElementById('nascimento');
const cpfInput = document.getElementById('cpf');
const sexoInput = document.getElementById('sexo');
const emailInput = document.getElementById('email');
const telefoneInput = document.getElementById('telefone');
const checkboxDeclaracaoInput = document.getElementById('declaracao');

const botaoSalvar = document.querySelector('.save-btn');
const botaoCancelar = document.querySelector('.cancel-btn');
const botaoInscricao = document.querySelector('.submit-btn');

let inscricaoFinalizada = false;

// Navegação entre campos usando Enter
formulario.addEventListener('keydown', function(event) {
    if (event.key === 'Enter') {
        event.preventDefault();

        const inputs = Array.from(
            formulario.querySelectorAll('input, select, textarea')
        );

        const currentIndex = inputs.indexOf(document.activeElement);

        if (currentIndex >= 0 && currentIndex < inputs.length - 1) {
            inputs[currentIndex + 1].focus();
        }
    }
});

// Máscara de CPF
cpfInput.addEventListener('input', function() {
    let value = cpfInput.value.replace(/\D/g, '');

    value = value.slice(0, 11);
    value = value.replace(/(\d{3})(\d)/, '$1.$2');
    value = value.replace(/(\d{3})(\d)/, '$1.$2');
    value = value.replace(/(\d{3})(\d{1,2})$/, '$1-$2');

    cpfInput.value = value;
});

// Máscara de telefone
telefoneInput.addEventListener('input', function() {
    let value = telefoneInput.value.replace(/\D/g, '');

    value = value.slice(0, 11);
    value = value.replace(/^(\d{2})(\d)/, '($1) $2');

    if (value.replace(/\D/g, '').length > 10) {
        value = value.replace(/(\d{5})(\d)/, '$1-$2');
    } else {
        value = value.replace(/(\d{4})(\d)/, '$1-$2');
    }

    telefoneInput.value = value;
});

// Coletar dados do formulário
function coletarDadosFormulario() {
    return {
        nome: nomeInput.value.trim(),
        nascimento: nascimentoInput.value,
        cpf: cpfInput.value,
        sexo: sexoInput.value,
        email: emailInput.value.trim(),
        telefone: telefoneInput.value,
        declaracaoAceita: checkboxDeclaracaoInput.checked
    };
}

// Salvar dados no LocalStorage
function salvarDadosNoLocalStorage() {
    try {
        const formData = coletarDadosFormulario();

        localStorage.setItem(
            'dadosFormulario',
            JSON.stringify(formData)
        );

        return true;
    } catch (error) {
        console.error('Erro ao salvar os dados:', error);
        return false;
    }
}

// Carregar dados salvos
function carregarDadosDoLocalStorage() {
    const dadosSalvos = localStorage.getItem('dadosFormulario');

    if (!dadosSalvos) return;

    try {
        const formData = JSON.parse(dadosSalvos);

        nomeInput.value = formData.nome || '';
        nascimentoInput.value = formData.nascimento || '';
        cpfInput.value = formData.cpf || '';
        sexoInput.value = formData.sexo || '';
        emailInput.value = formData.email || '';
        telefoneInput.value = formData.telefone || '';
        checkboxDeclaracaoInput.checked =
            formData.declaracaoAceita || false;

    } catch (error) {
        console.error('Erro ao carregar os dados:', error);
    }
}

// Limpar formulário
function limparFormulario() {
    formulario.reset();

    document.querySelectorAll('.erro-mensagem').forEach(span => {
        span.textContent = '';
        span.classList.remove('ativo');
    });

    document.querySelectorAll('.input-invalido').forEach(campo => {
        campo.classList.remove('input-invalido');
    });
}

// Remover dados salvos
function removerDadosDoLocalStorage() {
    localStorage.removeItem('dadosFormulario');
}

// Exibir mensagem de erro
function exibirMensagemErro(campo, mensagem) {
    const erroElement = document.getElementById(`erro-${campo.id}`);

    if (erroElement) {
        erroElement.textContent = mensagem;
        erroElement.classList.add('ativo');
        campo.classList.add('input-invalido');
    }
}

// Limpar mensagem de erro
function limparMensagemErro(campo) {
    const erroElement = document.getElementById(`erro-${campo.id}`);

    if (erroElement) {
        erroElement.textContent = '';
        erroElement.classList.remove('ativo');
        campo.classList.remove('input-invalido');
    }
}

// Limpar erros enquanto o usuário preenche os campos
formulario.querySelectorAll('input, select').forEach(campo => {
    campo.addEventListener('input', () => limparMensagemErro(campo));
    campo.addEventListener('change', () => limparMensagemErro(campo));
});

// Validar CPF
function validarCPF(cpf) {
    if (!cpf || cpf.length !== 11 || /^(\d)\1+$/.test(cpf)) {
        return false;
    }

    let soma = 0;

    for (let i = 0; i < 9; i++) {
        soma += Number(cpf.charAt(i)) * (10 - i);
    }

    let resto = 11 - (soma % 11);

    if (resto >= 10) resto = 0;

    if (resto !== Number(cpf.charAt(9))) return false;

    soma = 0;

    for (let i = 0; i < 10; i++) {
        soma += Number(cpf.charAt(i)) * (11 - i);
    }

    resto = 11 - (soma % 11);

    if (resto >= 10) resto = 0;

    return resto === Number(cpf.charAt(10));
}

// Validar e-mail
function validarEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

// Validar idade
function validarIdade(data) {
    const partes = data.split('-').map(Number);

    const nascimento = new Date(
        partes[0],
        partes[1] - 1,
        partes[2]
    );

    const hoje = new Date();

    if (
        nascimento.getFullYear() !== partes[0] ||
        nascimento.getMonth() !== partes[1] - 1 ||
        nascimento.getDate() !== partes[2] ||
        nascimento > hoje
    ) {
        return false;
    }

    let idade = hoje.getFullYear() - nascimento.getFullYear();

    const mes = hoje.getMonth() - nascimento.getMonth();

    if (
        mes < 0 ||
        (mes === 0 && hoje.getDate() < nascimento.getDate())
    ) {
        idade--;
    }

    return idade >= 18;
}

// Validar formulário
function validarFormulario() {
    let formularioValido = true;

    const campos = [
        nomeInput,
        nascimentoInput,
        cpfInput,
        sexoInput,
        emailInput,
        telefoneInput
    ];

    campos.forEach(campo => limparMensagemErro(campo));
    limparMensagemErro(checkboxDeclaracaoInput);

    // Verificar campos obrigatórios
    campos.forEach(campo => {
        if (!campo.value.trim()) {
            exibirMensagemErro(
                campo,
                'Este campo é obrigatório.'
            );

            formularioValido = false;
        }
    });

    // Validar nome
    if (nomeInput.value.trim()) {
        const nome = nomeInput.value.trim();

        if (!/^[A-Za-zÀ-ÿ\s'-]+$/.test(nome) || nome.length < 3) {
            exibirMensagemErro(
                nomeInput,
                'Digite um nome válido.'
            );

            formularioValido = false;
        }
    }

    // Validar nascimento
    if (
        nascimentoInput.value &&
        !validarIdade(nascimentoInput.value)
    ) {
        exibirMensagemErro(
            nascimentoInput,
            'Você deve ter pelo menos 18 anos.'
        );

        formularioValido = false;
    }

    // Validar CPF
    if (
        cpfInput.value.trim() &&
        !validarCPF(cpfInput.value.replace(/\D/g, ''))
    ) {
        exibirMensagemErro(
            cpfInput,
            'Digite um CPF válido.'
        );

        formularioValido = false;
    }

    // Validar e-mail
    if (
        emailInput.value.trim() &&
        !validarEmail(emailInput.value.trim())
    ) {
        exibirMensagemErro(
            emailInput,
            'Insira um e-mail válido.'
        );

        formularioValido = false;
    }

    // Validar telefone
    if (telefoneInput.value.trim()) {
        const telefone = telefoneInput.value.replace(/\D/g, '');

        if (!/^\d{10,11}$/.test(telefone)) {
            exibirMensagemErro(
                telefoneInput,
                'Insira um número de telefone válido.'
            );

            formularioValido = false;
        }
    }

    // Validar declaração
    if (!checkboxDeclaracaoInput.checked) {
        exibirMensagemErro(
            checkboxDeclaracaoInput,
            'Você deve aceitar os termos.'
        );

        formularioValido = false;
    }

    return formularioValido;
}

// Exibir mensagem de sucesso
function mostrarMensagem(texto, finalizada = false) {
    mensagemTexto.textContent = texto;
    mensagemSucesso.style.display = 'block';

    inscricaoFinalizada = finalizada;
}

// Botão Cancelar
botaoCancelar.addEventListener('click', function() {
    limparFormulario();
    removerDadosDoLocalStorage();

    window.location.href = 'capa.html';
});

// Botão Fazer Inscrição
botaoInscricao.addEventListener('click', function(event) {
    event.preventDefault();

    if (validarFormulario()) {
        if (salvarDadosNoLocalStorage()) {
            mostrarMensagem(
                'Inscrição realizada com sucesso!',
                true
            );
        } else {
            alert('Não foi possível salvar sua inscrição.');
        }
    }
});

// Botão OK da mensagem
okBtn.addEventListener('click', function() {
    if (inscricaoFinalizada) {
        window.location.href = 'capa.html';
    } else {
        mensagemSucesso.style.display = 'none';
    }
});

// Inicialização
carregarDadosDoLocalStorage();
