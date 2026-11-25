package br.com.algbra.service;

import br.com.algbra.dto.ConteudoAdminDTO;
import br.com.algbra.entity.ConteudoEntity;
import br.com.algbra.entity.MateriaEntity;
import br.com.algbra.repository.ConteudoRepository;
import br.com.algbra.repository.MateriaRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class ConteudoService {

    @Autowired
    private ConteudoRepository conteudoRepository;

    @Autowired
    private MateriaRepository materiaRepository;

    public List<ConteudoAdminDTO> listarTodosParaAdmin() {
        List<ConteudoEntity> conteudos = conteudoRepository.findAll();
        return conteudos.stream().map(c -> {
            long total = (c.getFormulas() != null) ? c.getFormulas().size() : 0;
            Integer matId = (c.getMateria() != null) ? c.getMateria().getId() : null;
            String matNome = (c.getMateria() != null) ? c.getMateria().getNome() : "Sem Matéria";
            return new ConteudoAdminDTO(c.getId(), c.getNome(), matId, matNome, total);
        }).collect(Collectors.toList());
    }

    public ConteudoEntity criar(String nome, Integer materiaId) {
        if (nome == null || nome.trim().isEmpty()) {
            throw new IllegalArgumentException("O nome do conteúdo é obrigatório.");
        }

        // Validação de duplicidade de nome
        boolean existe = conteudoRepository.findAll().stream()
                .anyMatch(c -> c.getNome().equalsIgnoreCase(nome.trim()));
        if (existe) {
            throw new IllegalArgumentException("Já existe um conteúdo cadastrado com este nome.");
        }

        MateriaEntity materia = null;
        if (materiaId != null) {
            materia = materiaRepository.findById(materiaId)
                    .orElseThrow(() -> new IllegalArgumentException("Matéria selecionada não encontrada."));
        }

        ConteudoEntity novo = new ConteudoEntity();
        novo.setNome(nome.trim());
        novo.setMateria(materia);
        return conteudoRepository.save(novo);
    }

    public ConteudoEntity atualizar(Integer id, String novoNome, Integer materiaId) {
        if (novoNome == null || novoNome.trim().isEmpty()) {
            throw new IllegalArgumentException("O nome do conteúdo não pode ser vazio.");
        }

        ConteudoEntity conteudo = conteudoRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Conteúdo não encontrado."));

        // Validação de duplicidade (se mudou o nome e já existe outro com ele)
        boolean existe = conteudoRepository.findAll().stream()
                .anyMatch(c -> !c.getId().equals(id) && c.getNome().equalsIgnoreCase(novoNome.trim()));
        if (existe) {
            throw new IllegalArgumentException("Já existe outro conteúdo com este nome.");
        }

        MateriaEntity materia = null;
        if (materiaId != null) {
            materia = materiaRepository.findById(materiaId)
                    .orElseThrow(() -> new IllegalArgumentException("Matéria selecionada não encontrada."));
        }

        conteudo.setNome(novoNome.trim());
        conteudo.setMateria(materia);
        return conteudoRepository.save(conteudo);
    }

    public void deletar(Integer id) {
        ConteudoEntity conteudo = conteudoRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Conteúdo não encontrado."));

        long totalVinculados = (conteudo.getFormulas() != null) ? conteudo.getFormulas().size() : 0;
        if (totalVinculados > 0) {
            throw new IllegalArgumentException("Não é possível excluir este conteúdo pois ele possui fórmulas vinculadas.");
        }

        conteudoRepository.delete(conteudo);
    }
}