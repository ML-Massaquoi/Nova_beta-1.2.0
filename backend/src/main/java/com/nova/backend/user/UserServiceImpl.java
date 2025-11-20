package com.nova.backend.user;

import com.nova.backend.user.dto.UserSummary;
import com.nova.backend.user.dto.UserThemeRequest;
import com.nova.backend.user.dto.UserUpdateRequest;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class UserServiceImpl implements UserService {

    private final UserRepository userRepository;
    private final UserMapper userMapper;

    public UserServiceImpl(UserRepository userRepository, UserMapper userMapper) {
        this.userRepository = userRepository;
        this.userMapper = userMapper;
    }

    @Override
    public UserSummary getCurrentUser() {
        return userMapper.toSummary(resolveCurrentUser());
    }

    @Override
    @Transactional
    public UserSummary updateTheme(UserThemeRequest request) {
        User user = resolveCurrentUser();
        user.setThemePreference(request.theme());
        userRepository.save(user);
        return userMapper.toSummary(user);
    }

    @Override
    @Transactional
    public UserSummary updateProfile(UserUpdateRequest request) {
        User user = resolveCurrentUser();
        user.setFullName(request.fullName());
        user.setPhoneNumber(request.phoneNumber());
        user.setProfilePictureUrl(request.profilePictureUrl());
        userRepository.save(user);
        return userMapper.toSummary(user);
    }

    private User resolveCurrentUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || authentication.getName() == null) {
            throw new IllegalStateException("Unauthenticated");
        }
        String email = authentication.getName();
        return userRepository.findByEmail(email.toLowerCase())
                .orElseThrow(() -> new IllegalStateException("User not found"));
    }
}

