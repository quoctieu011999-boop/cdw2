package com.example.user_service.service;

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

    public User save(User user) {
        return repository.save(user);
    }

    public User update(Long id, User user) {

        User old = repository.findById(id).orElse(null);

        if (old == null)
            return null;

        old.setName(user.getName());
        old.setEmail(user.getEmail());

        return repository.save(old);
    }

    public void delete(Long id) {
        repository.deleteById(id);
    }
}