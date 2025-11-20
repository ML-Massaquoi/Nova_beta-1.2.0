package com.nova.backend.files;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.Map;

@RestController
@RequestMapping("/api/upload")
public class FileController {

    private final FileService fileService;

    public FileController(FileService fileService) {
        this.fileService = fileService;
    }

    @PostMapping("/avatar")
    public ResponseEntity<Map<String, String>> uploadAvatar(@RequestParam("file") MultipartFile file) {
        String url = fileService.uploadAvatar(file);
        return ResponseEntity.ok(Map.of("url", url));
    }

    @PostMapping("/menu-item")
    public ResponseEntity<Map<String, String>> uploadMenuImage(@RequestParam("file") MultipartFile file) {
        String url = fileService.uploadMenuImage(file);
        return ResponseEntity.ok(Map.of("url", url));
    }
}