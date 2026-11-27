// URL base da API hospedada no Render
const API_URL = 'https://medcocalapi.onrender.com';

// Garante que o usuário padrão de teste 'teste / 123' esteja sempre ativo
(function garantirUsuarioTeste() {
    const usuarioPadrao = {
        nome: 'Usuário Teste',
        email: 'teste',
        cpf: '000.000.000-00',
        celular: '(00) 00000-0000',
        senha: '123'
    };

    localStorage.setItem('usuarioTestePadrao', JSON.stringify(usuarioPadrao));
})();

// Proteção de Acesso às rotas internas
(function protegerRotas() {
    const usuarioLogado = localStorage.getItem('funcionarioLogado');
    const paginaAtual = window.location.pathname.split('/').pop();

    const paginasPublicas = ['login.html', 'cadastro.html', ''];

    if (!usuarioLogado && !paginasPublicas.includes(paginaAtual)) {
        window.location.href = 'login.html';
    }
})();

// Helper para converter string vazia em null
function valorOuNulo(id) {
    const el = document.getElementById(id);
    if (!el) return null;
    const valor = el.value.trim();
    return valor === '' ? null : valor;
}

// 1. Cadastro Interno (Funcionário ou Médico) - (cadastro.html)
const formCadastroFuncionario = document.getElementById('formCadastroFuncionario');
if (formCadastroFuncionario) {
    formCadastroFuncionario.addEventListener('submit', async function(e) {
        e.preventDefault();

        const senha = valorOuNulo('senhaFuncionario');
        const confirmarSenha = valorOuNulo('confirmarSenha');

        if (senha && confirmarSenha && senha !== confirmarSenha) {
            alert('As senhas não coincidem!');
            return;
        }

        const tipoUsuarioEl = document.getElementById('tipoUsuario');
        const tipoUsuario = tipoUsuarioEl ? tipoUsuarioEl.value : 'funcionario';

        const dadosUsuario = {
            nome: valorOuNulo('nomeFuncionario'),
            email: valorOuNulo('emailFuncionario'),
            cpf: valorOuNulo('cpfFuncionario'),
            celular: valorOuNulo('celularFuncionario'),
            senha: senha
        };

        const rotaAPI = tipoUsuario === 'medico' ? `${API_URL}/api/medicos` : `${API_URL}/api/funcionarios`;

        try {
            const response = await fetch(rotaAPI, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(dadosUsuario)
            });

            if (response.ok) {
                alert(`Cadastro de ${tipoUsuario} realizado com sucesso na API!`);
                window.location.href = 'login.html';
            } else {
                const erroTexto = await response.text();
                console.error('Erro ao cadastrar usuário:', response.status, erroTexto);
                alert('Erro ao realizar o cadastro.');
            }
        } catch (error) {
            console.error('Erro de conexão:', error);
            alert('Erro ao conectar com a API no Render.');
        }
    });
}

// 2. Login de Funcionário/Médico (login.html)
const formLogin = document.getElementById('formLogin');
if (formLogin) {
    formLogin.addEventListener('submit', function(e) {
        e.preventDefault();

        const emailDigitado = (document.getElementById('loginEmail')?.value || '').trim();
        const senhaDigitada = (document.getElementById('loginSenha')?.value || '').trim();

        const usuarioPadrao = JSON.parse(localStorage.getItem('usuarioTestePadrao'));
        const funcionarioCadastrado = JSON.parse(localStorage.getItem('funcionarioCadastrado'));

        const ehUsuarioPadraoValido = usuarioPadrao && usuarioPadrao.email === emailDigitado && usuarioPadrao.senha === senhaDigitada;
        const ehUsuarioCadastradoValido = funcionarioCadastrado && funcionarioCadastrado.email === emailDigitado && funcionarioCadastrado.senha === senhaDigitada;

        if (ehUsuarioPadraoValido || ehUsuarioCadastradoValido) {
            localStorage.setItem('funcionarioLogado', 'true');
            alert('Login realizado com sucesso!');
            window.location.href = 'index.html';
        } else {
            alert('E-mail ou senha incorretos!');
        }
    });
}

// 3. Função de Logout (Sair)
function fazerLogout() {
    localStorage.removeItem('funcionarioLogado');
    alert('Sessão encerrada com sucesso!');
    window.location.href = 'login.html';
}

// 4. Cadastro de Paciente (index.html) - Todos os campos opcionais
const formCadastroPaciente = document.getElementById('formPaciente');
if (formCadastroPaciente) {
    formCadastroPaciente.addEventListener('submit', async function(e) {
        e.preventDefault();

        const paciente = {
            nome: valorOuNulo('nome'),
            email: valorOuNulo('email'),
            senha: valorOuNulo('senha'),
            telefone: valorOuNulo('telefone'),
            cpf: valorOuNulo('cpf'),
            dataNascimento: valorOuNulo('dataNascimento')
        };

        try {
            const response = await fetch(`${API_URL}/api/pacientes`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(paciente)
            });

            if (response.ok) {
                alert('Paciente cadastrado com sucesso na API do Render!');
                formCadastroPaciente.reset();
            } else {
                const erroTexto = await response.text();
                console.error('Erro ao cadastrar paciente:', response.status, erroTexto);
                alert('Erro ao cadastrar paciente.');
            }
        } catch (error) {
            console.error('Erro de conexão:', error);
            alert('Não foi possível conectar com o servidor no Render.');
        }
    });
}

// 5. Cadastro de Médico (medicos.html) - IDs alinhados e campos opcionais
const formCadastroMedico = document.getElementById('formMedico');
if (formCadastroMedico) {
    formCadastroMedico.addEventListener('submit', async function(e) {
        e.preventDefault();

        const medico = {
            nome: valorOuNulo('nomeMedico'),
            crm: valorOuNulo('crm'),
            especialidade: valorOuNulo('especialidade'),
            email: valorOuNulo('emailMedico')
        };

        try {
            const response = await fetch(`${API_URL}/api/medicos`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(medico)
            });

            if (response.ok) {
                alert('Médico cadastrado com sucesso na API do Render!');
                formCadastroMedico.reset();
            } else {
                const erroTexto = await response.text();
                console.error('Erro ao cadastrar médico:', response.status, erroTexto);
                alert('Erro ao cadastrar médico.');
            }
        } catch (error) {
            console.error('Erro de conexão:', error);
            alert('Erro ao conectar com a API.');
        }
    });
}

// 6. Cadastro de Agendamento (agendamentos.html) - Alinhado com a entidade Agendamento
const formCadastroAgendamento = document.getElementById('formAgendamento');
if (formCadastroAgendamento) {
    formCadastroAgendamento.addEventListener('submit', async function(e) {
        e.preventDefault();

        const medicoVal = valorOuNulo('medicoSelect');
        const pacienteVal = valorOuNulo('pacienteSelect');
        const servicoVal = valorOuNulo('servicoSelect');
        let dataHoraVal = valorOuNulo('dataHora');

        // datetime-local retorna "YYYY-MM-DDTHH:mm"; adiciona ":00" para LocalDateTime ISO
        if (dataHoraVal && dataHoraVal.length === 16) {
            dataHoraVal = `${dataHoraVal}:00`;
        }

        const medicoIdNum = medicoVal && !Number.isNaN(Number(medicoVal)) ? Number(medicoVal) : null;
        const pacienteIdNum = pacienteVal && !Number.isNaN(Number(pacienteVal)) ? Number(pacienteVal) : null;
        const servicoIdNum = servicoVal && !Number.isNaN(Number(servicoVal)) ? Number(servicoVal) : null;

        const agendamento = {
            dataHora: dataHoraVal,
            status: 'AGENDADO',
            observacoes: valorOuNulo('observacoes'),
            medico: medicoIdNum !== null ? { id: medicoIdNum } : null,
            paciente: pacienteIdNum !== null ? { id: pacienteIdNum } : null,
            servico: servicoIdNum !== null ? { id: servicoIdNum } : null
        };

        try {
            const response = await fetch(`${API_URL}/api/agendamentos`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(agendamento)
            });

            if (response.ok) {
                alert('Agendamento realizado com sucesso na API do Render!');
                formCadastroAgendamento.reset();
            } else {
                const erroTexto = await response.text();
                console.error('Erro ao agendar:', response.status, erroTexto);
                alert('Erro ao realizar agendamento.');
            }
        } catch (error) {
            console.error('Erro de conexão:', error);
            alert('Erro ao conectar com a API.');
        }
    });
}

// 7. Cadastro de Serviço (servicos.html) - Alinhado com a entidade Servico
const formCadastroServico = document.getElementById('formServico');
if (formCadastroServico) {
    formCadastroServico.addEventListener('submit', async function(e) {
        e.preventDefault();

        const precoRaw = valorOuNulo('preco');
        const duracaoRaw = valorOuNulo('duracao');

        const servico = {
            nomeServico: valorOuNulo('nomeServico'),
            preco: precoRaw !== null && !Number.isNaN(Number(precoRaw)) ? Number(precoRaw) : null,
            duracaoMinutos: duracaoRaw !== null && !Number.isNaN(Number(duracaoRaw)) ? Number(duracaoRaw) : null
        };

        try {
            const response = await fetch(`${API_URL}/api/servicos`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(servico)
            });

            if (response.ok) {
                alert('Serviço cadastrado com sucesso na API do Render!');
                formCadastroServico.reset();
            } else {
                const erroTexto = await response.text();
                console.error('Erro ao cadastrar serviço:', response.status, erroTexto);
                alert('Erro ao cadastrar serviço.');
            }
        } catch (error) {
            console.error('Erro de conexão:', error);
            alert('Erro ao conectar com a API.');
        }
    });
}