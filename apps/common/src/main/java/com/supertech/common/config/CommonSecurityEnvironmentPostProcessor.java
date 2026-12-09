
package com.supertech.common.config;

import java.util.LinkedHashSet;
import java.util.Map;
import java.util.Set;

import org.springframework.boot.EnvironmentPostProcessor;
import org.springframework.boot.SpringApplication;
import org.springframework.core.Ordered;
import org.springframework.core.env.ConfigurableEnvironment;
import org.springframework.core.env.MapPropertySource;
import org.springframework.boot.security.autoconfigure.UserDetailsServiceAutoConfiguration;

public class CommonSecurityEnvironmentPostProcessor
        implements EnvironmentPostProcessor, Ordered {

    private static final String EXCLUDE_PROPERTY = "spring.autoconfigure.exclude";

    @Override
    public void postProcessEnvironment(ConfigurableEnvironment environment, SpringApplication application) {

        Set<String> exclusions = new LinkedHashSet<>();
        String existing = environment.getProperty(EXCLUDE_PROPERTY);
        if (existing != null && !existing.isBlank()) {
            for (String exclusion : existing.split(",")) {
                if (!exclusion.isBlank()) {
                    exclusions.add(exclusion.trim());
                }
            }
        }

        exclusions.add(UserDetailsServiceAutoConfiguration.class.getName());
        environment.getPropertySources().addFirst(
                new MapPropertySource("supertechCommonSecurityExclusions",
                        Map.of(EXCLUDE_PROPERTY, String.join(",", exclusions))));

    }

    @Override
    public int getOrder() {
        return Ordered.LOWEST_PRECEDENCE;
    }
}
