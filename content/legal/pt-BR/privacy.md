# Política de Privacidade do Community Cares

**Versão:** 2026-12-31

Esta Política explica quais dados pessoais o Community Cares trata, por que trata, com quem compartilha e como você exerce os seus direitos. Ela segue a Lei Geral de Proteção de Dados Pessoais (LGPD — Lei nº 13.709/2018).

## 1. Quem somos

O Community Cares é um projeto sem fins lucrativos que mostra, num mapa, locais que ajudam pessoas, como cozinhas comunitárias e abrigos. O uso é gratuito.

- **Controladora:** MATHEUS GOMES DE SOUZA CONSULTORIA EM TECNOLOGIA DA INFORMACAO LTDA, CNPJ 58.568.503/0001-48.
- **Canal de privacidade:** matheuscoworking@outlook.com.
- **Encarregado (DPO):** a controladora é agente de tratamento de pequeno porte e, por isso, não indica encarregado (Resolução CD/ANPD nº 2/2022, art. 11). O canal de privacidade acima atende os titulares no lugar do encarregado.

Esta Política vale para o aplicativo Community Cares (Android e iOS), para o site do Community Cares e para o painel administrativo.

## 2. Dados que tratamos

### 2.1 Login

Você entra no aplicativo com uma conta do GitHub e no site com uma conta do GitHub ou do Google. O provedor de login nos envia:

- o identificador da sua conta;
- o seu nome, a sua foto e o seu e-mail principal;
- no login do aplicativo, a data de criação da conta do GitHub.

O nosso banco de dados guarda **somente o identificador da conta**. O nome, a foto e o e-mail vão apenas dentro do token de sessão assinado, que fica no seu aparelho ou navegador. Com a data de criação da conta do GitHub, o servidor calcula a data a partir da qual você pode entrar no ranking (criação da conta + 30 dias) e guarda só essa data.

No aplicativo, a tela de perfil mostra o seu perfil público do GitHub (nome, usuário, foto, bio e localização). O aplicativo lê esses dados direto do GitHub, no seu aparelho. O nosso servidor não guarda esses dados.

### 2.2 Confirmação de idade

O serviço é só para pessoas com 18 anos ou mais. No login do aplicativo e no login do site, você confirma essa idade. No aplicativo, guardamos a data da última confirmação e a versão do texto que você confirmou. No site, o servidor confere a confirmação antes de concluir o login e não a guarda.

### 2.3 Conquistas e uso do aplicativo

Para dar conquistas e pontos, o aplicativo envia ao servidor 3 tipos de evento: abrir o aplicativo, usar os filtros do mapa e abrir os detalhes de um local. Com esses eventos, guardamos:

- as conquistas que você desbloqueou, com a data;
- os dias em que você usou o aplicativo;
- a contagem diária de uso dos filtros;
- os identificadores dos locais cujos detalhes você abriu, com a data;
- a quantidade de locais sugeridos por você que um administrador aprovou.

As conquistas ligadas a cozinhas, abrigos e outros locais de ajuda são **privadas**: não aparecem no ranking e não contam pontos. A lista dos locais que você abriu também é privada.

### 2.4 Ranking (opcional)

O ranking mensal é opcional e começa desligado. Se você ligar o ranking:

- você escolhe um apelido;
- o seu apelido, os seus pontos e a sua posição ficam visíveis para as pessoas com login no aplicativo;
- guardamos cada vez que você liga ou desliga o ranking, com data, hora e a versão do texto de consentimento.

O ranking mostra os 10 primeiros e a sua posição. Ele não mostra a sua lista de conquistas. Quem não tem login no aplicativo não vê o ranking.

### 2.5 Localização do aparelho

Com a sua permissão, o aplicativo usa a localização do aparelho para mostrar onde você está no mapa. Fora do pedido de rota, a localização fica no aparelho, e o nosso servidor não recebe a sua posição.

Quando você pede uma rota até um local, o aplicativo envia ao nosso servidor a sua posição naquele momento, o local escolhido, o modo (a pé, carro ou transporte público) e o idioma. O servidor envia a sua posição e as coordenadas do local ao Google (Routes API), que calcula a rota. O servidor devolve a rota ao aplicativo e não guarda a sua posição nem a rota, nem nos registros técnicos.

O mapa do aplicativo é fornecido pelo Google Maps no Android e pelo Apple Maps no iOS. No site, a página de sugestão de local usa o Google Maps para você marcar o local. Esses provedores recebem dados técnicos do aparelho ou do navegador, como o endereço IP, para desenhar o mapa, conforme as políticas deles. O Google trata a posição enviada para a rota conforme os termos dele.

### 2.6 Sugestões de locais

No site, você pode sugerir um local: nome, tipo, endereço, contato, coordenadas e uma foto. Se você entrou no site com o GitHub, a sugestão fica ligada à sua conta até a análise de um administrador. Com o Google, a sugestão não fica ligada à sua conta. Um local aprovado fica público no mapa, sem o nome de quem sugeriu. Não inclua dados pessoais de outras pessoas, como um telefone particular, sem autorização delas.

### 2.7 Sessão

- **Aplicativo:** os tokens de sessão ficam no armazenamento seguro do aparelho.
- **Site:** a sessão usa um cookie essencial (`refresh`, HttpOnly), válido por 30 dias.
- **Servidor:** guardamos só o hash do token de renovação, nunca o token, com a data de expiração.
- **Sair da conta no aplicativo:** o aplicativo apaga a sessão do aparelho e pede ao servidor que apague a sessão dele. Se esse pedido não chegar ao servidor, por exemplo sem internet, a sessão do servidor expira em no máximo 30 dias.
- **Sair da conta no site:** o site pede ao servidor que apague a sessão e o cookie. Se esse pedido não chegar ao servidor, por exemplo sem internet, o site guarda no navegador uma marca sem dados pessoais e continua fora da conta. O site repete o pedido quando a internet volta e em cada nova visita. Até o pedido chegar ao servidor, o navegador mantém o cookie, e a sessão expira em no máximo 30 dias.

### 2.8 Registros técnicos

O servidor registra cada requisição: endereço IP, data e hora, método, rota, código de resposta e cabeçalhos técnicos, como o navegador. Os registros removem tokens, senhas e cookies, e não guardam o texto das perguntas, o texto das respostas nem a posição enviada para a rota. Usamos esses registros para segurança, prevenção de abuso e correção de erros.

### 2.9 Estatísticas do site

O site usa o Vercel Web Analytics, para contar visitas de forma agregada, e o Vercel Speed Insights, para medir o tempo de carregamento das páginas. Os dois não usam cookies e não identificam você: guardam dados como a página, o site de origem, o país ou a cidade aproximada, o sistema, o navegador, o tipo de aparelho e as medidas de desempenho.

### 2.10 Administradores

Para as pessoas que administram o serviço, guardamos nome, usuário, e-mail e senha (como hash, nunca em texto puro). O e-mail serve para a redefinição de senha.

### 2.11 Assistente de IA

O aplicativo tem uma página de perguntas e respostas com um assistente de inteligência artificial. As perguntas comuns sugeridas na tela são respondidas no próprio aparelho, com o texto aprovado do FAQ, sem usar um modelo nem a cota do modelo. Só as perguntas digitadas vão para um modelo.

Quando você digita uma pergunta, o aplicativo envia o texto ao servidor. O servidor envia o texto a provedores externos de modelos de IA: a Groq e, como alternativa, os modelos gratuitos da OpenRouter. O modelo recebe os fatos do projeto e os locais aprovados. Não enviamos a sua posição.

Os termos da Groq não permitem que ela use o texto para treinar nem ajustar modelos. Por padrão, a Groq não retém dados de clientes para requisições de inferência. A Groq pode registrar as entradas por até 30 dias para verificações de confiabilidade ou abuso.

Os provedores dos modelos gratuitos da OpenRouter podem guardar o texto e usá-lo. Não digite dados pessoais na pergunta.

O Community Cares não guarda o texto das perguntas nem o texto das respostas. O servidor guarda uma contagem diária de perguntas por usuário só para o dia UTC atual. Ele apaga as contagens mais antigas quando o servidor inicia ou na próxima pergunta. Ele apaga a sua contagem quando você exclui a conta.

## 3. Finalidades e bases legais

| Finalidade | Dados | Base legal (LGPD) |
|---|---|---|
| Criar e manter a sua conta, mostrar o mapa, o perfil e as conquistas | Login, sessão, conquistas e uso | Execução de contrato (art. 7º, V) |
| Restringir o serviço a maiores de 18 anos | Confirmação de idade | Execução de contrato (art. 7º, V) |
| Mostrar você no ranking público | Apelido, pontos e posição | Consentimento (art. 7º, I) |
| Provar o seu consentimento para o ranking | Registro de liga e desliga, com a versão do texto | Exercício regular de direitos (art. 7º, VI) |
| Publicar locais sugeridos | Sugestões de locais | Execução de contrato (art. 7º, V) |
| Responder às perguntas digitadas com o assistente de IA | Texto das perguntas digitadas (enviado ao provedor, não guardado pelo Community Cares) e contagem diária de perguntas | Execução de contrato (art. 7º, V) |
| Traçar a rota até um local, quando você pede | Posição do aparelho no momento do pedido e local escolhido (enviados ao Google, não guardados pelo Community Cares) e contagem de pedidos por hora | Execução de contrato (art. 7º, V) |
| Segurança, limites contra abuso e correção de erros | Registros técnicos | Legítimo interesse (art. 7º, IX) |
| Entender o uso e o desempenho do site de forma agregada | Estatísticas do site | Legítimo interesse (art. 7º, IX) |
| Operar o painel administrativo | Dados de administradores | Execução de contrato (art. 7º, V) |

Você pode retirar o consentimento do ranking a qualquer momento, no perfil do aplicativo. A retirada não afeta o tratamento feito antes dela.

## 4. Compartilhamento

Não vendemos dados pessoais e não mostramos publicidade. Compartilhamos dados só com os provedores necessários para o serviço funcionar:

| Provedor | Uso |
|---|---|
| Render | Hospedagem do servidor (Estados Unidos) |
| Aiven | Banco de dados PostgreSQL |
| Amazon Web Services (Amazon S3) | Fotos dos locais sugeridos |
| Vercel | Hospedagem do site e do painel, e estatísticas de visita e de desempenho do site |
| Provedor de e-mail (SMTP) | E-mail de redefinição de senha dos administradores |
| GitHub e Google | Login. Esses provedores tratam os seus dados conforme as políticas deles. |
| Google (Google Maps) e Apple (Apple Maps) | Mapa do aplicativo, e mapa da página de sugestão do site (Google Maps) |
| Google (Routes API) | Cálculo das rotas do aplicativo: recebe a posição do aparelho e as coordenadas do local quando você pede uma rota |
| Groq | Modelos de IA do assistente (primeiro provedor): recebe o texto das perguntas digitadas para gerar as respostas |
| OpenRouter e os provedores dos modelos gratuitos | Modelos de IA do assistente (alternativa): recebem o texto das perguntas digitadas para gerar as respostas. Os provedores dos modelos gratuitos podem guardar o texto e usá-lo. |

Também podemos compartilhar dados quando a lei exigir ou por ordem de autoridade competente.

## 5. Transferência internacional

Alguns provedores guardam ou tratam dados fora do Brasil, como nos Estados Unidos. Quando a transferência é necessária para executar o contrato com você, ela se baseia no art. 33, IX, da LGPD. Os registros técnicos e as estatísticas do site, que usam o legítimo interesse, seguem os termos de proteção de dados que esses provedores oferecem aos clientes. Escolhemos provedores com medidas de segurança reconhecidas pelo mercado.

## 6. Por quanto tempo guardamos

| Dado | Prazo |
|---|---|
| Conta, conquistas, uso, apelido e registros de consentimento | Até a exclusão da conta |
| Sessão | Até o servidor receber o pedido de saída ou até a expiração, em no máximo 30 dias |
| Contagem diária de perguntas | O servidor guarda a contagem só para o dia UTC atual. Ele apaga as contagens mais antigas quando o servidor inicia ou na próxima pergunta, e apaga a sua contagem quando você exclui a conta. |
| Texto das perguntas e das respostas | O Community Cares não guarda. O provedor de IA trata o texto conforme os termos dele. |
| Posição e rota | O Community Cares não guarda. O Google trata a posição conforme os termos dele. |
| Contagem de pedidos de rota | O servidor guarda a contagem só na memória, para limitar o uso, e a apaga no máximo 2 horas depois do último pedido. |
| Sugestão de local | Até a análise. Um local aprovado fica público, sem ligação com a sua conta. |
| Registros técnicos | Pelo prazo de retenção do provedor de hospedagem, no máximo 6 meses |
| Estatísticas do site | Agregadas e sem identificação, conforme o Vercel Web Analytics e o Vercel Speed Insights |

Quando você exclui a conta no aplicativo, o servidor apaga na hora a conta, as conquistas, os dados de uso, o apelido, os registros de consentimento, a contagem diária de perguntas e todas as sessões, inclusive as do site. As sugestões de locais perdem a ligação com a sua conta. As cópias de segurança do provedor de banco de dados podem manter dados por um período curto, até a rotação delas.

## 7. Os seus direitos

A LGPD garante a você (art. 18):

- confirmar se tratamos os seus dados e acessar esses dados;
- corrigir dados incompletos, inexatos ou desatualizados;
- pedir anonimização, bloqueio ou eliminação de dados desnecessários ou tratados em desconformidade com a lei;
- pedir a portabilidade dos dados;
- pedir a eliminação dos dados tratados com o seu consentimento;
- saber com quem compartilhamos os seus dados;
- saber que pode negar o consentimento e o que acontece se negar;
- retirar o consentimento.

A LGPD também garante a revisão de decisões tomadas só por tratamento automatizado (art. 20).

Você pode fazer algumas ações direto no aplicativo:

- **Excluir a conta:** Perfil → Excluir conta.
- **Sair do ranking:** desligue o ranking no perfil.

Para os outros pedidos, escreva para matheuscoworking@outlook.com. Respondemos em até 15 dias. Podemos pedir uma confirmação de identidade antes de atender. Você também pode reclamar à Autoridade Nacional de Proteção de Dados (ANPD).

## 8. Segurança

Usamos conexão criptografada (HTTPS), guardamos tokens e senhas só como hash, removemos tokens e senhas dos registros técnicos e restringimos o acesso aos dados às pessoas autorizadas pela controladora. Nenhum sistema é totalmente seguro. Se ocorrer um incidente de segurança com risco relevante, avisamos os titulares afetados e a ANPD, conforme a LGPD.

## 9. Menores de idade

O Community Cares é só para pessoas com 18 anos ou mais. Se soubermos que uma conta pertence a uma pessoa com menos de 18 anos, excluímos a conta.

## 10. Cookies

O site usa só o cookie essencial de sessão (`refresh`). O painel administrativo usa o seu próprio cookie essencial de sessão (`__Host-admin_token`), válido por 15 minutos. Não usamos cookies de publicidade nem de rastreamento. O Google Maps da página de sugestão pode usar recursos próprios do navegador, conforme a política do Google. O aplicativo não usa cookies.

## 11. Alterações desta Política

Podemos atualizar esta Política. A versão no topo mostra a data da última alteração. Se uma mudança for relevante, avisamos no aplicativo ou no site antes de ela valer. Se o texto do consentimento do ranking mudar, pedimos o seu consentimento de novo.

## 12. Contato

Privacidade e dados pessoais: matheuscoworking@outlook.com.
