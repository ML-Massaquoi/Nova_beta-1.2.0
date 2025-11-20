package com.nova.backend.user;

import com.nova.backend.user.dto.UserSummary;
import org.mapstruct.Mapper;

@Mapper(componentModel = "spring")
public interface UserMapper {
    UserSummary toSummary(User user);
}

