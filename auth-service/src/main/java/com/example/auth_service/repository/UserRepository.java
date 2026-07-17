package com.example.auth_service.repository;

import com.example.auth_service.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {
    
    // Tìm user theo username để phục vụ đăng nhập
    Optional<User> findByUsername(String username);

    // Kiểm tra trùng username khi đăng ký
    boolean existsByUsername(String username);
}