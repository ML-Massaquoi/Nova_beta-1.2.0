package com.nova.backend.files;

import org.springframework.web.multipart.MultipartFile;

public interface FileService {
    String uploadAvatar(MultipartFile file);
    String uploadMenuImage(MultipartFile file);
}