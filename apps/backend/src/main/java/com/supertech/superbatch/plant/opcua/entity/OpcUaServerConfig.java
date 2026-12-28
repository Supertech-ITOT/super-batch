package com.supertech.superbatch.plant.opcua.entity;

import java.time.LocalDateTime;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;
import com.supertech.superbatch.manager.user.entity.User;
import com.supertech.superbatch.plant.opcua.enums.OpcUaAuthenticationType;
import com.supertech.superbatch.plant.opcua.enums.OpcUaSecurityPolicy;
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

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "deleted_by_id")
    private User deletedBy;

    @CreationTimestamp
    private LocalDateTime createdAt;

    @UpdateTimestamp
    private LocalDateTime updatedAt;
}