# App de gestão financeira

App de finanças pessoais que roda direto no navegador, sem instalação e sem servidor. É um único arquivo, `index.html`.

**Use aqui:** https://josimar-cmachado.github.io/App-gestao-financeira/

## O que ele faz

- **Categorias em dois níveis** (grupo › subcategoria), no modelo do orçamento doméstico do Idec: Alimentação, Moradia, Educação, Animal de estimação, Saúde, Transporte, Pessoais, Lazer, Serviços financeiros e Investimentos, com subcategorias e a opção de criar as suas.
- **Leitura de cupom e nota fiscal por foto**: lê o QR Code da NFC-e e o texto do cupom no próprio aparelho, e preenche valor, data, loja, endereço, forma de pagamento e categoria.
- **Lançamentos** de receitas e despesas, com etiquetas, despesas divididas com outras pessoas e busca.
- **Importação de extrato e fatura** em PDF (testado com o Itaú), OFX ou CSV, com categoria automática que aprende com as suas correções e ignora lançamentos repetidos. Na fatura de cartão (testado com o OFX do Nubank), o app escolhe o cartão, deixa de fora o pagamento da fatura e reconhece compras parceladas.
- **Saldo previsto até o fim do mês**: soma contas a pagar e a receber, faturas e lançamentos futuros, avisa o dia mais apertado e mostra quanto dá para gastar por dia.
- **Várias contas** (corrente, poupança, carteira, investimentos) e transferências entre elas.
- **Cartões de crédito**, com faturas por fechamento e vencimento, parcelas e limite comprometido.
- **Contas fixas** que se repetem todo mês, com status de paga, atrasada ou vencendo, e lançamento automático.
- **Orçamento por envelopes**, com sugestão pela média e sobra que passa para o mês seguinte.
- **Patrimônio líquido** com histórico mensal, e **plano de quitação de dívidas** (maior juros primeiro ou menor dívida primeiro).
- **Salário e benefícios**: INSS e IR pelas tabelas de 2026, VR/VA, 13º, férias e FGTS.
- **Indicadores e dicas**: taxa de poupança, regra 50/30/20, reserva de emergência, alertas de gastos acima da média.
- **Economizar e investir**: caminho em 4 passos, simulador de juros compostos com inflação e metas.
- **Relatórios anuais**, com resumo para o Imposto de Renda e exportação em CSV (Excel) e HTML.

## Navegação

No celular, o menu fica embaixo: **Início**, **Lançamentos**, **+** (novo lançamento), **Cartões** e **Mais**. Em **Mais** estão Resumo do mês, Contas fixas, Orçamento, Economizar e investir, Patrimônio, Salário e benefícios, Carteira, Veículos, Relatórios e **Ajustes** (avisos, backup e senha). No computador, as seções aparecem em abas no topo.

O **Início** mostra primeiro o quadro **Minhas contas**, com o saldo de hoje de cada banco e o total; tocar em um banco abre os lançamentos dele. Depois vêm as contas atrasadas ou que vencem em 7 dias, com o botão **Paguei**, o saldo previsto, os maiores gastos e as dicas mais importantes. O botão de olho esconde os valores em todas as telas; exportações e formulários de lançamento continuam com os números.

## Instalar como app (PWA)

O app pode ser instalado e **abre sem internet**.

- **Android (Chrome):** toque em **Instalar app**, no topo da página, ou no menu **⋮ → Instalar app**.
- **iPhone (Safari):** toque em **Compartilhar → Adicionar à Tela de Início**.
- **Computador (Chrome/Edge):** clique no ícone de instalar na barra de endereço.

## Backup no Google Drive

Em **Mais → Ajustes → Backup dos seus dados**, toque em **Salvar backup no Google Drive** e escolha **Drive** no compartilhamento do celular. Para restaurar, toque em **Restaurar de um backup** e escolha o arquivo no Drive. O app avisa quando o último backup tem mais de 7 dias.

### Backup automático

Em **Mais → Ajustes → Backup automático no Google Drive**, toque em **Conectar** uma vez. O app envia uma cópia quando os dados mudam e, ao abrir, renova o acesso sem mostrar tela. Ele guarda um arquivo por dia, dos últimos 30 dias de uso, por aparelho, na pasta "Minhas finanças". É uma cópia de segurança, não uma sincronização entre aparelhos.

A função só aparece quando a constante `GCLIENT`, no `index.html`, tem um ID de cliente OAuth do Google Cloud:

1. Crie um projeto em https://console.cloud.google.com e ative a **Google Drive API**.
2. Em **Google Auth Platform**, configure o app.
3. Em **Clients**, crie um cliente do tipo **Web application** com a URI de redirecionamento `https://josimar-cmachado.github.io/App-gestao-financeira/` (igual, com a barra no final).
4. Copie o **Client ID** (termina em `.apps.googleusercontent.com`). Ele é público; a **chave secreta não é usada** e não deve ser colocada no código.

A permissão pedida é `drive.file`, que só alcança arquivos criados pelo próprio app.

## Resumo do mês

Em **Mais → Resumo do mês** (ou pelo Início), veja quanto sobrou, o que subiu e caiu em relação ao mês anterior, onde dá para economizar, os maiores gastos e o que já está comprometido no mês seguinte. A economia estimada soma só gastos por escolha acima da sua própria média e custos evitáveis, como juros, multas e tarifas. Nos últimos 3 dias do mês e na primeira semana do seguinte, o Início mostra um atalho.

## Carteira de investimentos

Em **Mais → Carteira**, registre compras e vendas de ações, FIIs, ETFs e BDRs. Busque pelo código ou nome e informe quantidade, preço e taxas. O app calcula o preço médio, o lucro ou prejuízo pela última cotação e o resultado das vendas. Também aceita desdobramentos e grupamentos. A bonificação entra como compra, pelo valor informado pela empresa.

As cotações vêm da lista pública da [brapi.dev](https://brapi.dev), com atraso e sem precisar de chave. O lucro não inclui dividendos nem imposto. O valor da carteira entra no patrimônio e, no relatório para o Imposto de Renda, aparece pelo valor de compra.

### CDB, LCI, LCA e Tesouro

Informe valor, data e taxa (% do CDI, CDI +, Selic +, prefixado ou IPCA +). O rendimento é estimado dia a dia com os índices do Banco Central, e o app mostra o valor líquido se você resgatar hoje, com IOF e IR regressivo. LCI e LCA emitidas até 31/12/2026 são isentas; as de 2027 em diante pagam 5% (Lei 15.588/2026). Use **Corrigir valor** para ajustar pelo app do banco, principalmente no Tesouro Prefixado e no IPCA+, que variam de preço antes do vencimento. A taxa de custódia da B3 e os juros semestrais não são calculados.

### Proventos

Registre dividendos, JCP, rendimentos de FIIs e juros com o valor que caiu na conta. Se informar o valor por cota, o app sugere o total pela quantidade que você tinha. Proventos com data futura ficam em **A receber**. O app mostra o total e a média mensal, o retorno de cada investimento com proventos e os totais do ano no relatório para o Imposto de Renda.

## Veículos

Em **Mais → Veículos**, registre abastecimentos, serviços, despesas e receitas de cada carro ou moto. O consumo é calculado de tanque cheio a tanque cheio, e o app mostra o custo de combustível e o custo total por km, a evolução por tanque e os gastos por mês. Cada registro pode virar um lançamento financeiro, na conta ou no cartão.

Os **lembretes de manutenção** valem por quilometragem, por tempo (o que vier primeiro) ou por data de vencimento, como seguro e IPVA. A data prevista por km é uma estimativa pelo ritmo dos registros. Ao registrar o serviço com o mesmo nome, a contagem recomeça sozinha. Eles aparecem no Início e, com os avisos ligados, também como notificação.

No abastecimento, **Cupom do posto** preenche data, valor, litros, preço, combustível e posto; falta só a quilometragem. A calculadora **Etanol ou gasolina?** usa a regra dos 70% ou, com histórico suficiente, o consumo do próprio veículo.

Em **Quanto vale**, o app busca o preço na tabela FIPE (API gratuita da [Parallelum](https://github.com/deividfortuna/fipe)) e soma o veículo ao Patrimônio. O valor é atualizado uma vez por mês, a menos que você o altere à mão.

Para trazer o histórico do **Carango**, exporte a planilha `.xlsx` e escolha em **Importar do Carango**. O arquivo é lido no aparelho. Registros já importados não se repetem; rotas não são importadas.

## Lançar rápido

No **+**, a faixa **Repetir um recente** preenche tudo com um toque: mude o valor se precisar e salve. As categorias que você mais usa aparecem primeiro; as demais ficam em **Outras…**, com busca. Itens, etiquetas, divisão e **Repete todo mês** ficam em **Mais opções**.

## Leitura de cupom fiscal

No botão **+**, toque em **📷 Cupom**: a câmera abre dentro do app, avisa quando acha o QR Code da nota e tira a foto em alta resolução. Se preferir, use **🖼️ Galeria** para escolher uma foto já tirada. Se a leitura vier fraca, o app procura o texto na foto de outro jeito e tenta de novo. A foto é lida no próprio aparelho (QR Code e OCR com Tesseract.js) e não é enviada a nenhum servidor. Só o CNPJ da loja é consultado na BrasilAPI, para obter o nome, o endereço e o ramo de atividade.

### Itens da compra e preços

Do cupom fiscal o app também lê os produtos, com quantidade e valor, e confere se a soma bate com o total. Os itens podem ser corrigidos, removidos ou digitados em **Itens da compra**. Em **Relatórios → Preços dos produtos** dá para ver o último preço, a variação e onde foi mais barato. Produtos com código de barras lido são reconhecidos entre lojas diferentes; os demais dependem de o nome ser igual.

## Lançar por voz

No **+**, toque em **🎤 Voz** e diga, por exemplo, "gastei 45 reais na farmácia no débito ontem". O app preenche valor, descrição, data, categoria, pagamento e parcelas para você conferir; nada é salvo sozinho. Um lançamento por frase. O reconhecimento de voz é do navegador e, no Chrome, pode enviar o áudio ao Google. Sem suporte ou sem internet, dá para escrever a frase.

## Lembretes de vencimento

Em **Mais → Ajustes → Lembretes de vencimento**, toque em **Ativar avisos** para ser avisado antes de cada conta fixa e fatura vencer. Com o app instalado pelo Chrome no Android, os avisos chegam com o app fechado, sem servidor. É o Android que decide a hora, então pode haver atraso. Contas com lançamento automático ou pagas no cartão não geram aviso (a fatura gera). Para mais garantia, **Colocar na Agenda do Google** cria um compromisso mensal para cada conta.

## Compartilhar com o app (Android)

Com o app instalado pelo Chrome, abra o extrato em PDF, a foto do cupom ou o comprovante de Pix, toque em **Compartilhar** e escolha **Finanças**. O app identifica se é extrato ou comprovante e abre a tela certa para você conferir. Também aceita o **texto da nota oficial**: na página da Fazenda, toque em **Selecionar tudo → Compartilhar → Finanças** e o lançamento abre preenchido. Se o app já estava instalado, o Chrome confere a novidade uma vez por dia e só atualiza o menu com o app fechado, o celular carregando e no Wi-Fi. Não precisa reinstalar. No iPhone esse recurso não existe: use **Galeria** ou **Importar extrato**.

## Onde ficam os dados

Os dados ficam **no navegador** de quem usa (localStorage). Nada é enviado para o GitHub. Se você ligar o backup automático, uma cópia vai para o seu próprio Google Drive.

O app pede ao navegador para não apagar esses dados quando faltar espaço e avisa se uma gravação falhar.

Por isso, faça **backup** de vez em quando: **Mais → Ajustes → Backup dos seus dados → Baixar backup**. Com o mesmo arquivo você restaura os dados em outro navegador ou aparelho.

## Bloqueio por senha ou digital

Em **Mais → Ajustes → Bloqueio do app**, crie uma senha de 4 a 8 números e, se quiser, ative a digital ou o rosto. O app mostra um código de recuperação uma única vez: guarde-o fora do celular. O bloqueio vale só no aparelho em que foi criado, não vai para o backup e **não criptografa os dados**.

## Limpar lançamentos

Em **Mais → Ajustes → Limpar lançamentos**, escolha o mês e toque em **Limpar este mês**, ou em **Limpar todos os meses**. Também há um botão no fim da lista de **Lançamentos**. O app mostra o que vai mudar e só apaga depois da digital ou da senha do bloqueio; sem senha criada, ele pede para criar uma antes. Contas, cartões, contas fixas, orçamento, metas, investimentos e veículos continuam cadastrados. Logo depois, dá para tocar em **Desfazer** por 12 segundos.

## Nota oficial pelo QR Code

A leitura por foto pode errar em papel dobrado ou apagado. Quando o app lê o QR Code da nota, pela câmera ou na foto, ele oferece **Abrir nota**: é a página da Secretaria da Fazenda. Nela, toque e segure em uma palavra, escolha **Selecionar tudo** e **Copiar**, volte ao app e toque em **Colar**. Loja, valor, desconto, data, pagamento e itens são preenchidos com os dados da nota.

- O app só abre endereços que terminam em `.gov.br` e recusa o texto de outra nota.
- O texto é lido no próprio aparelho. CPF e nome de quem comprou não são guardados.
- O app lembra o nome que você deu à loja, pelo CNPJ da nota, e usa nas próximas. O nome fica no backup e continua depois de limpar os lançamentos.
- Também dá para colar direto em **Mais opções → Itens da compra → Colar nota oficial**.
- O leitor segue o modelo nacional de consulta da NFC-e. Alguns estados usam páginas diferentes, e aí o app avisa para conferir ou diz que não reconheceu.

## Publicar no GitHub Pages

Em **Settings → Pages**, escolha **Deploy from a branch**, branch **main** e pasta **/ (root)**.

---

Os cálculos de impostos são estimativas, e as orientações de investimento são conteúdo educativo, não recomendação.
