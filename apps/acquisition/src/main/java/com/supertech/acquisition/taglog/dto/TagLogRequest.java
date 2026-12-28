package com.supertech.acquisition.taglog.dto;

import java.time.LocalDateTime;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record TagLogRequest(

        @NotNull Long tagId,

        @NotNull String value,

        @Size(max = 50) String quality,

        @NotNull LocalDateTime timestamp

) {
}