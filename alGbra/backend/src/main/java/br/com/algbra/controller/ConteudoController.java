package br.com.algbra.controller;

import br.com.algbra.dto.ConteudoAdminDTO;
import br.com.algbra.entity.ConteudoEntity;
import br.com.algbra.service.ConteudoService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/conteudos")
@CrossOrigin(origins = "*")
public class ConteudoController {

    @Autowired
    private ConteudoService conteudoService;

    @GetMapping("/admin/listar")
    public ResponseEntity<List<ConteudoAdminDTO>> listarAdmin() {
        return ResponseEntity.ok(conteudoService.listarTodosParaAdmin());
    }

    @PostMapping("/admin/criar")
    public ResponseEntity<?> criar(@RequestBody Map<String, Object> body) {
        try {
            String nome = (String) body.get("nome");
            Integer materiaId = body.get("materiaId") != null ? Integer.valueOf(body.get("materiaId").toString()) : null;

            ConteudoEntity criado = conteudoService.criar(nome, materiaId);
            return ResponseEntity.status(HttpStatus.CREATED).body(criado);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("success", false, "message", e.getMessage()));
        }
    }

    @PutMapping("/admin/atualizar/{id}")
    public ResponseEntity<?> atualizar(@PathVariable Integer id, @RequestBody Map<String, Object> body) {
        try {
            String nome = (String) body.get("nome");
            Integer materiaId = body.get("materiaId") != null ? Integer.valueOf(body.get("materiaId").toString()) : null;

            ConteudoEntity atualizado = conteudoService.atualizar(id, nome, materiaId);
            return ResponseEntity.ok(atualizado);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("success", false, "message", e.getMessage()));
        }
    }

    @DeleteMapping("/admin/deletar/{id}")
    public ResponseEntity<?> deletar(@PathVariable Integer id) {
        try {
            conteudoService.deletar(id);
            return ResponseEntity.ok(Map.of("success", true, "message", "Conteúdo excluído com sucesso."));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("success", false, "message", e.getMessage()));
        }
    }
}