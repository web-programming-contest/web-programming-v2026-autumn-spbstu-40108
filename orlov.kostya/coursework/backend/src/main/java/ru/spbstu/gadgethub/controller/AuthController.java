package ru.spbstu.gadgethub.controller;

import jakarta.servlet.http.HttpSession;
import jakarta.validation.Valid;
import ru.spbstu.gadgethub.model.LoginRequest;
import ru.spbstu.gadgethub.model.User;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
public class AuthController {
    @PostMapping("/login")
    public ResponseEntity<?> login(@Valid @RequestBody LoginRequest request, HttpSession session) {
        boolean valid = ("admin".equals(request.username()) && "password".equals(request.password()))
                || ("demo".equals(request.username()) && "demo".equals(request.password()));
        if (!valid) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(new ApiError("такого пользователя нет, возможно неправильный логин или пароль - проверьте данные"));
        }
        session.setAttribute("user", new User(request.username()));
        return ResponseEntity.ok(new User(request.username()));
    }

    @PostMapping("/logout")
    public ResponseEntity<Void> logout(HttpSession session) {
        session.invalidate();
        return ResponseEntity.ok().build();
    }

    @GetMapping("/me")
    public ResponseEntity<?> me(HttpSession session) {
        User user = (User) session.getAttribute("user");
        return user == null
                ? ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(new ApiError("Требуется авторизация"))
                : ResponseEntity.ok(user);
    }

    public record ApiError(String message) {}
}
