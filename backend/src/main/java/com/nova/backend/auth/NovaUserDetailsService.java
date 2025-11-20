package com.nova.backend.auth;

import com.nova.backend.user.User;
import com.nova.backend.user.UserRepository;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import java.util.stream.Stream;

@Service
public class NovaUserDetailsService implements UserDetailsService {

    private final UserRepository userRepository;

    public NovaUserDetailsService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @Override
    public UserDetails loadUserByUsername(String username) throws UsernameNotFoundException {
        User user = userRepository.findByEmail(username)
                .orElseThrow(() -> new UsernameNotFoundException("User not found"));

        var authorities = Stream.concat(
                Stream.of(new SimpleGrantedAuthority(user.getRole().name())),
                user.getPermissions() != null
                        ? user.getPermissions().stream().map(SimpleGrantedAuthority::new)
                        : Stream.empty()
        ).toList();

        return new org.springframework.security.core.userdetails.User(
                user.getEmail(),
                user.getPassword(),
                user.isVerified(),
                true,
                true,
                true,
                authorities
        );
    }
}

