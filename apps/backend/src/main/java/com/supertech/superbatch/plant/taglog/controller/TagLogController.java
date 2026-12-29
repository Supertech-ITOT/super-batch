package com.supertech.superbatch.plant.taglog.controller;

import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.ModelAttribute;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import com.supertech.superbatch.common.dto.ApiResponse;
import com.supertech.superbatch.plant.taglog.dto.TagLogResponse;
import com.supertech.superbatch.plant.taglog.dto.TagLogSearchRequest;
import com.supertech.superbatch.plant.taglog.service.TagLogService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/tag-logs")
@RequiredArgsConstructor
public class TagLogController {

    private final TagLogService tagLogService;

    @GetMapping
    public ResponseEntity<ApiResponse<Page<TagLogResponse>>> getAll(
            @Valid @ModelAttribute TagLogSearchRequest request) {
        Page<TagLogResponse> res = tagLogService.getAll(request);
        return ResponseEntity.ok(ApiResponse.success("Tag logs fetched successfully", res));
    }
}
