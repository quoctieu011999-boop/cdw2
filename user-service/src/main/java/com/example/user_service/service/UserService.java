package com.example.user_service.service;

import com.example.user_service.dto.UserCreateRequest;
import com.example.user_service.entity.User;
import com.example.user_service.repository.UserRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class UserService {

    private final UserRepository repository;

    public UserService(UserRepository repository) {
        this.repository = repository;
    }

    public List<User> getAllUsers() {
        return repository.findAll();
    }

    public User getUser(Long id) {
        return repository.findById(id).orElse(null);
    }

    // ==========================
    // Lấy User theo Email
    // ==========================
    public User getByUsername(String username) {
        return repository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found with username: " + username));
    }

    public User save(User user) {
        return repository.save(user);
    }

    public User update(Long id, User user) {

        User old = repository.findById(id).orElse(null);

        if (old == null) {
            return null;
        }

        old.setName(user.getName());
        old.setEmail(user.getEmail());
        old.setRole(user.getRole());
        old.setPhoneNumber(user.getPhoneNumber());
        old.setIdentityCard(user.getIdentityCard());
        old.setDriverLicense(user.getDriverLicense());

        return repository.save(old);
    }

    public void delete(Long id) {
        repository.deleteById(id);
    }

    // ==========================
    // Được Auth Service gọi khi Register
    // ==========================
    public void createUser(UserCreateRequest request) {

        User user = new User();

        user.setName(request.getName());
        user.setEmail(request.getEmail());
        user.setRole(request.getRole());
        user.setPhoneNumber(request.getPhoneNumber());
        user.setIdentityCard(request.getIdentityCard());
        user.setDriverLicense(request.getDriverLicense());

        repository.save(user);
    }
}