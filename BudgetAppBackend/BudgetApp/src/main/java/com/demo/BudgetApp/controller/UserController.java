package com.demo.BudgetApp.controller;

import com.demo.BudgetApp.dto.request.UpdateProfileRequest;
import com.demo.BudgetApp.dto.response.UserResponse;
import com.demo.BudgetApp.mapper.UserMapper;
import com.demo.BudgetApp.model.User;
import com.demo.BudgetApp.service.UserService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
@Slf4j
@CrossOrigin(origins = "*")
public class UserController {
    private final UserService userService;

    //Get profile
    @GetMapping("/me")
    public ResponseEntity<UserResponse> getProfile(@AuthenticationPrincipal UserDetails userDetails){
        User user = userService.getCurrentUser(
                userDetails.getUsername()
                );
        return ResponseEntity.ok(UserMapper.toUserResponse(user));
    }


    //Update profile
    @PutMapping("/me")
    public ResponseEntity<UserResponse> updateProfile(@AuthenticationPrincipal UserDetails userDetails, @Valid @RequestBody UpdateProfileRequest request){
        User user = userService.getCurrentUser(userDetails.getUsername());

        //Mis à jour des champs
        if (request.getFirstName() != null) user.setFirstName(request.getFirstName());
        if (request.getLastName() != null) user.setLastName(request.getLastName());;
        if (request.getPhone() != null) user.setPhone(request.getPhone());;

        User updatedUser = userService.updateProfile(user, request.getPassword());

        return ResponseEntity.ok(UserMapper.toUserResponse(updatedUser));
    }


    //Desactiver mon compte
    @PatchMapping("/me/deactivate")
    public ResponseEntity<String> deactivateAccount(@AuthenticationPrincipal UserDetails userDetails) {
        User user = userService.getCurrentUser(userDetails.getUsername());

        userService.deactivateCurrentUser(user);

        return ResponseEntity.ok("User account deactivated successfully");
    }
}
