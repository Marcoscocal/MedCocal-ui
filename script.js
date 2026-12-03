// URL base da API hospedada no Render
const API_URL = 'https://medcocalapi.onrender.com';

// Helper seguro para ler valores de inputs pelo ID
function valorOuNulo(id) {
    const el = document.getElementById(id);
    if (!el) return null;
    const val = (el.value || '').trim();
    return val === '' ? null : val;
}

// Garante que os usuários padrão estejam sempre disponíveis
(function garantirUsuariosPadrao() {
    const usuarioPadrao = {
        nome: 'Usuário de Teste',
        usuario: 'teste',
        email: 'teste@medcocal.com',
        cpf: '000.000.000-00',
        celular: '(00) 00000-0000',
        senha: '123'
    };

    const adminPadrao = {
        nome: 'Administrador MedCocal',
        usuario: 'admin',
        email: 'admin@medcocal.com',
        cpf: '000.000.000-00',
        celular: '(00) 00000-0000',
        senha: '123456'
    };

    localStorage.setItem('usuarioTestePadrao', JSON.stringify(usuarioPadrao));
    localStorage.setItem('adminPadraoMedCocal', JSON.stringify(adminPadrao));
})();

// Proteção de acesso às rotas internas
(function protegerRotas() {
    const usuarioLogado = localStorage.getItem('funcionarioLogado');
    const paginaAtual = window.location.pathname.split('/').pop();
    const paginasPublicas = ['login.html', 'cadastro.html', ''];

    if (!usuarioLogado && !paginasPublicas.includes(paginaAtual)) {
        window.location.href = 'login.html';
    }
})();

// 1. Cadastro de Funcionário / Usuário (cadastro.html)
const formCadastroFuncionario = document.getElementById('formCadastroFuncionario');
if (formCadastroFuncionario) {
    formCadastroFuncionario.addEventListener('submit', async function(e) {
        e.preventDefault();

        const nomeVal = valorOuNulo('nomeFuncionario') || valorOuNulo('nome') || 'Usuário';
        const emailVal = (valorOuNulo('emailFuncionario') || valorOuNulo('email') || '').toLowerCase();
        const usuarioVal = (valorOuNulo('usuario') || emailVal).toLowerCase();
        const cpfVal = valorOuNulo('cpfFuncionario') || valorOuNulo('cpf') || '';
        const celularVal = valorOuNulo('celularFuncionario') || valorOuNulo('celular') || '';
        const tipoUsuario = (valorOuNulo('tipoUsuario') || 'funcionario').toLowerCase();

        const senhaEl = document.getElementById('senhaFuncionario') || document.getElementById('senha');
        const confirmarEl = document.getElementById('confirmarSenha');

        const senha = senhaEl ? senhaEl.value.trim() : '';
        const confirmarSenha = confirmarEl ? confirmarEl.value.trim() : senha;

        if (!emailVal && !usuarioVal) {
            alert('Informe um e-mail ou nome de usuário.');
            return;
        }

        if (confirmarEl && senha !== confirmarSenha) {
            alert('As senhas não coincidem!');
            return;
        }

        const novoUsuario = {
            nome: nomeVal,
            email: emailVal,
            usuario: usuarioVal,
            cpf: cpfVal,
            celular: celularVal,
            tipo: tipoUsuario,
            senha: senha
        };

        // Salva na lista local de usuários e no registro individual para compatibilidade
        const usuarios = JSON.parse(localStorage.getItem('usuariosMedCocal') || '[]');
        const indiceExistente = usuarios.findIndex(
            (u) =>
                ((u.email || '').toLowerCase() === emailVal && emailVal) ||
                ((u.usuario || '').toLowerCase() === usuarioVal && usuarioVal)
        );

        if (indiceExistente >= 0) {
            usuarios[indiceExistente] = novoUsuario;
        } else {
            usuarios.push(novoUsuario);
        }

        localStorage.setItem('usuariosMedCocal', JSON.stringify(usuarios));
        localStorage.setItem('funcionarioCadastrado', JSON.stringify(novoUsuario));

        // Envia para a API caso exista seletor de tipo (médico / funcionário)
        if (document.getElementById('tipoUsuario')) {
            const rotaAPI = tipoUsuario === 'medico' ? `${API_URL}/api/medicos` : `${API_URL}/api/funcionarios`;
            try {
                await fetch(rotaAPI, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(novoUsuario)
                });
            } catch (error) {
                console.warn('API não acionada ou indisponível para cadastro de conta local:', error);
            }
        }

        alert('Conta criada com sucesso! Faça login para continuar.');
        window.location.href = 'login.html';
    });
}

// 2. Login de Funcionário / Usuário (login.html)
const formLogin = document.getElementById('formLogin');
if (formLogin) {
    formLogin.addEventListener('submit', function(e) {
        e.preventDefault();

        const loginDigitado = (
            valorOuNulo('loginEmail') ||
            valorOuNulo('email') ||
            valorOuNulo('usuario') ||
            ''
        ).trim().toLowerCase();

        const senhaDigitada = (
            valorOuNulo('loginSenha') ||
            valorOuNulo('senha') ||
            ''
        ).trim();

        if (!loginDigitado || !senhaDigitada) {
            alert('Preencha o e-mail/usuário e a senha.');
            return;
        }

        const usuarioPadrao = JSON.parse(localStorage.getItem('usuarioTestePadrao') || 'null');
        const adminPadrao = JSON.parse(localStorage.getItem('adminPadraoMedCocal') || 'null');
        const funcionarioCadastrado = JSON.parse(localStorage.getItem('funcionarioCadastrado') || 'null');
        const usuariosCadastrados = JSON.parse(localStorage.getItem('usuariosMedCocal') || '[]');

        const candidatos = [
            usuarioPadrao,
            adminPadrao,
            funcionarioCadastrado,
            ...usuariosCadastrados
        ].filter(Boolean);

        const usuarioEncontrado = candidatos.find((u) => {
            const emailU = (u.email || '').trim().toLowerCase();
            const userU = (u.usuario || '').trim().toLowerCase();
            const nomeU = (u.nome || '').trim().toLowerCase();
            return (
                (emailU && emailU === loginDigitado) ||
                (userU && userU === loginDigitado) ||
                (nomeU && nomeU === loginDigitado)
            );
        });

        if (!usuarioEncontrado) {
            alert('Usuário não encontrado ou inexistente!');
            return;
        }

        if (usuarioEncontrado.senha !== senhaDigitada) {
            alert('E-mail/usuário ou senha incorretos!');
            return;
        }

        const dadosUsuarioLogado = {
            nome: usuarioEncontrado.nome || usuarioEncontrado.usuario || usuarioEncontrado.email,
            email: usuarioEncontrado.email || usuarioEncontrado.usuario || ''
        };

        localStorage.setItem('funcionarioLogado', 'true');
        localStorage.setItem('usuarioLogado', JSON.stringify(dadosUsuarioLogado));
        alert(`Bem-vindo(a), ${dadosUsuarioLogado.nome}!`);
        window.location.href = 'index.html';
    });
}

// 3. Exibir nome e e-mail do usuário logado nas páginas
function exibirUsuarioLogado() {
    const raw = localStorage.getItem('usuarioLogado');
    if (!raw) return;

    try {
        const usuario = JSON.parse(raw);
        const nomeCompleto = usuario.nome || usuario.usuario || usuario.email || 'Usuário';
        const primeiroNome = nomeCompleto.trim().split(/\s+/)[0] || 'Usuário';
        const email = usuario.email || '';

        document.querySelectorAll('[data-usuario-nome], #nome-usuario').forEach((el) => {
            el.textContent = nomeCompleto;
        });

        document.querySelectorAll('[data-usuario-primeiro-nome], #primeiro-nome-usuario').forEach((el) => {
            el.textContent = primeiroNome;
        });

        document.querySelectorAll('[data-usuario-email], #email-usuario').forEach((el) => {
            el.textContent = email;
        });
    } catch (err) {
        console.error('Erro ao exibir usuário logado:', err);
    }
}

document.addEventListener('DOMContentLoaded', exibirUsuarioLogado);

// 4. Função de Logout (Sair)
function fazerLogout() {
    localStorage.removeItem('funcionarioLogado');
    localStorage.removeItem('usuarioLogado');
    alert('Sessão encerrada com sucesso!');
    window.location.href = 'login.html';
}

const btnSair = document.getElementById('btn-sair');
if (btnSair) {
    btnSair.addEventListener('click', fazerLogout);
}

// 5. Cadastro de Paciente (index.html) - Integrado com a API do Render
const formCadastroPaciente = document.getElementById('formCadastroPaciente');
if (formCadastroPaciente) {
    formCadastroPaciente.addEventListener('submit', async function(e) {
        e.preventDefault();

        const paciente = {
            nome: document.getElementById('nomePaciente').value,
            email: document.getElementById('emailPaciente').value,
            senha: document.getElementById('senhaPaciente').value,
            telefone: document.getElementById('telefonePaciente').value,
            cpf: document.getElementById('cpfPaciente').value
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
                alert('Erro ao cadastrar paciente. Verifique os dados.');
            }
        } catch (error) {
            console.error('Erro de conexão:', error);
            alert('Não foi possível conectar com o servidor no Render.');
        }
    });
}

// 6. Cadastro de Médico (medicos.html) - Integrado com a API do Render
const formCadastroMedico = document.getElementById('formCadastroMedico');
if (formCadastroMedico) {
    formCadastroMedico.addEventListener('submit', async function(e) {
        e.preventDefault();

        const medico = {
            nome: document.getElementById('nomeMedico').value,
            crm: document.getElementById('crmMedico').value,
            especialidade: document.getElementById('especialidadeMedico').value,
            email: document.getElementById('emailMedico').value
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
                alert('Erro ao cadastrar médico.');
            }
        } catch (error) {
            console.error('Erro de conexão:', error);
            alert('Erro ao conectar com a API.');
        }
    });
}

// 7. Cadastro de Agendamentos (agendamentos.html) - Integrado com a API do Render
async function carregarSelectsAgendamento() {
    const pacienteSelect = document.getElementById('pacienteSelect');
    const medicoSelect = document.getElementById('medicoSelect');
    if (!pacienteSelect || !medicoSelect) return;

    try {
        const [resPacientes, resMedicos] = await Promise.all([
            fetch(`${API_URL}/api/pacientes`),
            fetch(`${API_URL}/api/medicos`)
        ]);

        const pacientes = resPacientes.ok ? await resPacientes.json() : [];
        const medicos = resMedicos.ok ? await resMedicos.json() : [];

        pacienteSelect.innerHTML = pacientes.length
            ? '<option value="">Selecione um paciente</option>' +
              pacientes.map(p => `<option value="${p.id}">#${p.id} - ${p.nome || p.usuario || 'Paciente'}</option>`).join('')
            : '<option value="">Nenhum paciente cadastrado</option>';

        medicoSelect.innerHTML = medicos.length
            ? '<option value="">Selecione um médico</option>' +
              medicos.map(m => `<option value="${m.id}">#${m.id} - ${m.nome || 'Médico'}${m.especialidade ? ` (${m.especialidade})` : ''}</option>`).join('')
            : '<option value="">Nenhum médico cadastrado</option>';
    } catch (err) {
        console.error('Erro ao carregar pacientes/médicos:', err);
        pacienteSelect.innerHTML = '<option value="">Erro ao carregar pacientes</option>';
        medicoSelect.innerHTML = '<option value="">Erro ao carregar médicos</option>';
    }
}

document.addEventListener('DOMContentLoaded', carregarSelectsAgendamento);

const formAgendamento = document.getElementById('formAgendamento');

if (formAgendamento) {
    formAgendamento.addEventListener('submit', async function(e) {
        e.preventDefault();

        const pacienteId = Number(valorOuNulo('pacienteSelect'));
        const medicoId = Number(valorOuNulo('medicoSelect'));
        const dataHoraRaw = valorOuNulo('dataHoraInput');
        const observacoes = valorOuNulo('observacoesInput') || '';

        if (!Number.isInteger(pacienteId) || pacienteId <= 0) {
            alert('Selecione um paciente válido.');
            return;
        }

        if (!Number.isInteger(medicoId) || medicoId <= 0) {
            alert('Selecione um médico válido.');
            return;
        }

        if (!dataHoraRaw) {
            alert('Informe a data e o horário do agendamento.');
            return;
        }

        const dataHora = dataHoraRaw.length === 16 ? `${dataHoraRaw}:00` : dataHoraRaw;

        const agendamento = {
            dataHora: dataHora,
            status: 'AGENDADO',
            observacoes: observacoes,
            paciente: {
                id: pacienteId
            },
            medico: {
                id: medicoId
            }
        };

        const botao = formAgendamento.querySelector('button[type="submit"]');

        try {
            if (botao) {
                botao.disabled = true;
                botao.textContent = 'Salvando...';
            }

            const response = await fetch(`${API_URL}/api/agendamentos`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(agendamento)
            });

            if (response.ok) {
                const salvo = await response.json();

                alert(`Agendamento cadastrado com sucesso!\nID: ${salvo.id}`);

                formAgendamento.reset();
                carregarSelectsAgendamento();

                console.log('Agendamento salvo:', salvo);
            } else {
                const erro = await response.text();
                console.error('Erro retornado pela API:', erro);

                alert(
                    `Não foi possível cadastrar o agendamento.\n` +
                    `Código HTTP: ${response.status}\n` +
                    `Verifique o console para mais detalhes.`
                );
            }
        } catch (error) {
            console.error('Erro ao conectar com a API:', error);

            alert(
                'Erro de comunicação com a API do Render. ' +
                'Verifique se o servidor está disponível.'
            );
        } finally {
            if (botao) {
                botao.disabled = false;
                botao.textContent = 'Salvar Agendamento';
            }
        }
    });
}