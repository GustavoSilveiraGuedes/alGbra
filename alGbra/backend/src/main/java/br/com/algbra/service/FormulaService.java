package br.com.algbra.service;

import br.com.algbra.dto.FormulaDTO;
import br.com.algbra.dto.FormulaInputDTO;
import br.com.algbra.entity.ConteudoEntity;
import br.com.algbra.entity.FormulaEntity;
import br.com.algbra.repository.ConteudoRepository;
import br.com.algbra.repository.FormulaRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.io.IOException;
import java.text.Normalizer;
import java.util.List;

@Service
@RequiredArgsConstructor
public class FormulaService {

    private final FormulaRepository formulaRepository;
    private final ConteudoRepository conteudoRepository;

    @Transactional(readOnly = true)
    public List<FormulaDTO> listarTodas() {
        return formulaRepository.findAll()
                .stream()
                .map(this::converterParaDto)
                .toList();
    }

    @Transactional(readOnly = true)
    public FormulaDTO buscarPorId(Integer id) {
        FormulaEntity entity = formulaRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Fórmula não encontrada com o ID: " + id));
        return converterParaDto(entity);
    }

    @Transactional
    public FormulaDTO cadastrarFormula(FormulaInputDTO input, MultipartFile imagem) throws IOException {
        if (input.getNomePT() == null || input.getNomePT().trim().isEmpty()) {
            throw new IllegalArgumentException("O nome da fórmula é obrigatório.");
        }

        // Validação de duplicidade de nome
        boolean existe = formulaRepository.findAll().stream()
                .anyMatch(f -> f.getNomePT().equalsIgnoreCase(input.getNomePT().trim()));
        if (existe) {
            throw new IllegalArgumentException("Já existe uma fórmula cadastrada com este nome.");
        }

        if (imagem == null || imagem.isEmpty()) {
            throw new IllegalArgumentException("A imagem da fórmula é obrigatória.");
        }

        ConteudoEntity conteudo = conteudoRepository.findById(input.getConteudoId())
                .orElseThrow(() -> new IllegalArgumentException("Conteúdo não encontrado com o ID: " + input.getConteudoId()));

        String imagemUrl = salvarImagem(input.getNomePT(), conteudo.getNome(), imagem);

        FormulaEntity entity = new FormulaEntity();
        preencherEntity(entity, input, conteudo, imagemUrl);

        FormulaEntity salva = formulaRepository.save(entity);
        return converterParaDto(salva);
    }

    @Transactional
    public FormulaDTO atualizarFormula(Integer id, FormulaInputDTO input, MultipartFile imagem) throws IOException {
        FormulaEntity entity = formulaRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Fórmula não encontrada."));

        if (input.getNomePT() == null || input.getNomePT().trim().isEmpty()) {
            throw new IllegalArgumentException("O nome da fórmula não pode ser vazio.");
        }

        // Validação de duplicidade ignorando o próprio ID
        boolean existe = formulaRepository.findAll().stream()
                .anyMatch(f -> !f.getId().equals(id) && f.getNomePT().equalsIgnoreCase(input.getNomePT().trim()));
        if (existe) {
            throw new IllegalArgumentException("Já existe outra fórmula com este nome.");
        }

        ConteudoEntity conteudo = conteudoRepository.findById(input.getConteudoId())
                .orElseThrow(() -> new IllegalArgumentException("Conteúdo não encontrado."));

        String imagemUrl = entity.getImagemUrl();
        if (imagem != null && !imagem.isEmpty()) {
            imagemUrl = salvarImagem(input.getNomePT(), conteudo.getNome(), imagem);
        }

        preencherEntity(entity, input, conteudo, imagemUrl);

        FormulaEntity salva = formulaRepository.save(entity);
        return converterParaDto(salva);
    }

    @Transactional
    public void deletarFormula(Integer id) {
        FormulaEntity entity = formulaRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Fórmula não encontrada."));

        long totalDesafios = (entity.getDesafioDiarios() != null) ? entity.getDesafioDiarios().size() : 0;
        if (totalDesafios > 0) {
            throw new IllegalArgumentException("Não é possível excluir esta fórmula pois ela possui desafios diários vinculados.");
        }

        formulaRepository.delete(entity);
    }

    private void preencherEntity(FormulaEntity entity, FormulaInputDTO input, ConteudoEntity conteudo, String imagemUrl) {
        entity.setNomePT(input.getNomePT().trim());
        entity.setAliasPT1(input.getAliasPT1() != null ? input.getAliasPT1().trim() : "");
        entity.setAliasPT2(input.getAliasPT2() != null ? input.getAliasPT2().trim() : "");
        entity.setConteudo(conteudo);
        entity.setImagemUrl(imagemUrl);
        entity.setNumeroVariaveis(input.getNumeroVariaveis());
        entity.setPeriodoEnsinado(input.getPeriodoEnsinado());
        entity.setSeculo(input.getSeculo());
        entity.setAutor(input.getAutor() != null ? input.getAutor().trim() : "");
        entity.setDescricao(input.getDescricao());
        entity.setVideoUrl(input.getVideoUrl());
    }

    private String salvarImagem(String nomeFormula, String nomeConteudo, MultipartFile imagem) throws IOException {
        String nomePasta = normalizarTexto(nomeConteudo);
        String nomeArquivo = normalizarTexto(nomeFormula) + ".jpg";

        File raizProjeto = new File(System.getProperty("user.dir"));
        File pastaDestino = new File(raizProjeto, "frontend/public/formulas/" + nomePasta);

        if (!pastaDestino.exists()) {
            pastaDestino.mkdirs();
        }

        File arquivoDestino = new File(pastaDestino, nomeArquivo);
        imagem.transferTo(arquivoDestino.getAbsoluteFile());

        return "/formulas/" + nomePasta + "/" + nomeArquivo;
    }

    private FormulaDTO converterParaDto(FormulaEntity entity) {
        FormulaDTO dto = new FormulaDTO();
        dto.setId(entity.getId());
        dto.setNomePT(entity.getNomePT());
        dto.setAliasPT1(entity.getAliasPT1());
        dto.setAliasPT2(entity.getAliasPT2());
        dto.setImagemUrl(entity.getImagemUrl());
        dto.setNumeroVariaveis(entity.getNumeroVariaveis());
        dto.setPeriodoEnsinado(entity.getPeriodoEnsinado());
        dto.setSeculo(entity.getSeculo());
        dto.setAutor(entity.getAutor());
        dto.setDescricao(entity.getDescricao());
        dto.setVideoUrl(entity.getVideoUrl());

        long totalDesafios = (entity.getDesafioDiarios() != null) ? entity.getDesafioDiarios().size() : 0;
        dto.setTotalDesafios(totalDesafios);

        if (entity.getConteudo() != null) {
            dto.setConteudoId(entity.getConteudo().getId());
            dto.setConteudo(entity.getConteudo().getNome());
            if (entity.getConteudo().getMateria() != null) {
                dto.setMateria(entity.getConteudo().getMateria().getNome());
            }
        }

        return dto;
    }

    private String normalizarTexto(String texto) {
        if (texto == null) return "";
        return Normalizer.normalize(texto, Normalizer.Form.NFD)
                .replaceAll("\\p{M}", "")
                .toLowerCase()
                .replaceAll("[^a-z0-9]", "_")
                .replaceAll("_+", "_");
    }
}