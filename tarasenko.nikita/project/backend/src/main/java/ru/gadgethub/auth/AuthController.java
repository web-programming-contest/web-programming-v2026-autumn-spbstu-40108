package ru.gadgethub.auth;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpSession;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.SessionAttribute;
import org.springframework.web.server.ResponseStatusException;

@RestController
public class AuthController {

    public static final String SESSION_USER = "user";

    private final String validUsername;
    private final String validPassword;

    public AuthController(@Value("${app.auth.username}") String validUsername,
                          @Value("${app.auth.password}") String validPassword) {
        this.validUsername = validUsername;
        this.validPassword = validPassword;
    }

    @PostMapping("/login")
    public AuthResponse login(@Valid @RequestBody LoginRequest body, HttpServletRequest request) {
        boolean credentialsAreValid = validUsername.equals(body.username())
                && validPassword.equals(body.password());
        if (!credentialsAreValid) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED,
                    "Такого пользователя нет, возможно неправильный логин или пароль - проверьте данные");
        }
        HttpSession session = request.getSession(true);
        request.changeSessionId();
        session.setAttribute(SESSION_USER, body.username());
        return new AuthResponse(body.username());
    }

    @PostMapping("/logout")
    public ResponseEntity<Void> logout(HttpServletRequest request) {
        HttpSession session = request.getSession(false);
        if (session != null) {
            session.invalidate();
        }
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/me")
    public AuthResponse me(@SessionAttribute(SESSION_USER) String username) {
        return new AuthResponse(username);
    }
}
