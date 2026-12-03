package com.rktech.rk_foodiehub_backend.controller;

import com.rktech.rk_foodiehub_backend.entity.FoodItem;
import com.rktech.rk_foodiehub_backend.service.FoodItemService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/foods")
@CrossOrigin(origins = "*")
public class FoodItemController {

    private final FoodItemService foodItemService;

    public FoodItemController(FoodItemService foodItemService) {
        this.foodItemService = foodItemService;
    }

    @PostMapping
    public ResponseEntity<FoodItem> addFood(@Valid @RequestBody FoodItem foodItem) {
        return new ResponseEntity<>(foodItemService.addFoodItem(foodItem), HttpStatus.CREATED);
    }

    @GetMapping
    public ResponseEntity<List<FoodItem>> getAllFoods() {
        return ResponseEntity.ok(foodItemService.getAllFoodItems());
    }

    @GetMapping("/category/{category}")
    public ResponseEntity<List<FoodItem>> getByCategory(@PathVariable String category) {
        return ResponseEntity.ok(foodItemService.getFoodByCategory(category));
    }

    @GetMapping("/search")
    public ResponseEntity<List<FoodItem>> searchFoods(@RequestParam String keyword) {
        return ResponseEntity.ok(foodItemService.searchFood(keyword));
    }

    @GetMapping("/veg")
    public ResponseEntity<List<FoodItem>> getByVeg(@RequestParam Boolean isVeg) {
        return ResponseEntity.ok(foodItemService.filterByVeg(isVeg));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<String> deleteFood(@PathVariable Long id) {
        foodItemService.deleteFoodItem(id);
        return ResponseEntity.ok("Food item deleted successfully");
    }
}