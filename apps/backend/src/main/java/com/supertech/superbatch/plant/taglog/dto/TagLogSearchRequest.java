package com.supertech.superbatch.plant.taglog.dto;

import java.time.LocalDateTime;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.AssertTrue;

public record TagLogSearchRequest(

                String tagName,

                @Positive(message = "Control module ID must be positive") Long controlModuleId,

                @Positive(message = "Equipment ID must be positive") Long equipmentId,

                LocalDateTime startDate,

                LocalDateTime endDate,

                @Min(value = 0, message = "Page must be zero or greater") int page,

                @Min(value = 1, message = "Page size must be at least 1") @Max(value = 100, message = "Page size cannot exceed 100") int size

) {

        @AssertTrue(message = "Start date cannot be after end date")
        public boolean isDateRangeValid() {
                return startDate == null || endDate == null || !startDate.isAfter(endDate);
        }
}