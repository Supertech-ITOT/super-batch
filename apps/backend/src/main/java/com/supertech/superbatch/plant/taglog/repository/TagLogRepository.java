package com.supertech.superbatch.plant.taglog.repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.supertech.superbatch.plant.taglog.entity.TagLog;

public interface TagLogRepository extends JpaRepository<TagLog, Long>, JpaSpecificationExecutor<TagLog> {
    List<TagLog> findByTagIdOrderByTimestampDesc(Long tagId);

    List<TagLog> findByTagIdAndTimestampBetweenOrderByTimestampDesc(
            Long tagId,
            LocalDateTime startDate,
            LocalDateTime endDate);

    List<TagLog> findByTagIdInAndTimestampBetweenOrderByTimestampAsc(
            List<Long> tagIds,
            LocalDateTime startDate,
            LocalDateTime endDate);

    Optional<TagLog> findFirstByTagIdOrderByTimestampDesc(Long tagId);

    Optional<TagLog> findFirstByTagIdAndTimestampLessThanOrderByTimestampDesc(
            Long tagId,
            LocalDateTime before);

    /**
     * Batch-fetches the latest log strictly before {@code before} for each tag ID in a single query.
     * When {@code goodOnly} is true, ignores non-GOOD/OK quality logs.
     */
    @Query(value = """
            SELECT DISTINCT ON (tag_id) *
            FROM tag_log
            WHERE tag_id IN (:tagIds)
              AND timestamp < :before
              AND (:goodOnly = false OR quality IS NULL OR UPPER(quality) IN ('GOOD', 'OK'))
            ORDER BY tag_id, timestamp DESC
            """, nativeQuery = true)
    List<TagLog> findLatestBeforeForTags(
            @Param("tagIds") List<Long> tagIds,
            @Param("before") LocalDateTime before,
            @Param("goodOnly") boolean goodOnly);
}
