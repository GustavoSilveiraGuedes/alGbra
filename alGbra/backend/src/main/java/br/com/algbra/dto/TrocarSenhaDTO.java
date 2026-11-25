package br.com.algbra.dto;

import lombok.Data;

@Data
public class TrocarSenhaDTO {
    private String email;
    private String novaSenha;
}