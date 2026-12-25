package com.supertech.superbatch.report.dto;

import java.util.List;
import com.supertech.superbatch.report.enums.ConsumptionCalculationMode;
import jakarta.validation.constraints.*;
import lombok.*;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ConsumptionSampleSeedRequest {

    @NotEmpty(message = "At least one tag must be selected")
    private List<Long> tagIds;

    @Min(1)
    @Max(365)
    @Builder.Default
    private Integer days = 60;

    @Builder.Default
    private ConsumptionCalculationMode calculationMode = ConsumptionCalculationMode.TOTALIZER;

    @Builder.Default
    private Integer readingsPerDay = 24;

    @Builder.Default
    private Boolean replaceExisting = false;
}
