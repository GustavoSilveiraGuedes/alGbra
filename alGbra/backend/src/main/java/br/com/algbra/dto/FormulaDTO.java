package br.com.algbra.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class FormulaDTO {
    private Integer id;
    private String nomePT;
    private String aliasPT1;
    private String aliasPT2;
    private Integer conteudoId;
    private String conteudo;
    private String materia;
    private String imagemUrl;
    private Integer numeroVariaveis;
    private String periodoEnsinado;
    private String seculo;
    private String autor;
    private String descricao;
    private String videoUrl;
    private long totalDesafios; // Para validação na exclusão
}