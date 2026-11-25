package br.com.algbra.service;

import br.com.algbra.dto.MateriaAdminDTO;
import br.com.algbra.entity.MateriaEntity;
import br.com.algbra.repository.MateriaRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class MateriaService {

    @Autowired
    private MateriaRepository materiaRepository;

    public List<MateriaAdminDTO> listarTodasParaAdmin() {
        List<MateriaEntity> materias = materiaRepository.findAll();
        return materias.stream().map(m -> {
            // Conta quantos conteúdos/fórmulas estão associados a esta matéria
            long total = (m.getConteudos() != null) ? m.getConteudos().size() : 0;
            return new MateriaAdminDTO(m.getId(), m.getNome(), total);
        }).collect(Collectors.toList());
    }

    public MateriaEntity criar(String nome) {
        if (nome == null || nome.trim().isEmpty()) {
            throw new IllegalArgumentException("O nome da matéria é obrigatório.");
        }
        MateriaEntity novaMateria = new MateriaEntity();
        novaMateria.setNome(nome.trim());
        return materiaRepository.save(novaMateria);
    }

    public MateriaEntity atualizar(Integer id, String novoNome) {
        if (novoNome == null || novoNome.trim().isEmpty()) {
            throw new IllegalArgumentException("O nome da matéria não pode ser vazio.");
        }
        MateriaEntity materia = materiaRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Matéria não encontrada."));

        materia.setNome(novoNome.trim());
        return materiaRepository.save(materia);
    }

    public void deletar(Integer id) {
        MateriaEntity materia = materiaRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Matéria não encontrada."));

        // Regra: Só pode excluir se não houver nenhum conteúdo/fórmula cadastrado nelas
        long totalVinculados = (materia.getConteudos() != null) ? materia.getConteudos().size() : 0;
        if (totalVinculados > 0) {
            throw new IllegalArgumentException("Não é possível excluir esta matéria pois ela possui conteúdos vinculados.");
        }

        materiaRepository.delete(materia);
    }
}