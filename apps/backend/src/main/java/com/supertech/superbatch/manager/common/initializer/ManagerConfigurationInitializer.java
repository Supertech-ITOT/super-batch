package com.supertech.superbatch.manager.common.initializer;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import com.supertech.superbatch.common.exception.ResourceNotFoundException;
import com.supertech.superbatch.manager.module.entity.Module;
import com.supertech.superbatch.manager.module.enums.ModuleType;
import com.supertech.superbatch.manager.module.repository.ModuleRepository;
import com.supertech.superbatch.manager.permission.entity.Permission;
import com.supertech.superbatch.manager.permission.repository.PermissionRepository;
import com.supertech.superbatch.manager.role.entity.DefaultRole;
import com.supertech.superbatch.manager.role.entity.Role;
import com.supertech.superbatch.manager.role.repository.RoleRepository;
import com.supertech.superbatch.manager.user.entity.User;
import com.supertech.superbatch.manager.user.repository.UserRepository;

import lombok.RequiredArgsConstructor;

@Component
@RequiredArgsConstructor
public class ManagerConfigurationInitializer implements CommandLineRunner {
    private final RoleRepository roleRepository;
    private final PermissionRepository permissionRepository;
    private final ModuleRepository moduleRepository;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    @Transactional
    public void run(String... args) {
        Map<Long, Module> modulesById = seedModules();
        Map<String, Role> rolesByName = seedRoles();
        seedPermissions(rolesByName, modulesById);
        seedUser(rolesByName);
    }

    private Map<Long, Module> seedModules() {
        Map<Long, Module> existing = new HashMap<>();
        for (Module m : moduleRepository.findAll()) {
            existing.put(m.getId(), m);
        }
        List<Module> toSave = new ArrayList<>();
        for (ModuleType type : ModuleType.values()) {
            if (!existing.containsKey(type.getId())) {
                toSave.add(Module.builder()
                        .id(type.getId())
                        .name(type.name())
                        .build());
            }
        }
        if (!toSave.isEmpty()) {
            for (Module saved : moduleRepository.saveAll(toSave)) {
                existing.put(saved.getId(), saved);
            }
        }
        return existing;
    }

    private Map<String, Role> seedRoles() {
        Map<String, Role> existing = new HashMap<>();
        for (Role r : roleRepository.findAll()) {
            if (!r.isDeleted()) {
                existing.put(r.getName(), r);
            }
        }
        List<Role> toSave = new ArrayList<>();
        if (!existing.containsKey(DefaultRole.SYSTEM)) {
            toSave.add(Role.builder()
                    .name(DefaultRole.SYSTEM)
                    .description("Internal system account")
                    .systemRole(true)
                    .build());
        }
        if (!existing.containsKey(DefaultRole.ADMINISTRATOR)) {
            toSave.add(Role.builder()
                    .name(DefaultRole.ADMINISTRATOR)
                    .description("Full administrative access")
                    .systemRole(false)
                    .build());
        }
        if (!toSave.isEmpty()) {
            for (Role saved : roleRepository.saveAll(toSave)) {
                existing.put(saved.getName(), saved);
            }
        }
        return existing;
    }

    private void seedPermissions(Map<String, Role> rolesByName, Map<Long, Module> modulesById) {
        List<Permission> existingPerms = permissionRepository.findAll();
        Set<String> existingPairs = new HashSet<>(existingPerms.size());
        for (Permission p : existingPerms) {
            existingPairs.add(p.getRole().getId() + ":" + p.getModule().getId());
        }

        List<Permission> toSave = new ArrayList<>();
        for (String roleName : List.of(DefaultRole.SYSTEM, DefaultRole.ADMINISTRATOR)) {
            Role role = rolesByName.get(roleName);
            if (role == null) {
                throw new ResourceNotFoundException("Role not found: " + roleName);
            }
            for (ModuleType type : ModuleType.values()) {
                Module module = modulesById.get(type.getId());
                if (module == null) {
                    throw new ResourceNotFoundException("Module not found.");
                }
                if (existingPairs.add(role.getId() + ":" + module.getId())) {
                    toSave.add(Permission.builder()
                            .role(role)
                            .module(module)
                            .access(true)
                            .build());
                }
            }
        }
        if (!toSave.isEmpty()) {
            permissionRepository.saveAll(toSave);
        }
    }

    private void seedUser(Map<String, Role> rolesByName) {
        if (!userRepository.existsByNameAndDeletedFalse("Super Admin")) {
            Role role = rolesByName.get(DefaultRole.SYSTEM);
            if (role == null) {
                throw new ResourceNotFoundException("Role not found.");
            }
            User user = User.builder()
                    .name("Super Admin")
                    .email("itotsoftware@supertech.co.in")
                    .password(passwordEncoder.encode("Super@123"))
                    .role(role)
                    .systemAccount(true)
                    .build();
            user = userRepository.save(user);
            user.setCreatedBy(user);
            userRepository.save(user);
        }
    }
}
