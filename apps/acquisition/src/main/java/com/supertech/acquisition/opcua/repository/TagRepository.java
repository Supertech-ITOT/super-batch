package com.supertech.acquisition.opcua.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.supertech.acquisition.opcua.entity.Tag;

public interface TagRepository extends JpaRepository<Tag, Long> {

    List<Tag> findByIsHistorizedTrueAndDeletedFalse();
}
