"""Reconstrói as camadas editáveis e os pixels de seleção da cidade.

Da raiz do projeto:
uv run --with numpy --with pillow --with opencv-python-headless python prototipo/ferramentas/cidade/reconstruir_editaveis.py
"""
import bosques
import canteiros
import detalhes_pintura
import fachadas
import selecao
import vegetacao_ruas


if __name__ == '__main__':
    bosques.exportar()
    canteiros.main()
    detalhes_pintura.exportar()
    fachadas.main()
    vegetacao_ruas.gerar()
    selecao.gerar()
