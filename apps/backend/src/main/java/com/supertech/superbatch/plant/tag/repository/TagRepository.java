package com.supertech.superbatch.plant.tag.repository;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.supertech.superbatch.plant.tag.entity.Tag;

public interface TagRepository extends JpaRepository<Tag, Long> {

    List<Tag> findByDeletedFalse();

    Optional<Tag> findByIdAndDeletedFalse(Long id);

    boolean existsByControlModuleIdAndTagNameIgnoreCaseAndDeletedFalse(
            Long controlModuleId, String tagName);

    boolean existsByControlModuleIdAndTagNameIgnoreCaseAndDeletedFalseAndIdNot(
            Long controlModuleId, String tagName, Long id);

    List<Tag> findByControlModuleIdAndDeletedFalse(Long controlModuleId);

    List<Tag> findByControlModuleIdInAndDeletedFalse(Collection<Long> controlModuleIds);

    List<Tag> findByIdInAndDeletedFalse(Collection<Long> ids);

    boolean existsByOpcUaServerConfigIdAndDeletedFalse(Long opcUaServerConfigId);

    boolean existsByOpcUaServerConfigIdAndNodeIdAndDeletedFalse(
            Long opcUaServerConfigId, String nodeId);

    boolean existsByOpcUaServerConfigIdAndNodeIdAndDeletedFalseAndIdNot(
            Long opcUaServerConfigId, String nodeId, Long id);

}