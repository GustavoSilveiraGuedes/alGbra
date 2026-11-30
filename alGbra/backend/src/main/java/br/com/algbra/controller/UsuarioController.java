package br.com.algbra.controller;

import br.com.algbra.dto.CadastroDTO;
import br.com.algbra.dto.GoogleLoginDTO;
import br.com.algbra.dto.LoginDTO;
import br.com.algbra.dto.TrocarSenhaDTO;
import br.com.algbra.dto.UsuarioRespostaDTO;
import br.com.algbra.service.UsuarioService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/usuarios")
@CrossOrigin(origins = "*")
public class UsuarioController {

    @Autowired
    private UsuarioService usuarioService;

    @PostMapping("/cadastrar")
    public ResponseEntity<UsuarioRespostaDTO> cadastrar(@RequestBody CadastroDTO dto) {
        UsuarioRespostaDTO usuarioSalvo = usuarioService.cadastrar(dto);
        return ResponseEntity.status(HttpStatus.CREATED).body(usuarioSalvo);
    }

    @PostMapping("/login")
    public ResponseEntity<UsuarioRespostaDTO> login(@RequestBody LoginDTO dto) {
        UsuarioRespostaDTO usuarioLogado = usuarioService.login(dto);
        return ResponseEntity.ok(usuarioLogado);
    }

    @PostMapping("/google")
    public ResponseEntity<UsuarioRespostaDTO> loginGoogle(@RequestBody GoogleLoginDTO dto) {
        UsuarioRespostaDTO usuarioLogado = usuarioService.autenticarGoogle(dto);
        return ResponseEntity.ok(usuarioLogado);
    }

    // Rota direta para alterar a senha sem código por e-mail
    @PostMapping("/alterarSenha")
    public ResponseEntity<?> alterarSenha(@RequestBody TrocarSenhaDTO dto) {
        try {
            usuarioService.alterarSenha(dto.getEmail(), dto.getNovaSenha());
            return ResponseEntity.ok(Map.of("success", true, "message", "Senha alterada com sucesso!"));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("success", false, "message", e.getMessage()));
        }
    }

    @PatchMapping("/{id}/nome")
    public ResponseEntity<?> atualizarNome(@PathVariable Integer id, @RequestBody Map<String, String> payload) {
        try {
            String novoNome = payload.get("nome");
            UsuarioRespostaDTO atualizado = usuarioService.atualizarNome(id, novoNome);
            return ResponseEntity.ok(Map.of("success", true, "usuario", atualizado));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("success", false, "message", e.getMessage()));
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> excluirConta(@PathVariable Integer id) {
        try {
            usuarioService.excluirConta(id);
            return ResponseEntity.ok(Map.of("success", true, "message", "Conta excluída com sucesso."));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("success", false, "message", e.getMessage()));
        }
    }

    @PostMapping("/{id}/foto")
    public ResponseEntity<UsuarioRespostaDTO> atualizarFoto(
            @PathVariable Integer id,
            @RequestParam("imagem") MultipartFile imagem) {
        try {
            UsuarioRespostaDTO usuarioAtualizado = usuarioService.atualizarFotoPerfil(id, imagem);
            return ResponseEntity.ok(usuarioAtualizado);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(null);
        }
    }

    @GetMapping
    public ResponseEntity<List<UsuarioRespostaDTO>> listarTodos() {
        List<UsuarioRespostaDTO> usuarios = usuarioService.listarTodos();
        return ResponseEntity.ok(usuarios);
    }

    @PatchMapping("/{id}/admin")
    public ResponseEntity<?> alternarAdmin(@PathVariable Integer id, @RequestBody Map<String, Boolean> payload) {
        try {
            Boolean isAdmin = payload.get("isAdmin");
            if (isAdmin == null) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("success", false, "message", "O campo 'isAdmin' é obrigatório."));
            }
            UsuarioRespostaDTO atualizado = usuarioService.alternarAdmin(id, isAdmin);
            return ResponseEntity.ok(Map.of("success", true, "usuario", atualizado));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("success", false, "message", e.getMessage()));
        }
    }
}