package br.com.algbra.dto;

import lombok.Data;

@Data
public class FormulaInputDTO {
    private String nomePT;
    private String aliasPT1;
    private String aliasPT2;
    private Integer conteudoId;
    private Integer numeroVariaveis;
    private String periodoEnsinado;
    private String seculo;
    private String autor;
    private String descricao;
    private String videoUrl;
}