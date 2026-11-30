package br.com.algbra.service;

import br.com.algbra.dto.CadastroDTO;
import br.com.algbra.dto.GoogleLoginDTO;
import br.com.algbra.dto.LoginDTO;
import br.com.algbra.dto.UsuarioRespostaDTO;
import br.com.algbra.entity.UsuarioEntity;
import br.com.algbra.repository.ParticipacaoRepository;
import br.com.algbra.repository.UsuarioRepository;
import com.google.api.client.googleapis.auth.oauth2.GoogleIdToken;
import com.google.api.client.googleapis.auth.oauth2.GoogleIdTokenVerifier;
import com.google.api.client.http.javanet.NetHttpTransport;
import com.google.api.client.json.gson.GsonFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.io.IOException;
import java.util.Collections;
import java.util.List;
import java.util.Optional;

@Service
public class UsuarioService {

    @Autowired
    private UsuarioRepository usuarioRepository;

    @Autowired
    private ParticipacaoRepository participacaoRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Value("${google.client-id}")
    private String CLIENT_ID;

    public UsuarioRespostaDTO cadastrar(CadastroDTO dto) {
        if (dto.getNome() == null || dto.getNome().trim().isEmpty()) {
            throw new IllegalArgumentException("O campo nome é obrigatório.");
        }
        if (dto.getNome().trim().length() < 2 || dto.getNome().trim().length() > 100) {
            throw new IllegalArgumentException("O nome deve ter entre 2 e 100 caracteres.");
        }
        if (dto.getEmail() == null || dto.getEmail().trim().isEmpty() || !dto.getEmail().contains("@")) {
            throw new IllegalArgumentException("Por favor, informe um e-mail válido.");
        }
        if (dto.getSenha() == null || dto.getSenha().trim().length() < 6) {
            throw new IllegalArgumentException("A senha deve ter no mínimo 6 caracteres.");
        }

        if (usuarioRepository.existsByEmail(dto.getEmail())) {
            throw new IllegalArgumentException("Email já cadastrado no sistema.");
        }

        UsuarioEntity novoUsuario = new UsuarioEntity();
        novoUsuario.setNome(dto.getNome().trim());
        novoUsuario.setEmail(dto.getEmail().trim());
        novoUsuario.setSenha(passwordEncoder.encode(dto.getSenha()));
        novoUsuario.setFotoUrl(null); // Inicia sem foto
        novoUsuario.setIsAdmin(false);

        UsuarioEntity usuarioSalvo = usuarioRepository.save(novoUsuario);

        return new UsuarioRespostaDTO(
                usuarioSalvo.getId(),
                usuarioSalvo.getNome(),
                usuarioSalvo.getEmail(),
                usuarioSalvo.getFotoUrl(),
                usuarioSalvo.getIsAdmin()
        );
    }

    public UsuarioRespostaDTO login(LoginDTO dto) {
        if (dto.getEmail() == null || dto.getEmail().trim().isEmpty()) {
            throw new IllegalArgumentException("O campo e-mail é obrigatório.");
        }
        if (dto.getSenha() == null || dto.getSenha().trim().isEmpty()) {
            throw new IllegalArgumentException("O campo senha é obrigatório.");
        }

        Optional<UsuarioEntity> usuarioOpt = usuarioRepository.findByEmail(dto.getEmail());

        if (usuarioOpt.isEmpty()) {
            throw new IllegalArgumentException("Email ou senha incorretos.");
        }

        UsuarioEntity usuario = usuarioOpt.get();

        if (usuario.getSenha() == null || !passwordEncoder.matches(dto.getSenha(), usuario.getSenha())) {
            throw new IllegalArgumentException("Email ou senha incorretos.");
        }

        return new UsuarioRespostaDTO(
                usuario.getId(),
                usuario.getNome(),
                usuario.getEmail(),
                usuario.getFotoUrl(),
                usuario.getIsAdmin()
        );
    }

    public UsuarioRespostaDTO autenticarGoogle(GoogleLoginDTO dto) {
        try {
            GoogleIdTokenVerifier verifier = new GoogleIdTokenVerifier.Builder(
                    new NetHttpTransport(), new GsonFactory())
                    .setAudience(Collections.singletonList(CLIENT_ID))
                    .build();

            GoogleIdToken idToken = verifier.verify(dto.getToken());

            if (idToken == null) {
                throw new IllegalArgumentException("Token do Google inválido.");
            }

            GoogleIdToken.Payload payload = idToken.getPayload();
            String email = payload.getEmail();
            String nome = (String) payload.get("name");

            Optional<UsuarioEntity> usuarioOpt = usuarioRepository.findByEmail(email);

            UsuarioEntity usuario;
            if (usuarioOpt.isPresent()) {
                usuario = usuarioOpt.get();
                // Google apenas autentica, não mexe mais na foto de perfil
            } else {
                usuario = new UsuarioEntity();
                usuario.setNome(nome);
                usuario.setEmail(email);
                usuario.setSenha(null);
                usuario.setFotoUrl(null); // Cadastra sem foto (será adicionada via upload manual)
                usuario.setIsAdmin(false);
                usuario = usuarioRepository.save(usuario);
            }

            return new UsuarioRespostaDTO(
                    usuario.getId(),
                    usuario.getNome(),
                    usuario.getEmail(),
                    usuario.getFotoUrl(),
                    usuario.getIsAdmin()
            );

        } catch (Exception e) {
            throw new IllegalArgumentException("Falha ao autenticar com o Google: " + e.getMessage());
        }
    }

    public void alterarSenha(String email, String novaSenha) {
        if (novaSenha == null || novaSenha.trim().length() < 6) {
            throw new IllegalArgumentException("A nova senha deve ter no mínimo 6 caracteres.");
        }

        UsuarioEntity usuario = usuarioRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalArgumentException("Usuário não encontrado."));

        usuario.setSenha(passwordEncoder.encode(novaSenha));
        usuarioRepository.save(usuario);
    }

    public UsuarioRespostaDTO atualizarNome(Integer id, String novoNome) {
        if (novoNome == null || novoNome.trim().isEmpty()) {
            throw new IllegalArgumentException("O campo nome é obrigatório.");
        }
        String nomeLimpo = novoNome.trim();
        if (nomeLimpo.length() < 2 || nomeLimpo.length() > 100) {
            throw new IllegalArgumentException("O nome deve ter entre 2 e 100 caracteres.");
        }

        UsuarioEntity usuario = usuarioRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Usuário não encontrado com o ID: " + id));

        usuario.setNome(nomeLimpo);
        UsuarioEntity usuarioSalvo = usuarioRepository.save(usuario);

        return new UsuarioRespostaDTO(
                usuarioSalvo.getId(),
                usuarioSalvo.getNome(),
                usuarioSalvo.getEmail(),
                usuarioSalvo.getFotoUrl(),
                usuarioSalvo.getIsAdmin()
        );
    }

    @Transactional
    public void excluirConta(Integer id) {
        UsuarioEntity usuario = usuarioRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Usuário não encontrado."));

        participacaoRepository.deleteByUsuarioId(id);

        // Opcional: apagar a foto física da pasta usuariosImg ao excluir a conta
        File raizProjeto = new File(System.getProperty("user.dir"));
        File pastaDestino = new File(raizProjeto, "frontend/public/usuariosImg");
        File[] arquivosAntigos = pastaDestino.listFiles((dir, name) -> name.startsWith(id + "."));
        if (arquivosAntigos != null) {
            for (File antigo : arquivosAntigos) {
                antigo.delete();
            }
        }

        usuarioRepository.delete(usuario);
    }

    public UsuarioRespostaDTO atualizarFotoPerfil(Integer usuarioId, MultipartFile imagem) throws IOException {
        if (imagem == null || imagem.isEmpty()) {
            throw new IllegalArgumentException("A imagem de perfil é obrigatória.");
        }

        UsuarioEntity usuario = usuarioRepository.findById(usuarioId)
                .orElseThrow(() -> new IllegalArgumentException("Usuário não encontrado com o ID: " + usuarioId));

        File raizProjeto = new File(System.getProperty("user.dir"));
        File pastaDestino = new File(raizProjeto, "frontend/public/usuariosImg");

        if (!pastaDestino.exists()) {
            pastaDestino.mkdirs();
        }

        String nomeOriginal = imagem.getOriginalFilename();
        String extensao = ".jpg";
        if (nomeOriginal != null && nomeOriginal.contains(".")) {
            extensao = nomeOriginal.substring(nomeOriginal.lastIndexOf("."));
        }

        // Remove fotos antigas do mesmo usuário na pasta para não acumular lixo
        File[] arquivosAntigos = pastaDestino.listFiles((dir, name) -> name.startsWith(usuarioId + "."));
        if (arquivosAntigos != null) {
            for (File antigo : arquivosAntigos) {
                antigo.delete();
            }
        }

        // Salva o novo arquivo nomeado com o ID do usuário
        String nomeArquivo = usuarioId + extensao;
        File arquivoDestino = new File(pastaDestino, nomeArquivo);
        imagem.transferTo(arquivoDestino.getAbsoluteFile());

        String imagemUrl = "/usuariosImg/" + nomeArquivo;

        usuario.setFotoUrl(imagemUrl);
        UsuarioEntity usuarioSalvo = usuarioRepository.save(usuario);

        return new UsuarioRespostaDTO(
                usuarioSalvo.getId(),
                usuarioSalvo.getNome(),
                usuarioSalvo.getEmail(),
                usuarioSalvo.getFotoUrl(),
                usuarioSalvo.getIsAdmin()
        );
    }

    public List<UsuarioRespostaDTO> listarTodos() {
        return usuarioRepository.findAll()
                .stream()
                .map(u -> new UsuarioRespostaDTO(
                        u.getId(),
                        u.getNome(),
                        u.getEmail(),
                        u.getFotoUrl(),
                        u.getIsAdmin()
                ))
                .toList();
    }

    public UsuarioRespostaDTO alternarAdmin(Integer id, Boolean isAdmin) {
        UsuarioEntity usuario = usuarioRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Usuário não encontrado com o ID: " + id));

        usuario.setIsAdmin(isAdmin);
        UsuarioEntity usuarioSalvo = usuarioRepository.save(usuario);

        return new UsuarioRespostaDTO(
                usuarioSalvo.getId(),
                usuarioSalvo.getNome(),
                usuarioSalvo.getEmail(),
                usuarioSalvo.getFotoUrl(),
                usuarioSalvo.getIsAdmin()
        );
    }
}