package com.demo.BudgetApp.service.impl;

import com.demo.BudgetApp.model.User;
import com.demo.BudgetApp.repository.UserRepository;
import com.demo.BudgetApp.service.UserService;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.Optional;

@Service
@RequiredArgsConstructor
@Slf4j
@Transactional
public class UserServiceImpl  implements UserService {

    private final UserRepository userRepository;
    private final BCryptPasswordEncoder passwordEncoder;

    @Override
    public User createUser(User user) {
        log.info("Create a new User : {}", user.getEmail());

        if (userRepository.existsByEmail(user.getEmail())) {
            throw new IllegalArgumentException("User already exists");
        }

        //Hasher le mot de passe avant de sauvegarder
        user.setPassword(passwordEncoder.encode(user.getPassword()));
        user.setActive(true);
        User saved = userRepository.save(user);
        log.info("User created with ID : {}", saved.getId());
        return saved;
    }




    @Override
   public User getCurrentUser(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
    }


    @Override
    public User updateProfile(User user, String rawPassword) {
        if (rawPassword != null && !rawPassword.isBlank()) {
            user.setPassword(passwordEncoder.encode(rawPassword));
        }
        return userRepository.save(user);
    }


    @Override
    public void updateLastLogin(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));

        user.updateLastLogin();
        userRepository.save(user);
    }


    @Override
    public void deactivateCurrentUser(User user) {
        log.info("🚫 [USER-SERVICE] Désactivation compte: {}", user.getEmail());

        user.setActive(false);
        User deactivated = userRepository.save(user);

        log.info("✅ [USER-SERVICE] Compte désactivé");
    }

    @Override
    public Optional<User> getUserById(Long id) {
        return userRepository.findById(id);
    }


}
