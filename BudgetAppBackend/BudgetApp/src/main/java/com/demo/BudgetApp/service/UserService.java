package com.demo.BudgetApp.service;

import com.demo.BudgetApp.model.User;

import java.util.Optional;

public interface UserService {
   User createUser(User user);

   User getCurrentUser(String email);

   User updateProfile(User user, String rawPassword);

   void updateLastLogin(String email) ;

   void deactivateCurrentUser(User user);

   Optional<User> getUserById(Long id);


}

