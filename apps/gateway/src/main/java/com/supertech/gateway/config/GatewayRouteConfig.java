
package com.supertech.gateway.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.function.RouterFunction;
import org.springframework.web.servlet.function.ServerResponse;

import static org.springframework.cloud.gateway.server.mvc.handler.GatewayRouterFunctions.route;
import static org.springframework.cloud.gateway.server.mvc.handler.HandlerFunctions.http;
import static org.springframework.cloud.gateway.server.mvc.filter.BeforeFilterFunctions.uri;
import static org.springframework.cloud.gateway.server.mvc.predicate.GatewayRequestPredicates.path;

@Configuration
public class GatewayRouteConfig {

    @Value("${gateway.services.backend-url}")
    private String backendUrl;

    @Value("${gateway.services.acquisition-url}")
    private String acquisitionUrl;

    @Bean
    public RouterFunction<ServerResponse> gatewayRoutes() {

        // Main Backend Service
        RouterFunction<ServerResponse> backendRoute = route("main-backend")
                .route(path("/api/**"), http())
                .before(uri(backendUrl))
                .build();

        // Acquisition Service
        RouterFunction<ServerResponse> acquisitionRoute = route("acquisition-service")
                .route(path("/api/acquisition/**"), http())
                .before(uri(acquisitionUrl))
                .build();

        // Acquisition route is checked before the general backend route
        return acquisitionRoute.and(backendRoute);
    }
}
