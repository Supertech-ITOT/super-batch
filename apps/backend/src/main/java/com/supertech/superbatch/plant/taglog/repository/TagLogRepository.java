package com.supertech.superbatch.plant.taglog.repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

import com.supertech.superbatch.plant.taglog.entity.TagLog;

public interface TagLogRepository extends JpaRepository<TagLog, Long>, JpaSpecificationExecutor<TagLog> {
    List<TagLog> findByTagIdOrderByLoggedAtDesc(Long tagId);

    List<TagLog> findByTagIdAndLoggedAtBetweenOrderByLoggedAtDesc(
            Long tagId,
            LocalDateTime startDate,
            LocalDateTime endDate);

    List<TagLog> findByTagIdInAndLoggedAtBetweenOrderByLoggedAtAsc(
            List<Long> tagIds,
            LocalDateTime startDate,
            LocalDateTime endDate);

    Optional<TagLog> findFirstByTagIdOrderByLoggedAtDesc(Long tagId);

    Optional<TagLog> findFirstByTagIdAndLoggedAtLessThanOrderByLoggedAtDesc(
            Long tagId,
            LocalDateTime before);
}
