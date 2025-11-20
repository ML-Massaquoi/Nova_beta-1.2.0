package com.nova.backend.user;

import com.nova.backend.user.dto.UserSummary;
import com.nova.backend.user.dto.UserThemeRequest;
import com.nova.backend.user.dto.UserUpdateRequest;

public interface UserService {
    UserSummary getCurrentUser();
    UserSummary updateTheme(UserThemeRequest request);
    UserSummary updateProfile(UserUpdateRequest request);
}

