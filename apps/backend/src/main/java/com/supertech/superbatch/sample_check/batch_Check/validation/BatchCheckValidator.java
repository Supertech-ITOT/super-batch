package com.supertech.superbatch.sample_check.batch_check.validation;

import org.springframework.stereotype.Component;

import com.supertech.superbatch.common.exception.BadRequestException;
import com.supertech.superbatch.sample_check.batch_check_result.enums.ResultStatus;
import com.supertech.superbatch.sample_check.check_parameter.entity.CheckParameter;
import com.supertech.superbatch.sample_check.check_parameter.enums.CheckParameterType;

@Component
public class BatchCheckValidator {
    public ResultStatus calculateResultStatus(CheckParameter parameter, String value, Boolean isPassed) {

        if (parameter.getType() == CheckParameterType.QUALITATIVE) {

            if (isPassed != null) {
                throw new BadRequestException(
                        "Pass/Fail cannot be manually specified for qualitative parameters.");
            }

            return parameter.getCheckParameterOptions().stream()
                    .filter(option -> option.getValue().equalsIgnoreCase(value))
                    .findFirst()
                    .map(option -> option.isAllowed()
                            ? ResultStatus.PASS
                            : ResultStatus.FAIL)
                    .orElseThrow(() -> new BadRequestException(
                            "Invalid qualitative option: " + value));
        }

        if (parameter.getType() == CheckParameterType.QUANTITATIVE) {

            if (!parameter.isMinMax()) {
                if (isPassed == null) {
                    throw new BadRequestException(
                            "Pass/Fail result is required when Min/Max range is disabled.");
                }

                return isPassed ? ResultStatus.PASS : ResultStatus.FAIL;
            }

            if (isPassed != null) {
                throw new BadRequestException(
                        "Pass/Fail must be calculated automatically for range-based parameters.");
            }

            double actualValue;

            try {
                actualValue = Double.parseDouble(value);
            } catch (NumberFormatException e) {
                throw new BadRequestException(
                        "A valid numeric value is required for quantitative parameters.");
            }

            return actualValue >= parameter.getMin()
                    && actualValue <= parameter.getMax()
                            ? ResultStatus.PASS
                            : ResultStatus.FAIL;
        }

        throw new BadRequestException("Unsupported check parameter type.");
    }
}
