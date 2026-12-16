package com.supertech.superbatch.plant.tag.service;

import java.util.List;
import com.supertech.superbatch.plant.tag.dto.BulkUpdateTagRequest;
import com.supertech.superbatch.plant.tag.dto.TagRequest;
import com.supertech.superbatch.plant.tag.dto.TagResponse;

public interface TagService {

    void create(TagRequest request);

    void createBulk(List<TagRequest> requests);

    List<TagResponse> getAll();

    List<TagResponse> getAllByControlModuleId(Long controlModuleId);

    TagResponse getById(Long id);

    void update(Long id, TagRequest request);

    void updateBulk(BulkUpdateTagRequest request);

    void delete(Long id, Long currentUserId);

    void deleteBulk(List<Long> ids, Long currentUserId);
}