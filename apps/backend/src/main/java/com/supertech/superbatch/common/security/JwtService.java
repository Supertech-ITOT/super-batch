package com.supertech.superbatch.common.security;

import com.supertech.superbatch.manager.user.entity.User;

public interface JwtService {
    String generateToken(User user);
}
