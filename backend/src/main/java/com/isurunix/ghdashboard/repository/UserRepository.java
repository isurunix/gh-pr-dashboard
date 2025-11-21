package com.isurunix.ghdashboard.repository;

import com.isurunix.ghdashboard.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {
    
    Optional<User> findByGithubUsername(String githubUsername);
    
    boolean existsByGithubUsername(String githubUsername);
}
