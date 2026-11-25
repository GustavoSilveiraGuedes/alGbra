package br.com.algbra.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ConteudoAdminDTO {
    private Integer id;
    private String nome;
    private Integer materiaId; // ID da matéria pai
    private String materiaNome; // Nome da matéria pai
    private long totalFormulas;
}