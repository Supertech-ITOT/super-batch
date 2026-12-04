package com.supertech.acquisition.taglog.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.supertech.acquisition.taglog.entity.TagLog;

public interface TagLogRepository extends JpaRepository<TagLog, Long> {

}
