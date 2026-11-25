package br.com.algbra.service;

import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;
import java.util.Random;
import java.util.concurrent.ConcurrentHashMap;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;

@Service
@RequiredArgsConstructor
public class EmailService {

    // Estrutura volátil em memória RAM para guardar os códigos de 6 dígitos temporariamente
    private final Map<String, CodigoTemp> memoriaCodigos = new ConcurrentHashMap<>();

    @Value("${brevo.api.key}")
    private String brevoApiKey;

    @Value("${brevo.sender.email}")
    private String senderEmail;

    // Classe auxiliar interna para guardar o código e a expiração
    private static class CodigoTemp {
        String codigo;
        LocalDateTime expiracao;

        public CodigoTemp(String codigo, LocalDateTime expiracao) {
            this.codigo = codigo;
            this.expiracao = expiracao;
        }
    }

    public void enviarCodigoVerificacao(String email) {
        // 1. Gera código aleatório de 6 dígitos
        String codigo = String.format("%06d", new Random().nextInt(999999));
        LocalDateTime expiracao = LocalDateTime.now().plusMinutes(10);

        // 2. Salva na memória RAM (se já existir para o mesmo e-mail, ele substitui)
        memoriaCodigos.put(email, new CodigoTemp(codigo, expiracao));

        // 3. Dispara o e-mail real via API do Brevo
        dispararEmailBrevo(email, codigo);
    }

    public boolean verificarCodigo(String email, String codigoDigitado) {
        CodigoTemp registro = memoriaCodigos.get(email);

        if (registro == null) {
            return false; // Nenhum código encontrado para este e-mail
        }

        // Verifica se o código expirou
        if (LocalDateTime.now().isAfter(registro.expiracao)) {
            memoriaCodigos.remove(email); // Remove o expirado
            return false;
        }

        // Verifica se o código digitado está correto
        if (!registro.codigo.equals(codigoDigitado)) {
            return false;
        }

        // Sucesso! Remove da memória imediatamente para nunca ser reutilizado
        memoriaCodigos.remove(email);
        return true;
    }

    private void dispararEmailBrevo(String destinatario, String codigo) {
        String url = "https://api.brevo.com/v3/smtp/email";
        RestTemplate restTemplate = new RestTemplate();

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        headers.set("api-key", brevoApiKey);

        Map<String, Object> body = new HashMap<>();
        body.put("sender", Map.of("name", "alGbra", "email", senderEmail));
        body.put("to", new Map[]{Map.of("email", destinatario)});
        body.put("subject", "Código de Confirmação - alGbra");

        String htmlContent = String.format(
                "<div style=\"font-family: monospace; background-color: #0b0c10; color: #f8f9fa; padding: 25px; border-radius: 10px; max-width: 400px; margin: 0 auto;\">" +
                        "<h2 style=\"color: #6a5aca; margin-bottom: 10px;\">Confirmação de E-mail</h2>" +
                        "<p style=\"color: #a0a5b5; font-size: 0.95rem;\">O seu código de verificação de 6 dígitos é:</p>" +
                        "<div style=\"background-color: #12131a; border: 1px solid #3d3566; padding: 15px; text-align: center; border-radius: 8px; margin: 20px 0;\">" +
                        "<h1 style=\"color: #ff9600; letter-spacing: 6px; margin: 0; font-size: 2rem;\">%s</h1>" +
                        "</div>" +
                        "<p style=\"color: #a0a5b5; font-size: 0.85rem;\">Este código expira em 10 minutos.</p>" +
                        "</div>", codigo
        );

        body.put("htmlContent", htmlContent);

        HttpEntity<?> request = new HttpEntity<>(body, headers);
        restTemplate.postForEntity(url, request, String.class);
    }
}