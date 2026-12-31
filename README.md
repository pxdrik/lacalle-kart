# Lacalle Kart

Versão web para celular do Simulador de Kart dos Mallucos (só a pista Raposo). Jogue com o celular deitado:
arraste à esquerda para virar; freio e acelerador à direita; CORRER larga com os 9.

A raiz deste repositório é o jogo já exportado (Godot 4.7.2), pronto para hospedagem estática com HTTPS.

## Refazer a partir do Kart-Mallucos-Simulador

As mudanças feitas sobre o jogo estão em `fontes/`. Numa cópia do projeto original:

1. `git apply celular.patch`
2. `python extrair_texturas.py <pasta do projeto>` (precisa do Pillow) e reimporte o projeto.
3. Exporte o preset "Web".

Créditos dos modelos 3D: "Gokart" por AwEsZ e "race driver" por BELAZ (Sketchfab, CC BY 4.0).
