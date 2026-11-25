package br.com.algbra.controller;

import br.com.algbra.dto.FormulaDTO;
import br.com.algbra.dto.FormulaInputDTO;
import br.com.algbra.service.FormulaService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/formulas")
@CrossOrigin(origins = "*")
public class FormulaController {

    @Autowired
    private FormulaService formulaService;

    @GetMapping
    public ResponseEntity<List<FormulaDTO>> listarTodas() {
        return ResponseEntity.ok(formulaService.listarTodas());
    }

    @GetMapping("/admin/listar")
    public ResponseEntity<List<FormulaDTO>> listarAdmin() {
        return ResponseEntity.ok(formulaService.listarTodas());
    }

    @GetMapping("/{id}")
    public ResponseEntity<FormulaDTO> buscarPorId(@PathVariable Integer id) {
        return ResponseEntity.ok(formulaService.buscarPorId(id));
    }

    @PostMapping(value = "/admin/criar", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<?> cadastrarFormula(
            @ModelAttribute FormulaInputDTO input,
            @RequestParam(value = "imagem", required = false) MultipartFile imagem) {
        try {
            FormulaDTO criada = formulaService.cadastrarFormula(input, imagem);
            return ResponseEntity.status(HttpStatus.CREATED).body(criada);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("success", false, "message", e.getMessage()));
        }
    }

    @PutMapping(value = "/admin/atualizar/{id}", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<?> atualizarFormula(
            @PathVariable Integer id,
            @ModelAttribute FormulaInputDTO input,
            @RequestParam(value = "imagem", required = false) MultipartFile imagem) {
        try {
            FormulaDTO atualizada = formulaService.atualizarFormula(id, input, imagem);
            return ResponseEntity.ok(atualizada);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("success", false, "message", e.getMessage()));
        }
    }

    @DeleteMapping("/admin/deletar/{id}")
    public ResponseEntity<?> deletarFormula(@PathVariable Integer id) {
        try {
            formulaService.deletarFormula(id);
            return ResponseEntity.ok(Map.of("success", true, "message", "Fórmula excluída com sucesso."));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("success", false, "message", e.getMessage()));
        }
    }
}