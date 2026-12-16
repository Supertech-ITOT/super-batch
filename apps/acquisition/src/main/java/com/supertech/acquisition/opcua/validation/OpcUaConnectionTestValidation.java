
package com.supertech.acquisition.opcua.validation;

import com.supertech.acquisition.opcua.dto.OpcUaConnectionTestRequest;
import com.supertech.acquisition.opcua.enums.OpcUaAuthenticationType;

import jakarta.validation.Constraint;
import jakarta.validation.ConstraintValidator;
import jakarta.validation.ConstraintValidatorContext;
import jakarta.validation.Payload;

import java.lang.annotation.*;

public final class OpcUaConnectionTestValidation {

    private OpcUaConnectionTestValidation() {
    }

    @Target(ElementType.TYPE)
    @Retention(RetentionPolicy.RUNTIME)
    @Constraint(validatedBy = Validator.class)
    @Documented
    public @interface ValidOpcUaConnectionTest {

        String message() default "Invalid OPC UA authentication credentials";

        Class<?>[] groups() default {};

        Class<? extends Payload>[] payload() default {};
    }

    public static class Validator implements
            ConstraintValidator<ValidOpcUaConnectionTest, OpcUaConnectionTestRequest> {

        @Override
        public boolean isValid(
                OpcUaConnectionTestRequest request,
                ConstraintValidatorContext context) {

            if (request == null ||
                    request.authenticationType() != OpcUaAuthenticationType.USERNAME_PASSWORD) {
                return true;
            }

            boolean valid = true;

            context.disableDefaultConstraintViolation();

            if (request.username() == null || request.username().isBlank()) {
                context.buildConstraintViolationWithTemplate("Username is required")
                        .addPropertyNode("username")
                        .addConstraintViolation();
                valid = false;
            }

            if (request.password() == null || request.password().isBlank()) {
                context.buildConstraintViolationWithTemplate("Password is required")
                        .addPropertyNode("password")
                        .addConstraintViolation();
                valid = false;
            }

            return valid;
        }
    }
}
