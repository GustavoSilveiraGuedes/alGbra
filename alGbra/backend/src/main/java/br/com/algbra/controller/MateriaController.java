package br.com.algbra.controller;

import br.com.algbra.dto.MateriaAdminDTO;
import br.com.algbra.entity.MateriaEntity;
import br.com.algbra.service.MateriaService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/materias")
@CrossOrigin(origins = "*")
public class MateriaController {

    @Autowired
    private MateriaService materiaService;

    @GetMapping("/admin/listar")
    public ResponseEntity<List<MateriaAdminDTO>> listarAdmin() {
        return ResponseEntity.ok(materiaService.listarTodasParaAdmin());
    }

    @PostMapping("/admin/criar")
    public ResponseEntity<?> criar(@RequestBody Map<String, String> body) {
        try {
            MateriaEntity criada = materiaService.criar(body.get("nome"));
            return ResponseEntity.status(HttpStatus.CREATED).body(criada);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("success", false, "message", e.getMessage()));
        }
    }

    @PutMapping("/admin/atualizar/{id}")
    public ResponseEntity<?> atualizar(@PathVariable Integer id, @RequestBody Map<String, String> body) {
        try {
            MateriaEntity atualizada = materiaService.atualizar(id, body.get("nome"));
            return ResponseEntity.ok(atualizada);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("success", false, "message", e.getMessage()));
        }
    }

    @DeleteMapping("/admin/deletar/{id}")
    public ResponseEntity<?> deletar(@PathVariable Integer id) {
        try {
            materiaService.deletar(id);
            return ResponseEntity.ok(Map.of("success", true, "message", "Matéria excluída com sucesso."));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("success", false, "message", e.getMessage()));
        }
    }
}