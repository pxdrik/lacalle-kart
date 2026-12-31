# Lacalle Kart

Versão web (celular e PC) do Simulador de Kart dos Mallucos (só a pista Raposo). No celular, deitado: arraste à
esquerda para virar; freio e acelerador à direita; CORRER larga com os 9. No PC: WASD ou setas, Enter corre.
O visual é simplificado no navegador (`comum/web_leve.gd`); a física é a mesma do jogo instalado.

A raiz deste repositório é o jogo já exportado (Godot 4.7.2), pronto para hospedagem estática com HTTPS.

## Refazer a partir do Kart-Mallucos-Simulador

As mudanças feitas sobre o jogo estão em `fontes/`. Numa cópia do projeto original:

1. `git apply celular.patch`
2. `python extrair_texturas.py <pasta do projeto>` (precisa do Pillow) e reimporte o projeto.
3. Exporte o preset "Web" como `index.html` e o preset "PC" como pacote `desktop.pck`, na mesma pasta.
4. `python pos_export.py <essa pasta>`: faz a página escolher o pacote certo e atualizar o que o navegador guardou.

Créditos dos modelos 3D: "Gokart" por AwEsZ e "race driver" por BELAZ (Sketchfab, CC BY 4.0).
