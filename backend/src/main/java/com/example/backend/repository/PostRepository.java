package com.example.backend.repository;

import com.example.backend.entity.Post;
import jakarta.transaction.Transactional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface PostRepository extends JpaRepository<Post, Long> {
    List<Post> findAllByAuthor_Username(String username);

    @Modifying
    @Query("DELETE FROM Comment c WHERE c.author.id = :authorId")
    void deleteAllByAuthorId(@Param("authorId") String authorId);
}
