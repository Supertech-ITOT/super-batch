package com.supertech.acquisition.opcua.entity;

import java.time.LocalDateTime;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;
import com.supertech.acquisition.opcua.enums.OpcUaAuthenticationType;
import com.supertech.acquisition.opcua.enums.OpcUaSecurityPolicy;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "opcua_server_config")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class OpcUaServerConfig {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 100)
    private String name;

    @Column(nullable = false, length = 500)
    private String endpointUrl;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private OpcUaAuthenticationType authenticationType;

    @Column(length = 100)
    private String username;

    @Column(length = 500)
    private String password;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 50)
    private OpcUaSecurityPolicy securityPolicy;

    @Column(name = "scan_rate", nullable = false)
    @Builder.Default
    private Integer scanRate = 1000;

    @Column(nullable = false)
    @Builder.Default
    private boolean deleted = false;

    private LocalDateTime deletedAt;

    @Column(name = "deleted_by_id", nullable = false)
    private Long deletedBy;

    @CreationTimestamp
    private LocalDateTime createdAt;

    @UpdateTimestamp
    private LocalDateTime updatedAt;
}