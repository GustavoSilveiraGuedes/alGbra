package br.com.algbra.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class MateriaAdminDTO {
    private Integer id;
    private String nome;
    private long totalConteudos; // Usado para validar a exclusão
}