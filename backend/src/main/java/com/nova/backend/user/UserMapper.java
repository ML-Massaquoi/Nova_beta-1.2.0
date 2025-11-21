package com.nova.backend.user;

import com.nova.backend.user.dto.UserSummary;
import org.mapstruct.Mapper;

@Mapper(componentModel = "spring")
public interface UserMapper {
    
    default UserSummary toSummary(User user) {
        if (user == null) {
            return null;
        }
        
        // Split full name into first and last name
        String[] nameParts = user.getFullName() != null ? user.getFullName().split(" ", 2) : new String[]{"", ""};
        String firstName = nameParts.length > 0 ? nameParts[0] : "";
        String lastName = nameParts.length > 1 ? nameParts[1] : "";
        
        return new UserSummary(
            user.getId().toString(),
            user.getEmail(),
            firstName,
            lastName,
            user.getPhoneNumber(),
            user.getProfilePictureUrl(),
            user.getThemePreference(),
            user.getRole(),
            user.isVerified(),
            user.getCreatedAt()
        );
    }
}

