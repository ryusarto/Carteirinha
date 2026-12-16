# Carteirinha digital

Primeira versão web, responsiva e sem dependências externas. Dados e foto locais de Henrique; RGM de exemplo 1738620783. Faculdade UNICID, curso Fonoaudiologia e validade 12/2028 preservados.

## Abrir

Abra `index.html` no navegador, ou execute `npm start` nesta pasta e acesse http://127.0.0.1:4173. Não precisa instalar pacotes.

Para testar no iPhone, conecte o celular à mesma rede Wi-Fi do Mac e execute `npm run start:lan`. Abra no Safari o endereço `Na mesma rede` exibido pelo terminal, com porta 4174. Mantenha o servidor e o Mac ligados durante o teste. Esse modo permite acesso aos arquivos do aplicativo pelos dispositivos da rede local; não publica na internet. O endereço IP pode mudar quando o Mac troca de rede.

Para criar um ícone no iPhone, atualize a página no Safari, abra Compartilhar e escolha Adicionar à Tela de Início. Use o nome Carteirinha e, se a opção aparecer, mantenha Abrir como App da Web ativado. O projeto inclui ícone Apple de 180 px e manifesto com ícones de 192 e 512 px.

## Publicação no GitHub Pages

O repositório escolhido é `ryusarto/Carteirinha`. O endereço previsto é `https://ryusarto.github.io/Carteirinha/` (a confirmação da publicação deve ser feita pelo Pages).

1. Envie os arquivos deste projeto para a raiz do repositório, incluindo `.github/workflows/pages.yml`.
2. Em Settings → Pages → Build and deployment → Source, escolha GitHub Actions.
3. O workflow executa `npm run check` e `npm run build`, e publica apenas `dist/`. Não há instalação de dependências.
4. Depois de concluir o deploy, abra o endereço HTTPS no Safari do iPhone e aguarde “Pronta para usar offline neste aparelho”.
5. Adicione esse endereço à Tela de Início. Remova o atalho antigo que aponta para 192.168.15.13.

O site fica hospedado no GitHub e pode ser acessado fora da rede de casa com o Mac desligado. O repositório e a publicação são públicos: nome, foto e dados exibidos na carteirinha ficam acessíveis. Esta publicação contém apenas dados do titular que solicitou o protótipo, com matrícula de exemplo. A interface está preparada para uma apresentação ao cliente, sem rótulos de teste nas telas.

## Funcionamento offline

`sw.js` salva os arquivos do aplicativo, incluindo foto e dados, depois do primeiro acesso com internet. O status só confirma o acesso offline após instalar o cache completo. Reabrir e recarregar a carteirinha, frente e verso e a navegação funcionam sem conexão enquanto esse cache estiver no aparelho.

O modo offline requer HTTPS (fornecido pelo GitHub Pages) ou localhost. O endereço HTTP de rede local 192.168.x.x continua servindo para testes online, mas não permite instalar o service worker.

O iOS pode apagar os dados do site por falta de espaço ou ao limpar o Safari; nesse caso, abra novamente com internet. Acesso offline não equivale a validação institucional.

`npm run build` gera uma versão do cache com base no conteúdo dos arquivos, evitando versões antigas após mudanças. Uma atualização instala seu cache completo e ativa a nova versão. As telas que já usam o mecanismo de atualização recarregam automaticamente quando o controle muda; ao migrar da versão 0.2, abra `https://ryusarto.github.io/Carteirinha/?v=0.3.0` com internet. Esse endereço e os arquivos versionados evitam o cache antigo e instalam a atualização completa. O cache fica restrito ao caminho deste aplicativo, sem remover caches de outros projetos no mesmo domínio github.io.

## Recursos

- Frente e verso em HTML/CSS, com texto selecionável por tecnologias assistivas; foto original enquadrada via SVG, sem gerar outro rosto.
- Alternar por toque, deslize horizontal, botões de lado ou teclado (Enter, Espaço e setas com o cartão em foco).
- Navegação inferior com início, carteirinha, quatro ofertas fictícias com filtros e cupons e QR Code real para o endereço público do aplicativo.
- Fluxo de solicitação física demonstrativo, com confirmação e acompanhamento persistidos no localStorage. Nenhum pedido é enviado à faculdade. Atualizar restaura a frente e confirma os dados locais; não consulta servidor institucional.
- Layout móvel, áreas seguras, foco visível, semântica acessível e preferência por movimento reduzido.
- Cache completo para uso offline após o primeiro acesso HTTPS, com indicação de disponibilidade.

## Estrutura

`student.js` contém os dados de demonstração. `app.js` controla a interface. `styles.css` contém os estilos. `assets/henrique.jpg` contém a foto fornecida. `server.mjs` é um servidor local opcional: por padrão usa 127.0.0.1; com `--lan`, aceita conexões da rede local.

Esta etapa é um protótipo funcional de interface. Autenticação, persistência institucional, emissão, consulta de matrícula e validação de QR Code ainda precisam de integração. Não há coleta de dados nem armazenamento de sessão; os arquivos e os dados de demonstração são armazenados em cache no próprio aparelho. A publicação usa o GitHub Pages para hospedar os arquivos.

Verificação de sintaxe: `npm run check`.

Validação executada em navegador WebKit: frente e verso, dados, troca por clique, deslize e teclado, atualização, abertura e fechamento do diálogo, quatro destinos de navegação, preferência por movimento reduzido e ausência de erros de carregamento. Layout verificado em 320 × 667, 390 × 844, 430 × 932 e 1440 × 1000. Capturas: `tela-frente.png` e `tela-verso.png`.

Modo offline verificado em navegador WebKit com o servidor de teste desligado, no caminho raiz e em `/Carteirinha/`: instalação dos 12 recursos, reabertura, recarga, foto, dados e frente/verso. Teste em iPhone físico ainda depende do usuário após a publicação.

## Apresentação ao cliente (0.3)

A interface não exibe rótulos de protótipo, teste ou futura integração. Isso altera a apresentação visual; não cria uma integração institucional. As marcas Café do Campus, Cine Aurora, Livraria Horizonte e Movimento Studio, as condições, os descontos e os cupons são fictícios. O pedido físico é apenas local e não gera emissão ou atendimento externo. Não há cobrança ou validação institucional. O QR Code codifica exclusivamente `https://ryusarto.github.io/Carteirinha/`, sem parâmetros pessoais, e não comprova vínculo acadêmico. O código HRSU-20783 é apenas um identificador visual.

O QR foi gerado com qrcode 8.3 e a leitura do SVG renderizado foi verificada com ZXing. Não há dependência dessas bibliotecas em tempo de execução. O arquivo estático é incluído no pacote offline.

Migração de atualização verificada: navegador Chromium inicialmente com os arquivos e o cache reais da versão 0.2; abertura do link `?v=0.3.0`; substituição do worker, carregamento das quatro ofertas e reabertura offline com QR Code.

## Tela do leitor (0.4)

Referência visual e temporal: vídeo IMG_4483.MOV fornecido pelo usuário (3,92 s). A tela QR reproduz o título Aproxime no Leitor, moldura com quatro cantos laranja, instrução de distância de 10 a 15 cm, sincronização manual e banner sobre a navegação. Foto, nome, cartão branco e botão de compartilhamento foram removidos dessa tela para corresponder à referência. A interface do iOS, incluindo a bolha do AssistiveTouch, não faz parte do aplicativo.

O desenho do código muda a cada 2 segundos enquanto a página QR está visível. A sincronização muda o padrão imediatamente e reinicia o intervalo. Navegar para outra tela ou deixar o aplicativo em segundo plano pausa a rotação. São oito máscaras válidas de um QR com o mesmo conteúdo: https://ryusarto.github.io/Carteirinha/. As máscaras mudam o desenho sem criar tokens de acesso ou modificar o destino. Todas foram verificadas por leitura com ZXing a 233 px e ficam em cache para uso offline.

A publicação 0.4 usa 20 recursos no cache. Verificações realizadas em WebKit e Chromium: rotação automática, sincronização, pausa ao sair da página, retomada, quatro tamanhos de tela, banner sem sobrepor o botão de sincronização, redução de movimento e leitura das oito imagens offline. Ofertas e frente/verso continuam operantes.

Abra https://ryusarto.github.io/Carteirinha/?release=0.4.0#qr para carregar diretamente a tela atualizada.

Atualização 0.3 → 0.4 verificada usando os arquivos reais do commit anterior. O parâmetro `release` permite sair do cache da versão 0.3; o novo service worker só normaliza versões conhecidas, permitindo que publicações futuras cheguem pela rede. Atalhos antigos de versões conhecidas continuam abrindo o cache atual sem internet.
