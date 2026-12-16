package com.supertech.superbatch.plant.tag.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.supertech.superbatch.common.dto.ApiResponse;
import com.supertech.superbatch.common.security.UserContextService;
import com.supertech.superbatch.plant.controlmodule.dto.BulkUpdateControlModuleRequest;
import com.supertech.superbatch.plant.tag.dto.BulkUpdateTagRequest;
import com.supertech.superbatch.plant.tag.dto.TagRequest;
import com.supertech.superbatch.plant.tag.dto.TagResponse;
import com.supertech.superbatch.plant.tag.service.TagService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/tags")
@RequiredArgsConstructor
public class TagController {

    private final TagService tagService;
    private final UserContextService userContextService;

    @PostMapping
    public ResponseEntity<ApiResponse<Void>> create(@Valid @RequestBody TagRequest request) {
        tagService.create(request);
        return ResponseEntity.ok(ApiResponse.success("Tag created successfully", null));
    }

    @PostMapping("/bulk")
    public ResponseEntity<ApiResponse<Void>> createBulk(@Valid @RequestBody List<TagRequest> requests) {
        tagService.createBulk(requests);
        return ResponseEntity.ok(ApiResponse.success("Tags created successfully", null));
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<TagResponse>>> getAll() {
        List<TagResponse> tags = tagService.getAll();
        return ResponseEntity.ok(ApiResponse.success("All tags fetched successfully", tags));
    }

    @GetMapping("/control-module/{controlModuleId}")
    public ResponseEntity<ApiResponse<List<TagResponse>>> getAllByControlModuleId(@PathVariable Long controlModuleId) {
        List<TagResponse> tags = tagService.getAllByControlModuleId(controlModuleId);
        return ResponseEntity.ok(ApiResponse.success("All tags fetched successfully", tags));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<TagResponse>> getById(@PathVariable Long id) {
        TagResponse tag = tagService.getById(id);
        return ResponseEntity.ok(ApiResponse.success("Tag fetched successfully", tag));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> update(
            @PathVariable Long id,
            @Valid @RequestBody TagRequest request) {
        tagService.update(id, request);
        return ResponseEntity.ok(ApiResponse.success("Tag updated successfully", null));
    }

    @PutMapping("/bulk")
    public ResponseEntity<ApiResponse<Void>> updateBulk(
            @Valid @RequestBody BulkUpdateTagRequest request) {
        tagService.updateBulk(request);
        return ResponseEntity.ok(ApiResponse.success("Tag updated successfully", null));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable Long id) {
        Long userId = userContextService.getCurrentUserId();
        tagService.delete(id, userId);
        return ResponseEntity.ok(ApiResponse.success("Tag deleted successfully", null));
    }

    @DeleteMapping("/bulk")
    public ResponseEntity<ApiResponse<Void>> deleteBulk(@RequestBody List<Long> ids) {
        Long userId = userContextService.getCurrentUserId();
        tagService.deleteBulk(ids, userId);
        return ResponseEntity.ok(ApiResponse.success("Tags deleted successfully", null));
    }
}