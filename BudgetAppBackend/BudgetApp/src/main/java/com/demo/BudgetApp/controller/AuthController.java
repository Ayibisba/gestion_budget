package com.demo.BudgetApp.controller;

import com.demo.BudgetApp.dto.request.LoginRequest;
import com.demo.BudgetApp.dto.request.RegisterRequest;
import com.demo.BudgetApp.dto.response.AuthResponse;
import com.demo.BudgetApp.mapper.UserMapper;
import com.demo.BudgetApp.model.User;
import com.demo.BudgetApp.security.JwtUtils;
import com.demo.BudgetApp.service.UserService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
@Slf4j
@CrossOrigin(origins = "*")
public class AuthController {

    private final UserService userService;
    private final AuthenticationManager authenticationManager;
    private final JwtUtils jwtUtils;

    // ===== INSCRIPTION =====
    @PostMapping("/register")
    public ResponseEntity<AuthResponse> register(@Valid @RequestBody RegisterRequest request) {
        // Convertir DTO → Entity
        User user = UserMapper.toEntity(request);

        // Créer l'utilisateur (le service hash le password)
        User savedUser = userService.createUser(user);

        // Générer token JWT
        UserDetails userDetails =
                org.springframework.security.core.userdetails.User
                        .withUsername(savedUser.getEmail())
                        .password(savedUser.getPassword())
                        .authorities("ROLE_USER")
                        .build();

        String token = jwtUtils.generateToken(userDetails);

        // Créer la réponse
        AuthResponse response = UserMapper.toAuthResponse(savedUser, token);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(response);
    }

    // ===== CONNEXION =====
    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@Valid @RequestBody LoginRequest request) {
        log.info("Login attempt for email: {}", request.getEmail());

        // Authentifier
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        request.getEmail(),
                        request.getPassword()
                )
        );

        // Générer token
        UserDetails userDetails = (UserDetails) authentication.getPrincipal();

        User user = userService.getCurrentUser(userDetails.getUsername());
        userService.updateLastLogin(user.getEmail());
        String token = jwtUtils.generateToken(userDetails);

      // Réponse
        AuthResponse response = UserMapper.toAuthResponse(user, token);

        return ResponseEntity.ok(response);
    }
}
