# Caderno pessoal · piloto isolado
Abrir index.html por HTTPS. Sem cliente configurado usar Experimentar sem guardar. Exportar a cópia editável JSON para retomar o trabalho, ou PDF para leitura. Os ficheiros exportados ficam no dispositivo. Não usar dados de alunos em testes.

## Configuração da escola
Usar uma origem HTTPS exclusiva do piloto antes de ativar OAuth. Ativar Drive API num projeto da organização e configurar um cliente OAuth Web interno com essa origem. Configurar apenas o ID público em app.js, nunca um segredo. Solicitar validação das permissões pelo administrador antes de testar com alunos. O código da página é público. A verificação do domínio nesta página serve para selecionar a conta do Drive, não protege conteúdos escolares. Manter a autenticação e autorização do curso no servidor.

A escrita usa drive.file na conta ligada e cria uma pasta privada e um JSON por aula. A API recebe os dados diretamente do navegador. O acesso é temporário e a renovação exige o mesmo utilizador. O piloto não lê nem migra a folha do professor, não guarda chaves no dispositivo nem faz cópias persistentes automáticas locais. Fechar o caderno não encerra a sessão Google do navegador. Em computadores partilhados usar sessão de convidado e fechá-la no fim.

## Validação
Executar node test.cjs para simular a API. Em duas contas de teste da escola confirmar criação, alteração, reabertura noutro dispositivo, isolamento, recusa de autorização e exportação. Não editar em dois dispositivos simultaneamente. A comparação de versões antes de escrever não é uma operação atómica. Confirmar também o funcionamento da fotografia do curso antes de qualquer integração. Não substituir o servidor da turma por este piloto.
