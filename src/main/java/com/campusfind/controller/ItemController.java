
package com.campusfind.controller;

import com.campusfind.entity.Item;
import com.campusfind.repository.ItemRepository;

import org.springframework.http.MediaType;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.*;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/items")
public class ItemController {

    private final ItemRepository itemRepository;

    public ItemController(ItemRepository itemRepository) {
        this.itemRepository = itemRepository;
    }

    // 1. Save item using JSON
    @PostMapping(consumes = MediaType.APPLICATION_JSON_VALUE)
    public Item saveItem(@RequestBody Item item) {

        // Public users cannot set an item's status
        item.setStatus("ACTIVE");

        return itemRepository.save(item);
    }

    // 2. Get only active items for students
    @GetMapping
    public List<Item> getAllItems() {
        return itemRepository.findActiveItems();
    }

    // 3. Get one active item by ID
    @GetMapping("/{id}")
    public Item getItemById(@PathVariable Long id) {

        Item item = itemRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Item not found"));

        if (!"ACTIVE".equalsIgnoreCase(item.getStatus())
                && item.getStatus() != null) {

            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Item is no longer available");
        }

        return item;
    }

    // 4. Admin: Get all items including resolved items
    @GetMapping("/admin/all")
    public List<Item> getAllItemsForAdmin() {
        return itemRepository.findAll();
    }

    // 5. Admin: Mark item as resolved
    @PostMapping("/admin/{id}/resolve")
    public Item resolveItem(@PathVariable Long id) {

        Item item = itemRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Item not found"));

        item.setStatus("RESOLVED");

        return itemRepository.save(item);
    }

    // 6. Upload item with image
    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public Item saveItemWithImage(
            @RequestParam String itemType,
            @RequestParam String itemName,
            @RequestParam String category,
            @RequestParam String description,
            @RequestParam String location,
            @RequestParam String itemDate,
            @RequestParam String contact,
            @RequestParam(value = "image", required = false)
            MultipartFile image
    ) throws IOException {

        Item item = new Item();

        item.setItemType(itemType);
        item.setItemName(itemName);
        item.setCategory(category);
        item.setDescription(description);
        item.setLocation(location);
        item.setItemDate(LocalDate.parse(itemDate));
        item.setContact(contact);
        item.setStatus("ACTIVE");

        if (image != null && !image.isEmpty()) {

            if (image.getSize() > 5 * 1024 * 1024) {
                throw new IllegalArgumentException(
                        "Image size must be less than 5 MB.");
            }

            String contentType = image.getContentType();
            String extension;

            if ("image/jpeg".equalsIgnoreCase(contentType)) {
                extension = ".jpg";
            } else if ("image/png".equalsIgnoreCase(contentType)) {
                extension = ".png";
            } else if ("image/webp".equalsIgnoreCase(contentType)) {
                extension = ".webp";
            } else if ("image/gif".equalsIgnoreCase(contentType)) {
                extension = ".gif";
            } else {
                throw new IllegalArgumentException(
                        "Only JPG, PNG, WEBP and GIF images are allowed.");
            }

            String fileName = UUID.randomUUID() + extension;

            Path uploadPath = Paths.get("uploads");

            if (!Files.exists(uploadPath)) {
                Files.createDirectories(uploadPath);
            }

            Path filePath = uploadPath.resolve(fileName);

            Files.copy(
                    image.getInputStream(),
                    filePath,
                    StandardCopyOption.REPLACE_EXISTING
            );

            item.setImageName(fileName);
        }

        return itemRepository.save(item);
    }

    // 7. Admin: Permanently delete an item
    @DeleteMapping("/admin/{id}")
    public String deleteItem(@PathVariable Long id) {

        Item item = itemRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Item not found"));

        // Delete uploaded image if it exists
        if (item.getImageName() != null
                && !item.getImageName().isBlank()) {

            try {

                Path uploadDirectory = Paths.get("uploads")
                        .toAbsolutePath()
                        .normalize();

                Path imagePath = uploadDirectory
                        .resolve(item.getImageName())
                        .normalize();

                // Security check: only delete files inside uploads
                if (!imagePath.startsWith(uploadDirectory)) {
                    throw new ResponseStatusException(
                            HttpStatus.BAD_REQUEST,
                            "Invalid image path");
                }

                Files.deleteIfExists(imagePath);

            } catch (IOException e) {

                throw new ResponseStatusException(
                        HttpStatus.INTERNAL_SERVER_ERROR,
                        "Could not delete item image");
            }
        }

        itemRepository.delete(item);

        return "Item deleted successfully";
    }
}
