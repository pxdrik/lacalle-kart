# Lacalle Kart

Versão web (celular e PC) do Simulador de Kart dos Mallucos: menu com as seis pistas (Raposo, Interlagos, Santa Cruz,
Granja Viana, Speedland e R11). No celular, deitado: toque na pista; arraste à esquerda para virar; freio e
acelerador à direita; CORRER larga com os 9; PAUSA e depois MENU para trocar de pista. No PC: WASD ou setas, Enter
corre, Esc pausa e Backspace volta ao menu.

Se o jogo não abrir, a própria página mostra um aviso com o erro: tire um print dele.

No navegador o visual é de joguinho: cores chapadas em vez de luz e textura de vídeo, pisos e céu lisos, árvores e
pneus simples, com o kart "Gokart" e o piloto "race driver" no lugar dos modelos feitos a partir do vídeo
(`comum/desenho.gd`). A física roda a 120 Hz em vez de 240, e não há modo noite. O jogo instalado não muda.

`?pista=interlagos` (ou `raposo`, `santacruz`, `granja`, `speedland`, `r11`) no fim do link abre direto na pista.

A raiz deste repositório é o jogo já exportado (Godot 4.7.2), pronto para qualquer hospedagem estática com HTTPS:
não usa threads, então não precisa de cabeçalhos especiais no servidor. Em aparelho lento o som pode picotar.

Está lento? Abra o link com `?teste` no fim, espere cerca de um minuto e meio e tire um print da tabela: ela mostra
quantos quadros por segundo o seu aparelho faz com cada parte do cenário ligada ou desligada.

## Refazer a partir do Kart-Mallucos-Simulador

As mudanças feitas sobre o jogo estão em `fontes/`. Numa cópia do projeto original:

1. `git apply celular.patch` e reimporte o projeto.
2. Exporte o preset "Web" como `index.html` e o preset "PC" como pacote `desktop.pck`, na mesma pasta, vazia.
3. `python pos_export.py <essa pasta>`: dá nomes novos aos arquivos da versão, faz a página escolher o pacote certo
   e atualizar o que o navegador guardou. Ao publicar, apague os arquivos `jogo-*` da versão anterior.

Créditos dos modelos 3D: "Gokart" por AwEsZ e "race driver" por BELAZ (Sketchfab, CC BY 4.0).
