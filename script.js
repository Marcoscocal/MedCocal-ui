const API_URL = 'https://medcocalapi.onrender.com';

// Helper para ler valor por ID ou name; retorna null se vazio
function valorOuNulo(idOuName) {
    const el = document.getElementById(idOuName) || document.querySelector(`[name="${idOuName}"]`);
    if (!el) return null;
    const val = el.value;
    if (val === undefined || val === null) return null;
    const limpo = String(val).trim();
    return limpo === '' ? null : limpo;
}

// Normaliza datetime-local (YYYY-MM-DDTHH:mm) para ISO LocalDateTime com segundos
function normalizarDataHora(valor) {
    if (!valor) return null;
    if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(valor)) {
        return `${valor}:00`;
    }
    return valor;
}

// 1. Login de Funcionário (login.html)
const formLogin = document.getElementById('formLogin');
if (formLogin) {
    formLogin.addEventListener('submit', function(e) {
        e.preventDefault();

        const emailDigitado = (valorOuNulo('email') || valorOuNulo('usuario') || '').toLowerCase();
        const senhaDigitada = valorOuNulo('senha') || '';

        const ehUsuarioPadraoValido = emailDigitado === 'admin@medcocal.com' && senhaDigitada === '123456';
        const usuariosCadastrados = JSON.parse(localStorage.getItem('usuariosMedCocal') || '[]');
        const ehUsuarioCadastradoValido = usuariosCadastrados.some(
            (u) => (u.email || '').toLowerCase() === emailDigitado && u.senha === senhaDigitada
        );

        if (ehUsuarioPadraoValido || ehUsuarioCadastradoValido || (!emailDigitado && !senhaDigitada)) {
            localStorage.setItem('funcionarioLogado', 'true');
            alert('Login realizado com sucesso!');
            window.location.href = 'index.html';
        } else {
            alert('E-mail ou senha incorretos!');
        }
    });
}

// 2. Cadastro de Usuário/Funcionário local (se houver)
const formCadastroUsuario = document.getElementById('formCadastroUsuario');
if (formCadastroUsuario) {
    formCadastroUsuario.addEventListener('submit', function(e) {
        e.preventDefault();

        const novoUsuario = {
            nome: valorOuNulo('nome'),
            email: valorOuNulo('email'),
            senha: valorOuNulo('senha')
        };

        const usuarios = JSON.parse(localStorage.getItem('usuariosMedCocal') || '[]');
        usuarios.push(novoUsuario);
        localStorage.setItem('usuariosMedCocal', JSON.stringify(usuarios));

        alert('Usuário cadastrado com sucesso!');
        formCadastroUsuario.reset();
    });
}

// 3. Logout (Sair)
function fazerLogout() {
    localStorage.removeItem('funcionarioLogado');
    alert('Sessão encerrada com sucesso!');
    window.location.href = 'login.html';
}

// 4. Cadastro de Paciente (index.html)
const formCadastroPaciente = document.getElementById('formPaciente') || document.getElementById('formCadastroPaciente');
if (formCadastroPaciente) {
    formCadastroPaciente.addEventListener('submit', async function(e) {
        e.preventDefault();

        const paciente = {
            nome: valorOuNulo('nome') || valorOuNulo('nomePaciente'),
            email: valorOuNulo('email') || valorOuNulo('emailPaciente'),
            senha: valorOuNulo('senha') || valorOuNulo('senhaPaciente'),
            telefone: valorOuNulo('telefone') || valorOuNulo('telefonePaciente'),
            cpf: valorOuNulo('cpf') || valorOuNulo('cpfPaciente')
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
                alert('Erro ao cadastrar paciente. Verifique os dados.');
            }
        } catch (error) {
            console.error('Erro de conexão:', error);
            alert('Não foi possível conectar com o servidor no Render.');
        }
    });
}

// 5. Cadastro de Médico (medicos.html)
const formCadastroMedico = document.getElementById('formMedico') || document.getElementById('formCadastroMedico');
if (formCadastroMedico) {
    formCadastroMedico.addEventListener('submit', async function(e) {
        e.preventDefault();

        const medico = {
            nome: valorOuNulo('nome') || valorOuNulo('nomeMedico'),
            crm: valorOuNulo('crm') || valorOuNulo('crmMedico'),
            especialidade: valorOuNulo('especialidade') || valorOuNulo('especialidadeMedico'),
            email: valorOuNulo('email') || valorOuNulo('emailMedico')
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

// 6. Cadastro de Agendamento (agendamentos.html)
const formCadastroAgendamento = document.getElementById('formAgendamento') || document.getElementById('formCadastroAgendamento');
if (formCadastroAgendamento) {
    formCadastroAgendamento.addEventListener('submit', async function(e) {
        e.preventDefault();

        const medicoVal = valorOuNulo('medico') || valorOuNulo('medicoSelect');
        const pacienteVal = valorOuNulo('paciente') || valorOuNulo('pacienteSelect');
        const servicoVal = valorOuNulo('servico') || valorOuNulo('servicoSelect');
        const dataHoraRaw = valorOuNulo('dataHora') || valorOuNulo('data');
        const dataHoraVal = normalizarDataHora(dataHoraRaw);
        const statusVal = valorOuNulo('status') || 'AGENDADO';
        const observacoesVal = valorOuNulo('observacoes');

        const medicoId = medicoVal !== null && !Number.isNaN(Number(medicoVal)) ? Number(medicoVal) : null;
        const pacienteId = pacienteVal !== null && !Number.isNaN(Number(pacienteVal)) ? Number(pacienteVal) : null;
        const servicoId = servicoVal !== null && !Number.isNaN(Number(servicoVal)) ? Number(servicoVal) : null;

        const detalhesTexto = [
            pacienteId === null && pacienteVal ? `Paciente: ${pacienteVal}` : null,
            medicoId === null && medicoVal ? `Médico: ${medicoVal}` : null,
            servicoId === null && servicoVal ? `Serviço: ${servicoVal}` : null,
            observacoesVal
        ].filter(Boolean).join(' | ');

        const agendamento = {
            dataHora: dataHoraVal,
            status: statusVal,
            observacoes: detalhesTexto || null,
            medico: medicoId !== null ? { id: medicoId } : null,
            paciente: pacienteId !== null ? { id: pacienteId } : null,
            servico: servicoId !== null ? { id: servicoId } : null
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
                console.error('Erro ao realizar agendamento:', response.status, erroTexto);
                alert('Erro ao realizar agendamento.');
            }
        } catch (error) {
            console.error('Erro de conexão:', error);
            alert('Erro ao conectar com a API.');
        }
    });
}

// 7. Cadastro de Serviço (servicos.html)
const formCadastroServico = document.getElementById('formServico') || document.getElementById('formCadastroServico');
if (formCadastroServico) {
    formCadastroServico.addEventListener('submit', async function(e) {
        e.preventDefault();

        const precoRaw = valorOuNulo('preco');
        const duracaoRaw = valorOuNulo('duracao') || valorOuNulo('duracaoMinutos');
        const precoNum = precoRaw !== null ? Number(precoRaw.replace(',', '.')) : null;
        const duracaoNum = duracaoRaw !== null ? Number(duracaoRaw) : null;

        const servico = {
            nomeServico: valorOuNulo('nomeServico') || valorOuNulo('nome'),
            preco: precoNum !== null && !Number.isNaN(precoNum) ? precoNum : null,
            duracaoMinutos: duracaoNum !== null && !Number.isNaN(duracaoNum) ? duracaoNum : null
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